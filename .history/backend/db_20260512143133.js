import { Sequelize } from "sequelize";

const db = new Sequelize("bsnl_db", "root", "", {
  host: "localhost",
  dialect: "mysql",
  logging: false, // Console saaf rakhne ke liye
});

try {
  await db.authenticate();
  console.log("✅ Database Connected via Sequelize");
} catch (error) {
  console.error("❌ Connection Error:", error);
}

export default db;