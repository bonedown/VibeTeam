'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';

interface Project {
  id: string;
  name: string;
  description: string;
  status: string;
  synthesis_data: string;
  selected_path: string;
  generated_image_url: string;
}

const ProjectDetailPage = () => {
  const params = useParams();
  const id = params.id as string;
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [synthesisError, setSynthesisError] = useState<string | null>(null);

  const fetchProject = useCallback(async () => {
    try {
      const res = await fetch(`/api/projects/${id}`);
      if (res.ok) {
        const data = await res.json();
        setProject(data);
      } else {
        console.error('Failed to fetch project');
      }
    } catch (error) {
      console.error('Failed to fetch project:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchProject();
    }
  }, [id, fetchProject]);

  const handleSynthesize = async () => {
    setIsSynthesizing(true);
    setSynthesisError(null);
    try {
      const res = await fetch(`/api/projects/${id}/synthesize`, { method: 'POST' });
      if (res.ok) {
        await fetchProject(); // Re-fetch project data to get updated status and synthesis data
      } else {
        setSynthesisError('Synthesis failed. Please try again.');
      }
    } catch (error) {
      setSynthesisError('An unexpected error occurred.');
      console.error('Synthesis failed:', error);
    } finally {
      setIsSynthesizing(false);
    }
  };

  if (loading) {
    return <div className="container mx-auto px-4 py-8 text-center text-cyan-400">Loading project details...</div>;
  }

  if (!project) {
    return <div className="container mx-auto px-4 py-8 text-center text-red-500">Project not found.</div>;
  }

  const synthesisData = project.synthesis_data ? JSON.parse(project.synthesis_data) : {};

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-4xl font-bold text-cyan-400 mb-2">{project.name}</h1>
          <p className="text-gray-400">{project.description}</p>
        </div>
        <button 
          onClick={handleSynthesize}
          className="bg-cyan-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-cyan-600 transition-colors disabled:opacity-50"
          disabled={isSynthesizing || project.status === 'completed'}
        >
          {isSynthesizing ? 'Synthesizing...' : (project.status === 'completed' ? 'Completed' : 'Synthesize')}
        </button>
      </div>

      {synthesisError && <div className="bg-red-900/50 border border-red-500 text-red-300 p-4 rounded-lg mb-6">{synthesisError}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-gray-900/50 border border-cyan-800/50 p-6 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold text-cyan-400 mb-4">Project Status</h2>
          <p className="mb-4">
            Current Status: <span className={`px-2 py-1 text-sm font-semibold rounded-full ${project.status === 'completed' ? 'bg-green-500 text-black' : (project.status === 'synthesizing' ? 'bg-blue-500 text-white' : 'bg-yellow-500 text-black')}`}>{project.status}</span>
          </p>
          <h3 className="text-xl font-bold text-cyan-400 mb-2">Synthesis Data</h3>
          <pre className="bg-gray-800 p-4 rounded-md text-sm text-gray-300 overflow-auto">
            {JSON.stringify(synthesisData, null, 2)}
          </pre>
        </div>
        <div className="bg-gray-900/50 border border-cyan-800/50 p-6 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold text-cyan-400 mb-4">Generated Image</h2>
          {project.generated_image_url ? (
            <div className="relative aspect-video">
              <Image 
                src={project.generated_image_url} 
                alt="Generated image" 
                fill
                className="rounded-md object-cover"
              />
            </div>
          ) : (
            <p className="text-gray-500">No image generated yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectDetailPage;
