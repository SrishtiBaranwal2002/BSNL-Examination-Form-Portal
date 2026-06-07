import db from "../../db.js"; // Sahi path check karlein

export const registerUser = async (req, res) => {
  try {
    const { firstName, middleName, lastName, mobile, email, citizen, dob, post, declaration } = req.body;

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
      declaration ? 1 : 0 // Boolean ko MySQL ke liye 1/0 mein badlein
    ];

    const [result] = await db.execute(sql, values);

    res.status(201).json({ 
      success: true, 
      message: "✅ User registered successfully!", 
      id: result.insertId 
    });

  } catch (error) {
    console.error("❌ DB Error:", error);

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: "Mobile or Email already exists!" });
    }

    res.status(500).json({ error: "Database operation failed!" });
  }
};