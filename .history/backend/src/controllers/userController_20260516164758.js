export const loginCheck = async (req, res) => {
  try {
    const { registrationno, passwordDob } = req.body; // फ्रंटएंड से आ रहा डेटा

    if (!registrationno || !passwordDob) {
      return res.status(400).json({ success: false, message: "⚠️ Registration No. and Password are required!" });
    }

    // 1. डेटाबेस से डेटा निकालें
    const sql = "SELECT * FROM candidate_details WHERE registrationno = ?";
    const [rows] = await db.execute(sql, [registrationno]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "❌ Invalid Registration Number!" });
    }

    const user = rows[0]; // डेटाबेस का पूरा डेटा 'user' ऑब्जेक्ट में आ गया

    // 2. 🛑 सेफ़्टी चेक: अगर डेटाबेस में DOB कॉलम खाली या NULL है
    if (!user || !user.dob) {
      return res.status(400).json({ success: false, message: "❌ डेटाबेस में इस यूजर की जन्मतिथि नहीं मिली!" });
    }

    // 3. 📅 डेटाबेस की डेट (user.dob) को साफ़ 'YYYY-MM-DD' स्ट्रिंग में बदलें
    // ⚠️ ध्यान दें: यहाँ 'user.dob' का इस्तेमाल करना है, सिर्फ 'dob' लिखने पर ही एरर आती है
    const dbDobStr = new Date(user.dob).toISOString().split('T')[0];

    // 4. 🔐 पासवर्ड मैचिंग (User Input vs DB Date)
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