/**
 * Safe read-only backup + idempotent Supabase -> Cloud Firestore migration script.
 * Does NOT modify or delete any Supabase records.
 *
 * Usage (server-side only):
 *   Set environment variables:
 *     SUPABASE_URL=https://<project>.supabase.co
 *     SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
 *     GOOGLE_APPLICATION_CREDENTIALS=C:\path\to\firebase-service-account.json
 *   Run:
 *     node scripts/migrate-supabase-to-firebase.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const admin = require(path.resolve('functions/node_modules/firebase-admin'));

const supabaseUrl = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
const supabaseKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const serviceAccountPath =
  process.env.FIREBASE_SERVICE_ACCOUNT_PATH || process.env.GOOGLE_APPLICATION_CREDENTIALS;

if (!supabaseUrl || !supabaseKey || !serviceAccountPath || !fs.existsSync(serviceAccountPath)) {
  console.error(
    'Required env vars:\n' +
      '  SUPABASE_URL\n' +
      '  SUPABASE_SERVICE_ROLE_KEY (read-only export)\n' +
      '  FIREBASE_SERVICE_ACCOUNT_PATH or GOOGLE_APPLICATION_CREDENTIALS'
  );
  process.exit(1);
}

const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db = admin.firestore();

async function fetchSupabaseTable(tableName) {
  const resp = await fetch(`${supabaseUrl}/rest/v1/${tableName}?select=*`, {
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
    },
  });
  if (!resp.ok) {
    console.warn(`Skipped ${tableName}: HTTP ${resp.status}`);
    return [];
  }
  return resp.json();
}

async function run() {
  const tables = [
    { source: 'projects', target: 'projects', idField: 'slug' },
    { source: 'posters', target: 'posters', idField: 'id' },
    { source: 'project_orders', target: 'project_orders', idField: 'order_code' },
    { source: 'user_profiles', target: 'users', idField: 'user_id' },
    { source: 'user_files', target: 'user_files', idField: 'id' },
    { source: 'download_history', target: 'download_history', idField: 'id' },
    { source: 'ai_tools_config', target: 'ai_tools_config', idField: 'id' },
    { source: 'site_content', target: 'site_content', idField: 'key' },
    { source: 'ai_usage_logs', target: 'ai_usage_logs', idField: 'id' },
  ];

  const backupDir = path.resolve('backups');
  fs.mkdirSync(backupDir, { recursive: true });
  const backupSnapshot = { exportedAt: new Date().toISOString(), tables: {} };

  for (const cfg of tables) {
    const rows = await fetchSupabaseTable(cfg.source);
    backupSnapshot.tables[cfg.source] = rows;

    let count = 0;
    for (const row of rows) {
      const docId = String(row[cfg.idField] || row.id || '').trim();
      if (!docId) continue;
      await db.collection(cfg.target).doc(docId).set(row, { merge: true });
      count += 1;
    }
    console.log(`Migrated ${count} docs: ${cfg.source} -> Firestore/${cfg.target}`);
  }

  const chatRows = await fetchSupabaseTable('ai_chat_messages');
  backupSnapshot.tables.ai_chat_messages = chatRows;
  for (const msg of chatRows) {
    if (!msg.user_id || !msg.id) continue;
    await db
      .collection('users')
      .doc(msg.user_id)
      .collection('chatMessages')
      .doc(String(msg.id))
      .set(msg, { merge: true });
  }
  console.log(`Migrated ${chatRows.length} docs: ai_chat_messages -> users/{uid}/chatMessages`);

  const outFile = path.join(backupDir, `supabase-backup-${Date.now()}.json`);
  fs.writeFileSync(outFile, JSON.stringify(backupSnapshot, null, 2), 'utf8');
  console.log(`Saved full read-only JSON backup to ${outFile}`);
}

run().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
