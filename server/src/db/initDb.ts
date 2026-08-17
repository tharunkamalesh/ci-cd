import fs from 'fs';
import path from 'path';
import { pool } from '../config/db';

export const initDb = async () => {
  console.log('🔄 Initializing PostgreSQL database tables and constraints...');
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');

  try {
    await pool.query(schemaSql);
    console.log('✅ Database schema initialized successfully!');
  } catch (error) {
    console.error('❌ Failed to initialize database schema:', error);
    throw error;
  }
};

if (require.main === module) {
  initDb()
    .then(() => pool.end())
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
