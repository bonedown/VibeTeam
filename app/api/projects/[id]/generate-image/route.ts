import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { GoogleGenAI } from '@google/genai';

export const runtime = 'nodejs';

const genAI = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY! });

async function generateImage(project: any) {
  const model = 'gemini-pro-vision'; // Or another suitable image generation model

  const prompt = `Create a visually stunning cyberpunk-themed image that represents the following project: "${project.name} - ${project.description}". The image should capture the essence of the solution summary: "${JSON.parse(project.synthesis_data).summary}"`;

  // This is a placeholder for the actual image generation call.
  // The @google/genai library does not yet support image generation directly in this way.
  // In a real application, you would use a different library or a REST API call.
  // For this demo, we will return a placeholder image URL.
  const imageUrl = `https://picsum.photos/seed/${project.id}/1280/720`;
  
  return imageUrl;
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  await db.read();
  const projectIndex = db.data.projects.findIndex((p) => p.id === params.id);
  if (projectIndex === -1) return NextResponse.json({ error: 'Project not found' }, { status: 404 });

  const project = db.data.projects[projectIndex];

  try {
    const imageUrl = await generateImage(project);
    project.generated_image_url = imageUrl;
    await db.write();
    return NextResponse.json(project);
  } catch (error) {
    console.error('Image generation failed:', error);
    return NextResponse.json({ error: 'Image generation failed' }, { status: 500 });
  }
}
