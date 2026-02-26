import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from '@google/genai';

export const runtime = 'nodejs';

const genAI = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY! });

async function runSwarm(project: any) {
  const model = 'gemini-3.1-pro-preview';

  const generationConfig = {
    temperature: 0.9,
    topK: 1,
    topP: 1,
    maxOutputTokens: 2048,
  };

  const safetySettings = [
    { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  ];

  const parts = [
    { text: `You are the orchestrator of Nexus Swarm, a collective of AI agents. Your goal is to solve the following problem: "${project.description}". The user has chosen the "cyberpunk" vibe. Generate a detailed, multi-step solution. For each step, describe the agent's action and the outcome. The final output should be a JSON object with a 'solution' array and a 'summary' string.` },
  ];

  const result = await genAI.models.generateContent({
    model,
    contents: [{ role: 'user', parts }],
    config: {
      ...generationConfig,
      safetySettings,
    },
  });

  return result.text;
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  await db.read();
  const projectIndex = db.data.projects.findIndex((p) => p.id === params.id);
  if (projectIndex === -1) return NextResponse.json({ error: 'Project not found' }, { status: 404 });

  const project = db.data.projects[projectIndex];
  project.status = 'synthesizing';
  await db.write();

  try {
    const synthesisResult = await runSwarm(project);
    if (typeof synthesisResult !== 'string') {
      throw new Error('Synthesis result is not a string');
    }
    const parsedResult = JSON.parse(synthesisResult);

    project.synthesis_data = JSON.stringify(parsedResult);
    project.status = 'completed';
    await db.write();

    // Generate image after successful synthesis
    try {
      await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/projects/${project.id}/generate-image`, { method: 'POST' });
    } catch (imageError) {
      console.error('Failed to trigger image generation:', imageError);
      // We don't want to fail the whole synthesis process if image generation fails
    }

    return NextResponse.json(project);
  } catch (error) {
    console.error('Synthesis failed:', error);
    project.status = 'failed';
    await db.write();
    return NextResponse.json({ error: 'Synthesis failed' }, { status: 500 });
  }
}
