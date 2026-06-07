import db from "../../db.js";

// Pehla Export: registerUser
export const registerUser = async (req, res) => {
  try {
    // 1. SARE fields yahan nikaalein (Jo bhi frontend se aa rahe hain)
    const { firstName, middleName, lastName, mobile, email, citizen, dob, post } = req.body;
    
    console.log("Incoming Data:", req.body);
    
    // 2. SQL Query (Columns gin lijiye: 8 hain)
    // 3. VALUES (Yahan bhi exactly 8 '?' hone chahiye)
    const sql = `INSERT INTO candidate_details 
      (firstName, middleName, lastName, mobile, email, citizen, dob, post) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

    // 4. Values array mein sequence vahi rakhein jo SQL query mein hai
    const values = [
      firstName || null, 
      middleName || null, 
      lastName || null, 
      mobile, 
      email, 
      citizen, 
      dob, 
      post
    ];
    
    const [result] = await db.execute(sql, values);
    res.status(201).json({ success: true, message: "✅ Success!" });

  } catch (error) {
    console.error("❌ DB Error:", error.message);
    res.status(500).json({ error: error.message });
  }
};

// DOOSRA EXPORT: getUsers
export const getUsers = async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM candidate_details");
    res.status(200).json(rows);
  } catch (error) {
    console.error("❌ Fetch Error:", error.message);
    res.status(500).json({ error: error.message });
  }
};