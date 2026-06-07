import mysql from "mysql2/promise"; // 'promise' version import karein

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "bsnl_db",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Connection check karne ke liye (Optional but recommended)
db.getConnection()
  .then((connection) => {
    console.log("✅ MySQL Connected (using mysql2 pool)");
    connection.release();
  })
  .catch((err) => {
    console.error("❌ DB Connection Failed:", err.message);
  });

export default db;