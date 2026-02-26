import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export const runtime = 'nodejs';

export async function GET() {
  await db.read();
  const projects = db.data.projects.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  return NextResponse.json(projects);
}

export async function POST(req: Request) {
  await db.read();
  const body = await req.json();
  const { name, description, status, synthesis_data, selected_path, generated_image_url } = body;
  const newProject = {
    id: uuidv4(),
    name,
    description,
    status,
    synthesis_data: JSON.stringify(synthesis_data),
    selected_path: JSON.stringify(selected_path),
    generated_image_url,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  db.data.projects.push(newProject);
  await db.write();
  return NextResponse.json(newProject);
}
