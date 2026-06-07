import db from "../../db.js"; 

export const savePersonalInfo = async (req, res) => {
    try {
        // 🎯 1. फ्रंटएंड पेलोड की सही Keys को यहाँ निकालें 
        // आपके रिएक्ट कोड के मुताबिक ये 'languages', 'familyDetails', और 'addressData' हैं
        const { registrationno, personalDetails, languages, familyDetails, addressData } = req.body;

        if (!registrationno) {
            return res.status(400).json({ success: false, message: "Registration number is missing" });
        }
        if (!personalDetails) {
            return res.status(400).json({ success: false, message: "personalDetails is missing" });
        }

        // 🎯 2. SQL क्वेरी में 3 नए कॉलम्स (languages, family_details, address_data) जोड़ दिए गए हैं (अब कुल 12 placeholders)
        const sql = `INSERT INTO personal_info (
            registrationno, religion, father_name, mother_name, gender, marital_status, adhar_card, mark1, mark2,
            languages, family_details, address_data
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) 
        ON DUPLICATE KEY UPDATE 
            religion=?, father_name=?, mother_name=?, gender=?, marital_status=?, adhar_card=?, mark1=?, mark2=?,
            languages=?, family_details=?, address_data=?`;

        // 🎯 3. एरे और ऑब्जेक्ट को JSON String में बदलें ताकि MySQL इसे आसानी से स्टोर कर सके
        const languagesStr = languages ? JSON.stringify(languages) : null;
        const familyStr = familyDetails ? JSON.stringify(familyDetails) : null;
        const addressStr = addressData ? JSON.stringify(addressData) : null;

        // 🎯 4. वैल्यूज का ऐरे बिल्कुल सही क्रम में
        const values = [
            // --- INSERT के लिए ---
            registrationno,
            personalDetails.religion || null,
            personalDetails.fatherName || null,
            personalDetails.motherName || null,
            personalDetails.gender || null,
            personalDetails.maritalStatus || null,
            personalDetails.adharCard || null,
            personalDetails.mark1 || null,
            personalDetails.mark2 || null,
            languagesStr,
            familyStr,
            addressStr,

            // --- ON DUPLICATE KEY UPDATE के लिए ---
            personalDetails.religion || null,
            personalDetails.fatherName || null,
            personalDetails.motherName || null,
            personalDetails.gender || null,
            personalDetails.maritalStatus || null,
            personalDetails.adharCard || null,
            personalDetails.mark1 || null,
            personalDetails.mark2 || null,
            languagesStr,
            familyStr,
            addressStr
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

        const data = rows[0];

        // 🎯 5. डेटाबेस से मिलने वाली JSON String को वापस असली एरे/ऑब्जेक्ट में बदलें (Parse करें)
        let parsedLanguages = [];
        let parsedFamily = [];
        let parsedAddress = null;

        try {
            if (data.languages) parsedLanguages = JSON.parse(data.languages);
            if (data.family_details) parsedFamily = JSON.parse(data.family_details);
            if (data.address_data) parsedAddress = JSON.parse(data.address_data);
        } catch (e) {
            console.error("Error parsing JSON strings from DB:", e);
        }

        // 🎯 6. रिस्पॉन्स को बिल्कुल उसी फॉर्मेट में भेजें जिससे रिएक्ट का useState सीधे मैच कर सके
        res.status(200).json({
            success: true,
            data: {
                personalDetails: {
                    religion: data.religion,
                    fatherName: data.father_name,   
                    motherName: data.mother_name,
                    gender: data.gender,
                    maritalStatus: data.marital_status,
                    adharCard: data.adhar_card,
                    mark1: data.mark1,
                    mark2: data.mark2
                },
                languages: parsedLanguages,
                familyDetails: parsedFamily,
                addressData: parsedAddress
            }
        });

    } catch (error) {
        console.error("Fetch SQL Error:", error);
        res.status(500).json({
            success: false,
            message: "Server Database Error"
        });
    }
};