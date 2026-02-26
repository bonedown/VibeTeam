import { NextResponse } from 'next/server';
import db from '@/lib/db';

export const runtime = 'nodejs';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  await db.read();
  const project = db.data.projects.find((p) => p.id === params.id);
  if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  return NextResponse.json(project);
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  await db.read();
  const projectIndex = db.data.projects.findIndex((p) => p.id === params.id);
  if (projectIndex === -1) return NextResponse.json({ error: 'Project not found' }, { status: 404 });

  const body = await req.json();
  const { name, description, status, synthesis_data, selected_path, generated_image_url } = body;

  const updatedProject = {
    ...db.data.projects[projectIndex],
    name,
    description,
    status,
    synthesis_data: JSON.stringify(synthesis_data),
    selected_path: JSON.stringify(selected_path),
    generated_image_url,
    updated_at: new Date().toISOString(),
  };

  db.data.projects[projectIndex] = updatedProject;
  await db.write();

  return NextResponse.json(updatedProject);
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  await db.read();
  const projectIndex = db.data.projects.findIndex((p) => p.id === params.id);
  if (projectIndex === -1) return NextResponse.json({ error: 'Project not found' }, { status: 404 });

  db.data.projects.splice(projectIndex, 1);
  await db.write();

  return NextResponse.json({ success: true });
}
