import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import path from 'path';

type Schema = {
  projects: any[];
  settings: { key: string; value: string }[];
};

const defaultData: Schema = {
  projects: [],
  settings: [
    { key: 'autonomous_mode', value: 'false' },
    { key: 'vibe_mode', value: 'cyberpunk' },
    { key: 'model_selection', value: 'gemini-3.1-pro-preview' },
  ],
};

const dbPath = path.join(process.cwd(), 'nexus_swarm.db.json');
const adapter = new JSONFile<Schema>(dbPath);
const db = new Low<Schema>(adapter, defaultData);

export default db;
