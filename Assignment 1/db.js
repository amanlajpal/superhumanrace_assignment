import { Pool } from "pg";

const pool = new Pool({
    database: "transactions",
    host: "localhost",
    port: 5432,
    password: "superhumanrace",
    user: "postgres"
})

pool.connect()
    .then(() => {
        console.log("Db Connected successfully!")
    })
    .catch((error) => {
        console.error(error);
    })

export default pool;