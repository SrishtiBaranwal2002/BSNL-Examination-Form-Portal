import mysql from "mysql2/promise";

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "bsnl_db",
  waitForConnections: true,
  connectionLimit: 10
});

console.log("✅ MySQL Pool Created");

export default db;