import db from "../../db.js";

// Pehla Export: registerUser
export const registerUser = async (req, res) => {
  try {
    const {  firstName, middleName, lastName,email, mobile, dob, gender, address,qualification,experience,skills,citizen,post } = req.body;
    console.log(req.body);
    
  
    
    const sql = `INSERT INTO candidate_details ( firstName, middleName, lastName,email, mobile, dob, gender, address,qualification,experience,skills,citizen,post) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const values = [ firstName, middleName, lastName,email, mobile, dob, gender, address,qualification,experience,skills,citizen,post];
    
    const [result] = await db.execute(sql, values);
    res.status(201).json({ success: true, message: "✅ Success!" });
  } catch (error) {
    console.error("❌ DB Error:", error.message);
    res.status(500).json({ error: error.message });
  }
};

// DOOSRA EXPORT: getUsers (Iske bina error aayegi)
export const getUsers = async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM candidate_details");
    res.status(200).json(rows);
    
  } catch (error) {
    console.error("❌ Fetch Error:", error.message);
    res.status(500).json({ error: error.message });
  }
};