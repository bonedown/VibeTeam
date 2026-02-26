import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
  if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  return NextResponse.json(project);
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const { name, description, status, synthesis_data, selected_path, generated_image_url } = body;

  const update = db.prepare(`
    UPDATE projects
    SET name = ?, description = ?, status = ?, synthesis_data = ?, selected_path = ?, generated_image_url = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);

  update.run(name, description, status, JSON.stringify(synthesis_data), JSON.stringify(selected_path), generated_image_url, id);

  return NextResponse.json({ id, name, description, status, synthesis_data, selected_path, generated_image_url });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const del = db.prepare('DELETE FROM projects WHERE id = ?');
  del.run(id);
  return NextResponse.json({ success: true });
}
