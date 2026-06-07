export const savePersonalInfo = async (req, res) => {
    try {
        // 1. डीस्ट्रक्चरिंग - स्पेलिंग और केस एकदम सटीक रखें
        const { 
            registrationno, religion, father_name, mother_name, gender, 
            marital_status, adhar_card, mark1, mark2, LanguageName, FamilyName,
            PermanentfullAddress, PermanentState, PermanentDistrict, PermanentPincode, // सही नाम
            correspondanceAddress, corrancepondanceState, correncepondaceDistrict, correncepondacePincode
        } = req.body;

        if (!registrationno) {
            return res.status(400).json({ success: false, message: "Registration number is missing" });
        }

        // 2. SQL क्वेरी (कॉलम के नाम वही रखें जो आपके डेटाबेस में हैं)
        const sql = `INSERT INTO personal_info (
            registrationno, religion, father_name, mother_name, gender, marital_status, adhar_card, mark1, mark2, 
            LanguageName, FamilyName, 
            PermanentfullAddress, PermanentState, PermanentDistrict, PermanentPincode, 
            correspondanceAddress, corrancepondanceState, correncepondaceDistrict, correncepondacePincode
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) 
        ON DUPLICATE KEY UPDATE 
            religion=?, father_name=?, mother_name=?, gender=?, marital_status=?, adhar_card=?, mark1=?, mark2=?, 
            LanguageName=?, FamilyName=?, 
            PermanentfullAddress=?, PermanentState=?, PermanentDistrict=?, PermanentPincode=?, 
            correspondanceAddress=?, corrancepondanceState=?, correncepondaceDistrict=?, correncepondacePincode=?`;

        // 3. वैल्यूज ऐरे - ध्यान से देखें कि यहाँ 'correspondanceAddress' इस्तेमाल हो रहा है
        const values = [
            // INSERT
            registrationno, religion || null, father_name || null, mother_name || null, gender || null, 
            marital_status || null, adhar_card || null, mark1 || null, mark2 || null,
            LanguageName || null, FamilyName || null, 
            PermanentfullAddress || null, PermanentState || null, PermanentDistrict || null, PermanentPincode || null,
            correspondanceAddress || null, corrancepondanceState || null, correncepondaceDistrict || null, correncepondacePincode || null,

            // UPDATE
            religion || null, father_name || null, mother_name || null, gender || null, 
            marital_status || null, adhar_card || null, mark1 || null, mark2 || null,
            LanguageName || null, FamilyName || null, 
            PermanentfullAddress || null, PermanentState || null, PermanentDistrict || null, PermanentPincode || null,
            correspondanceAddress || null, corrancepondanceState || null, correncepondaceDistrict || null, correncepondacePincode || null
        ];

        const [result] = await db.execute(sql, values);

        res.status(201).json({ success: true, message: "Data saved successfully!" });

    } catch (error) {
        console.error("SQL Error:", error);
        res.status(500).json({ success: false, message: "Database Error: " + error.message });
    }
};