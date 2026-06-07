import db from "../../db.js";

// Pehla Export: registerUser
export const registerUser = async (req, res) => {
  try {
    const { registrationno, firstName, middleName, lastName, email, mobile, citizen, dob, post } = req.body;
    console.log(req.body);
    
    const sql = `INSERT INTO candidate_details (registrationno, firstName, middleName, lastName, email, mobile, dob, citizen, post)   
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    
    // 👇 SQL query ko execute kiya aur values ko sahi sequence mein pass kiya
    await db.execute(sql, [
      registrationno, 
      firstName, 
      middleName, 
      lastName, 
      email, 
      mobile, 
      dob,       // Make sure your frontend sends dob format matching your DB column (e.g., YYYY-MM-DD)
      citizen, 
      post
    ]);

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