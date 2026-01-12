import pool from "./db.js";

await pool.query(`
        CREATE TABLE dashboard_pages (
        id UUID PRIMARY KEY,
        page_name TEXT NOT NULL,
        widgets JSONB NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW()
        );`
)