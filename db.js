import { Client } from "pg";

const client = new Client({
    database: "transactions",
    host: "localhost",
    port: 5432,
    password: "superhumanrace",
    user: "postgres"
})

client.connect()
    .then(() => {
        console.log("Db Connected successfully!")
    })
    .catch((error) => {
        console.error(error);
    })

export default client;