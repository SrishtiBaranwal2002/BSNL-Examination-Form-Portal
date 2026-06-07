import db from "../../db.js";

// Pehla Export: registerUser
export const registerUser = async (req, res) => {
  try {
    const { registrationno, firstName, middleName, lastName, email, mobile, citizen, dob, post } = req.body;
    console.log(req.body);
    
    const sql = `INSERT INTO candidate_details (registrationno, firstName, middleName, lastName, email, mobile, dob, citizen, post)   
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    
   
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
// तीसरॉ Export: loginCheck (लॉगिन कन्फर्म करने के लिए)
export const loginCheck = async (req, res) => {
  try {
    const { registrationno, passwordDob } = req.body;

    if (!registrationno || !passwordDob) {
      return res.status(400).json({ success: false, message: "⚠️ Registration No. and Password are required!" });
    }

    // 1. 🔍 DB से उस रजिस्ट्रेशन नंबर का पूरा डेटा निकालें
    const sql = "SELECT * FROM candidate_details WHERE registrationno = ?";
    const [rows] = await db.execute(sql, [registrationno]);

    // अगर रजिस्ट्रेशन नंबर टेबल में नहीं मिला
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "❌ Invalid Registration Number!" });
    }

    const user = rows[0];

    // 2. 📅 MySQL की DOB (Date Object) को साफ़ स्ट्रिंग 'YYYY-MM-DD' में बदलें
   // 2. 📅 MySQL की DOB को बिना टाइमज़ोन बदले साफ़ स्ट्रिंग 'YYYY-MM-DD' में बदलें
const dateObj = new Date(user.dob);
const year = dateObj.getFullYear();
const month = String(dateObj.getMonth() + 1).padStart(2, '0'); // महीनों को 01-12 फॉर्मेट में करने के लिए
const day = String(dateObj.getDate()).padStart(2, '0');        // दिनों को 01-31 फॉर्मेट में करने के लिए

const dbDobStr = `${year}-${month}-${day}`; // 🎯 अब यह हमेशा शुद्ध 'YYYY-MM-DD' देगा

    // 3. 🔐 पासवर्ड कन्फर्मेशन (User Input vs DB DOB)
    if (dbDobStr === passwordDob) {
      return res.status(200).json({
        success: true,
        message: "Login successful",
        user: {
          registrationno: user.registrationno,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          post: user.post
        }
      });
    } else {
      return res.status(401).json({ success: false, message: "❌ Incorrect Password (DOB Mismatch)!" });
    }

  } catch (error) {
    console.error("❌ Backend Login Error:", error.message);
    return res.status(500).json({ success: false, message: "Server Error: " + error.message });
  }
};