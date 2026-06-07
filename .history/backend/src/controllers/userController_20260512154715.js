import db from "../../db.js"; // Path check karein (agar db.js root mein hai)

// 1. Register User Logic
export const registerUser = async (req, res) => {
  try {
    const { firstName, middleName, lastName, mobile, email, citizen, dob, post, declaration } = req.body;

    // SQL Query with all 9 columns and 9 placeholders
    const sql = `
      INSERT INTO candidate_details 
      (firstName, middleName, lastName, mobile, email, citizen, dob, post, declaration) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
      firstName, 
      middleName || null, 
      lastName || null, 
      mobile, 
      email, 
      citizen, 
      dob, 
      post, 
      declaration ? 1 : 0 // Boolean to TinyInt
    ];

    const [result] = await db.execute(sql, values);

    res.status(201).json({ 
      success: true, 
      message: "✅ Registration Successful!", 
      userId: result.insertId 
    });

  } catch (error) {
    console.error("❌ DB Error:", error);

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: "Email or Mobile already registered!" });
    }
    
    res.status(500).json({ error: "Database registration failed." });
  }
};

// 2. Get Users Logic (Ye export hona zaroori hai userRoutes ke liye)
export const getUsers = async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM candidate_details ORDER BY createdAt DESC");
    res.status(200).json(rows);
  } catch (error) {
    console.error("❌ Fetch Error:", error);
    res.status(500).json({ error: "Failed to fetch data from database." });
  }
};