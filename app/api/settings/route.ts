import { NextResponse } from 'next/server';
import db from '@/lib/db';

export const runtime = 'nodejs';

export async function GET() {
  await db.read();
  return NextResponse.json(db.data.settings);
}

export async function PUT(req: Request) {
  await db.read();
  const body = await req.json();
  const { key, value } = body;

  const settingIndex = db.data.settings.findIndex((s) => s.key === key);
  if (settingIndex === -1) {
    db.data.settings.push({ key, value });
  } else {
    db.data.settings[settingIndex].value = value;
  }

  await db.write();
  return NextResponse.json({ key, value });
}
