import mysql from "mysql2/promise";

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "bsnl_db",
  
 
});

console.log("✅ MySQL Pool Created");

export default db;