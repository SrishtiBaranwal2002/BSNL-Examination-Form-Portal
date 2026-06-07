import db from "../../db.js"; 

export const savePersonalInfo = async (req, res) => {
    try {
        // 1. फ्रंटएंड ठीक ये फ्लैट प्रॉपर्टीज भेज रहा है, इन्हें सीधे डीस्ट्रक्चर करें
        const { 
            registrationno, religion, father_name, mother_name, gender, 
            marital_status, adhar_card, mark1, mark2, LanguageName, FamilyName,
            FullAddress, State, District, Pincode,
            CorrespondanceAddress, CorrancepondanceState, CorrencepondaceDistrict, CorrencepondacePincode
        } = req.body;

        // रजिस्ट्रेशन नंबर चेक
        if (!registrationno) {
            return res.status(400).json({ success: false, message: "Registration number is missing" });
        }

        // 2. स्कीमा के अनुसार SQL क्वेरी (कॉलम के सही नाम जो आपके स्कीमा स्क्रीनशॉट में हैं)
        // ध्यान दें: 'Permanent full Address' में स्पेस है, तो बैकएंड या स्कीमा में उसे PermanentfullAddress (बिना स्पेस) माना गया है जैसा फ्रंटएंड में है।
      // 🎯 इसे अपने savePersonalInfo फ़ंक्शन के अंदर रिप्लेस करें
const sql = "INSERT INTO personal_info (" +
    "registrationno, religion, father_name, mother_name, gender, marital_status, adhar_card, mark1, mark2, " +
    "LanguageName, FamilyName, " +
    "`PermanentfullAddress`, `PermanentState`, `PermanentDistrict`, `PermanentPincode`, " +
    "`CorrespondanceAddress`, `CorrancepondanceState`, `CorrencepondaceDistrict`, `CorrencepondacePincode`" +
") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) " +
"ON DUPLICATE KEY UPDATE " +
    "religion=?, father_name=?, mother_name=?, gender=?, marital_status=?, adhar_card=?, mark1=?, mark2=?, " +
    "LanguageName=?, FamilyName=?, " +
    "`PermanentfullAddress`=?, `PermanentState`=?, `PermanentDistrict`=?, `PermanentPincode`=?, " +
    "`CorrespondanceAddress`=?, `CorrancepondanceState`=?, `CorrencepondaceDistrict`=?, `CorrencepondacePincode`=?";

        // 3. प्लेसहोल्डर्स के लिए वैल्यूज का ऐरे (पहले से ही फ्रंटएंड स्ट्रिंग बनाकर भेज रहा है)
        const values = [
            // --- INSERT के लिए ---
            registrationno, religion || null, father_name || null, mother_name || null, gender || null, 
            marital_status || null, adhar_card || null, mark1 || null, mark2 || null,
            LanguageName || null, FamilyName || null, 
            FullAddress || null, State || null, District || null, Pincode || null,
            CorrespondanceAddress || null, CorrancepondanceState || null, CorrencepondaceDistrict || null, CorrencepondacePincode || null,

            // --- UPDATE के लिए ---
            religion || null, father_name || null, mother_name || null, gender || null, 
            marital_status || null, adhar_card || null, mark1 || null, mark2 || null,
            LanguageName || null, FamilyName || null, 
            FullAddress || null, State || null, District || null, Pincode || null,
            CorrespondanceAddress || null, CorrancepondanceState || null, CorrencepondaceDistrict || null, CorrencepondacePincode || null
        ];

        const [result] = await db.execute(sql, values);

        res.status(201).json({
            success: true,
            message: "Data saved successfully!"
        });

    } catch (error) {
        console.error("SQL Error:", error);
        res.status(500).json({ success: false, message: "Database Error: " + error.message });
    }
};

export const getPersonalInfo = async (req, res) => {
    try {
        const { registrationno } = req.params; 

        const sql = `SELECT * FROM personal_info WHERE registrationno = ?`;
        const [rows] = await db.execute(sql, [registrationno]);

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No personal info found for this registration number"
            });
        }

        // डेटाबेस से डायरेक्ट रो भेजें क्योंकि आपका फ्रंटएंड खुद इसे हैंडल कर रहा है
        res.status(200).json({
            success: true,
            data: rows[0]
        });

    } catch (error) {
        console.error("Fetch SQL Error:", error);
        res.status(500).json({ success: false, message: "Server Database Error" });
    }
};