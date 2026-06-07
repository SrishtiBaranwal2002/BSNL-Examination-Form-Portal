import db from "../db.js"; // अपने db पाथ के अनुसार इसे एडजस्ट करें

export const savePersonalInfo = async (req, res) => {
  try {
    const { registrationno, personalDetails, languages, familyDetails, addressData } = req.body;

    // 💡 नोट: आप इस डेटा को JSON स्ट्रिंग बनाकर किसी एक टेबल में रख सकते हैं 
    // या अलग-अलग टेबल्स (जैसे languages, family) में मैप कर सकते हैं।
    // यहाँ एक सिम्पल JSON स्ट्रिंग सेव करने का उदाहरण है (कैंडिडेट डिटेल्स टेबल को अपडेट करते हुए):
    
    console.log("Received Personal Info Payload:", req.body);

    // उदाहरण के लिए मान लेते हैं कि आपकी 'candidate_details' टेबल में ये कॉलम्स हैं:
    // अगर कॉलम्स अलग हैं, तो आप अपनी नई टेबल के अनुसार INSERT/UPDATE लिख सकते हैं।
    const sql = `UPDATE candidate_details 
                 SET religion = ?, fatherName = ?, motherName = ?, gender = ?, 
                     maritalStatus = ?, adharCard = ?, mark1 = ?, mark2 = ?
                 WHERE registrationno = ?`;

    await db.execute(sql, [
      personalDetails.religion,
      personalDetails.fatherName,
      personalDetails.motherName,
      personalDetails.gender,
      personalDetails.maritalStatus,
      personalDetails.adharCard,
      personalDetails.mark1,
      personalDetails.mark2,
      registrationno
    ]);

    // 🎯 सबसे ज़रूरी: फ्रंटएंड को success: true भेजना ताकि वो नेविगेट कर सके
    return res.status(200).json({ 
      success: true, 
      message: "Personal information saved successfully!" 
    });

  } catch (error) {
    console.error("❌ Backend Save Error:", error.message);
    return res.status(500).json({ success: false, message: "Database Error: " + error.message });
  }
};

// GET API जो फ्रंटएंड के useEffect में डेटा वापस लोड करेगी
export const getPersonalInfo = async (req, res) => {
  try {
    const { registrationno } = req.params;
    const [rows] = await db.execute("SELECT * FROM candidate_details WHERE registrationno = ?", [registrationno]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Record not found" });
    }

    const user = rows[0];
    
    // फ्रंटएंड के स्टेट स्ट्रक्चर के अनुसार डेटा मैप करके वापस भेजें
    return res.status(200).json({
      success: true,
      data: {
        personalDetails: {
          religion: user.religion || "",
          fatherName: user.fatherName || "",
          motherName: user.motherName || "",
          gender: user.gender || "",
          maritalStatus: user.maritalStatus || "",
          adharCard: user.adharCard || "",
          mark1: user.mark1 || "",
          mark2: user.mark2 || ""
        }
        // आप चाहें तो यहाँ languages और addressData भी भेज सकते हैं
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};