#!/usr/bin/env node

import csv from 'csv-parser';
import { createReadStream } from 'fs';
import pool from "./db.js";


const BATCH_SIZE = 100; // tune this
let batch = [];

const stream = createReadStream('data.csv').pipe(csv());

async function insertBatch(rows) {
    const values = [];
    const placeholders = rows
        .map((row, i) => {
            const base = i * 3;
            values.push(row["user_id"], row["amount"], row["timestamp"]);
            return `($${base + 1}, $${base + 2}, $${base + 3})`;
        })
        .join(',');

    const query = `
    INSERT INTO trans (user_id, amount, timestamp)
    VALUES ${placeholders}
  `;

    await pool.query(query, values);
}

stream.on('data', async (row) => {
    batch.push(row);

    if (batch.length >= BATCH_SIZE) {
        stream.pause(); // ⛔ stop reading more rows

        try {
            await insertBatch(batch);
            batch = [];
            stream.resume(); // ▶ continue reading
        } catch (err) {
            console.error('Insert error:', err);
            stream.destroy(err);
        }
    }
});

stream.on('end', async () => {
    if (batch.length > 0) {
        await insertBatch(batch);
    }

    console.log('CSV import completed');
    await pool.end();
});
