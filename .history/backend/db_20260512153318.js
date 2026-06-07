import mysql from "mysql2";

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "bsnl_db"
});

console.log("✅ DB Connected");

export default db;
