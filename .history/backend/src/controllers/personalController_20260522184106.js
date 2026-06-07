import db from "../../db.js";

export const savePersonalInfo = async (req, res) => {
    try {
        const { 
            registrationno, religion, father_name, mother_name, gender, 
            marital_status, adhar_card, mark1, mark2, LanguageName, 
            LanguageActionR, LanguageActionS, LanguageActionW,
            FamilyName, FaimilyAge, Realation, Occupation, Location, 
            PermanentfullAddress, PermanentState, PermanentDistrict, PermanentPincode,
            correspondanceAddress, correspondanceState, correspondanceDistrict, correspondancePincode
        } = req.body;

        if (!registrationno) {
            return res.status(400).json({ success: false, message: "Registration number is missing" });
        }

        const sql = `INSERT INTO personal_info (
            registrationno, religion, father_name, mother_name, gender, marital_status, adhar_card, mark1, mark2, 
            LanguageName, FamilyName, 
            PermanentfullAddress, PermanentState, PermanentDistrict, PermanentPincode, 
            correspondanceAddress, correspondanceState, correspondanceDistrict, correspondancePincode
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) 
        ON DUPLICATE KEY UPDATE 
            religion=?, father_name=?, mother_name=?, gender=?, marital_status=?, adhar_card=?, mark1=?, mark2=?, 
            LanguageName=?, FamilyName=?, 
            PermanentfullAddress=?, PermanentState=?, PermanentDistrict=?, PermanentPincode=?, 
            correspondanceAddress=?, correspondanceState=?, correspondanceDistrict=?, correspondancePincode=?`;

        const values = [
            registrationno, religion || null, father_name || null, mother_name || null, gender || null, 
            marital_status || null, adhar_card || null, mark1 || null, mark2 || null,
            LanguageName || null, FamilyName || null, 
            PermanentfullAddress || null, PermanentState || null, PermanentDistrict || null, PermanentPincode || null,
            correspondanceAddress || null, correspondanceState || null, correspondanceDistrict || null, correspondancePincode || null,
            
            religion || null, father_name || null, mother_name || null, gender || null, 
            marital_status || null, adhar_card || null, mark1 || null, mark2 || null,
            LanguageName || null, FamilyName || null, 
            PermanentfullAddress || null, PermanentState || null, PermanentDistrict || null, PermanentPincode || null,
            correspondanceAddress || null, correspondanceState || null, correspondanceDistrict || null, correspondancePincode || null
        ];

        await db.execute(sql, values);
        res.status(201).json({ success: true, message: "Data saved successfully!" });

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
            return res.status(404).json({ success: false, message: "No info found" });
        }
        res.status(200).json({ success: true, data: rows[0] });
    } catch (error) {
        console.error("Fetch SQL Error:", error);
        res.status(500).json({ success: false, message: "Server Database Error" });
    }
};