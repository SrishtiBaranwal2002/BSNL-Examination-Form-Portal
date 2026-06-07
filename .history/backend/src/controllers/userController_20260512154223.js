import db from "../../db.js"; // Aapka mysql2 pool import karein

export const registerUser = async (req, res) => {
  try {
    // 1. Frontend se data lena
    const { firstName, middleName, lastName, mobile, email, citizen, dob, post, declaration } = req.body;

    // 2. SQL Query likhna (Sequelize ke .create ki jagah)
    const sql = `
      INSERT INTO candidate_details 
      (firstName, middleName, lastName, mobile, email, citizen, dob, post) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    // 3. Values ko array mein rakhna (Security ke liye)
    const values = [
      firstName, 
      middleName || null, 
      lastName || null, 
      mobile, 
      email, 
      citizen, 
      dob, 
      post, 
      declaration ? 1 : 0 // MySQL mein boolean 1 ya 0 hota hai
    ];

    // 4. Query execute karna
    const [result] = await db.execute(sql, values);

    // Success response
    res.status(201).json({ 
      success: true, 
      message: "✅ User registered successfully!", 
      userId: result.insertId 
    });

  } catch (error) {
    console.error("❌ DB Error:", error);

    // Duplicate Email/Mobile check (mysql2 error code)
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: "Email or Mobile already registered!" });
    }
    
    res.status(500).json({ error: "Registration failed. Database issue." });
  }
};