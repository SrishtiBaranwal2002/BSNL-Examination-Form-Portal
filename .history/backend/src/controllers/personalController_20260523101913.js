export const savePersonalInfo = async (req, res) => {
    try {
        const { 
            registrationno, religion, father_name, mother_name, gender, 
            marital_status, adhar_card, mark1, mark2, LanguageName, 
            LanguageActionR, LanguageActionW, LanguageActionS,
            FamilyName, FaimilyAge, Realation, Occupation, Location, 
            PermanentfullAddress, PermanentState, PermanentDistrict, PermanentPincode,
            correspondenceAddress, correspondenceState, correspondenceDistrict, correspondencePincode
        } = req.body;

        if (!registrationno) {
            return res.status(400).json({ success: false, message: "Registration number is missing" });
        }

        // 1. Ensure this query is complete and closed
        const sql = `INSERT INTO personal_info (
            registrationno, religion, father_name, mother_name, gender, marital_status, adhar_card, mark1, mark2, 
            LanguageName, LanguageActionR, LanguageActionS, LanguageActionW, FamilyName, FaimilyAge, Realation, Occupation, Location,
            PermanentfullAddress, PermanentState, PermanentDistrict, PermanentPincode, 
            correspondenceAddress, correspondenceState, correspondenceDistrict, correspondencePincode
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        // 2. Ensure your values array matches exactly 26 items (in order)
        const values = [
            registrationno, religion, father_name, mother_name, gender, 
            marital_status, adhar_card, mark1, mark2, LanguageName, 
            LanguageActionR, LanguageActionS, LanguageActionW, FamilyName, 
            FaimilyAge, Realation, Occupation, Location, PermanentfullAddress, 
            PermanentState, PermanentDistrict, PermanentPincode,
            correspondenceAddress, correspondenceState, correspondenceDistrict, correspondencePincode
        ];

        await db.execute(sql, values);
        res.status(201).json({ success: true, message: "Data saved successfully!" });

    } catch (error) {
        console.error("SQL Error:", error);
        res.status(500).json({ success: false, message: "Database Error: " + error.message });
    }
};