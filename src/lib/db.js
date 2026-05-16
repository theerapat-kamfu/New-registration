import { Pool } from 'pg';

const pool = global.pgPool || new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10, 
});

if (process.env.NODE_ENV !== 'production') global.pgPool = pool;

export const query = (text, params) => pool.query(text, params);
export default pool;