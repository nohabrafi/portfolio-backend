import { Pool } from 'pg';
import { placeholderBuilder } from "./utils.js";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    console.error('Database URL missing!');
    process.exit(1);
}

const pool = new Pool({
    connectionString
});

pool.on('error', (error) => {
    console.error('Unexpected DB pool error', error);
    process.exit(1);
});

export async function query<T = any>(
    sql: string,
    params?: unknown[]
): Promise<T[]> {
    const result = await pool.query(sql, params);
    return result.rows;
}

export async function queryOne<T = any>(
    sql: string,
    params?: unknown[]
): Promise<T | null> {
    const result = await pool.query(sql, params);
    return result.rows[0] ?? null;
}

export async function connect() {
    const client = await pool.connect();
    return client;
}

export async function insertMany<T extends Record<string, unknown>>(
    table: string,
    columns: string[],
    rows: T[]
): Promise<void> {

    if (rows.length === 0) return;

    const placeholders = placeholderBuilder({ rows, columns });
    const values = rows.flatMap(row => columns.map(column => row[column]));
    const sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES ${placeholders} ON CONFLICT (sha) DO NOTHING`;

    await query(sql, values);
}


export default pool;