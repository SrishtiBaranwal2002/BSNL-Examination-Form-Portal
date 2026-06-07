import db from "../../db.js";

export const registerUser = async (req, res) => {
  try {
    const { firstName, middleName, lastName, mobile, email, citizen, dob, post } = req.body;

    // 1. SQL Query (8 Columns)
    const sql = `
      INSERT INTO candidate_details 
      (firstName, middleName, lastName, mobile, email, citizen, dob, post) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    // 2. Values Array (Exactly 8 values)
    const values = [
      firstName, 
      middleName || null, 
      lastName || null, 
      mobile, 
      email, 
      citizen, 
      dob, 
      post
    ];

    // 3. Execution
    const [result] = await db.execute(sql, values);

    res.status(201).json({ 
      success: true, 
      message: "✅ Registration Successful!", 
      userId: result.insertId 
    });

  } catch (error) {
    // Terminal check karein, yahan error print hogi
    console.error("❌ DB Error Details:", error.message);

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: "Email or Mobile already registered!" });
    }
    
    res.status(500).json({ error: "Database registration failed: " + error.message });
  }
};