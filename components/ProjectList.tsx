'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';

interface Project {
  id: string;
  name: string;
  description: string;
  status: string;
}

const ProjectList = ({ refreshKey }: { refreshKey: number }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await fetch('/api/projects');
        const data = await res.json();
        setProjects(data);
      } catch (error) {
        console.error('Failed to fetch projects:', error);
      }
      setLoading(false);
    };

    fetchProjects();
  }, [refreshKey]);

  if (loading) {
    return <div className="text-center text-cyan-400">Loading projects...</div>;
  }

  return (
    <div className="space-y-4">
      {projects.map((project, index) => (
        <Link href={`/projects/${project.id}`} key={project.id}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-gray-900/50 border border-cyan-800/50 p-4 rounded-lg shadow-lg hover:shadow-cyan-500/20 transition-shadow cursor-pointer"
          >
            <h3 className="text-xl font-bold text-cyan-400">{project.name}</h3>
            <p className="text-gray-400">{project.description}</p>
            <div className="mt-2">
              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${project.status === 'completed' ? 'bg-green-500 text-black' : 'bg-yellow-500 text-black'}`}>
                {project.status}
              </span>
            </div>
          </motion.div>
        </Link>
      ))}
    </div>
  );
};

export default ProjectList;
