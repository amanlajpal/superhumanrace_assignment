import client from "./db.js";

try {
    const createdTransaction = await client.query(`CREATE TABLE trans (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        amount NUMERIC(10, 2) NOT NULL,
        "timestamp" TIMESTAMP NOT NULL
    );`)
    console.log("Transaction Table created successfully", createdTransaction);
} catch (error) {
    console.error(error);
}