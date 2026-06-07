import db from "../../db.js"; 

// 1. Register User Logic
export const registerUser = async (req, res) => {
  try {
    const { firstName, middleName, lastName, mobile, email, citizen, dob, post } = req.body;

    // SQL Query: 8 Columns, 8 Question Marks
    const sql = `
      INSERT INTO candidate_details 
      (firstName, middleName, lastName, mobile, email, citizen, dob, post) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    // Values: Exactly 8 items in the array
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

    const [result] = await db.execute(sql, values);

    res.status(201).json({ 
      success: true, 
      message: "✅ Registration Successful!", 
      userId: result.insertId 
    });

  } catch (error) {
    // TERMINAL MEIN YEH ERROR DEKHIYE
    console.error("❌ DB Error:", error);

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: "Email or Mobile already registered!" });
    }
    
    res.status(500).json({ error: "Database registration failed." });
  }
};

// 2. Get Users Logic
export const getUsers = async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM candidate_details");
    res.status(200).json(rows);
  } catch (error) {
    console.error("❌ Fetch Error:", error);
    res.status(500).json({ error: "Failed to fetch data." });
  }
};