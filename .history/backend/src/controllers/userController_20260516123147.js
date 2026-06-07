import db from "../../db.js";

// Pehla Export: registerUser
export const registerUser = async (req, res) => {
  try {
    const { registrationno, firstName, middleName, lastName, email, mobile, citizen, dob, post } = req.body;
    
    console.log("📥 Backend Received Data:", req.body);

    // 💡 सुरक्षा जांच: अगर कोई ज़रूरी फ़ील्ड गायब है तो पहले ही रोक दें
    if (!registrationno || !firstName || !email || !mobile || !dob || !post) {
      return res.status(400).json({ 
        success: false, 
        message: "❌ सभी ज़रूरी फ़ील्ड्स (Mandatory Fields) भरना अनिवार्य है!" 
      });
    }

    // SQL Query
    const sql = `INSERT INTO candidate_details (registrationno, firstName, middleName, lastName, email, mobile, dob, citizen, post) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
                 
    // middleName अगर खाली है तो डेटाबेस में NULL या खाली स्ट्रिंग भेजना सुरक्षित रहेगा
    const values = [
      registrationno, 
      firstName, 
      middleName || "", 
      lastName || "", 
      email, 
      mobile, 
      dob, 
      citizen, 
      post
    ];

    const [result] = await db.execute(sql, values);
    
    console.log("🚀 DB Insert Result:", result);
    return res.status(201).json({ success: true, message: "✅ डेटाबेस में सफलतापूर्वक स्टोर हो गया!" });

  } catch (error) {
    // ❌ यहाँ टर्मिनल में असली कारण दिखेगा (जैसे: Duplicate entry या Incorrect date)
    console.error("❌ DB Error Details:", error); 
    
    // फ्रंटएंड को सटीक एरर मैसेज भेजें ताकि अंधकार में न रहें
    return res.status(500).json({ 
      success: false, 
      message: "डेटाबेस एरर: " + error.message 
    });
  }
};

// DOOSRA EXPORT: getUsers
export const getUsers = async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM candidate_details");
    return res.status(200).json(rows);
  } catch (error) {
    console.error("❌ Fetch Error:", error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};