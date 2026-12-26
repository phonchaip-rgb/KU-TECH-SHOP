import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();
const { Pool } = pg;

const pool = new Pool({
  host: process.env.DBHOST || 'localhost',
  port: Number(process.env.DBPORT || 5432),
  user: process.env.DBUSER || 'postgres',
  password: process.env.DBPWD || '',
  database: process.env.DB || 'tech_ecommerce',
  max: Number(process.env.DB_POOL_MAX || 10),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => console.error('Unexpected PostgreSQL pool error:', err.message));
export default pool;
