export const savePersonalInfo = async (req, res) => {
    try {
        const { 
            registrationno, religion, father_name, mother_name, gender, 
            marital_status, adhar_card, mark1, mark2, LanguageName, 
            FamilyName, PermanentfullAddress, PermanentState, PermanentDistrict, 
            PermanentPincode, LocalAddress, LocalState, LocalDistrict, LocalPincode
        } = req.body;

        if (!registrationno) {
            return res.status(400).json({ success: false, message: "Registration number missing" });
        }

        // SQL क्वेरी: ध्यान रखें कि '?' उतने ही हों जितने वैल्यूज हैं
        const sql = `INSERT INTO personal_info (
            registrationno, religion, father_name, mother_name, gender, marital_status, 
            adhar_card, mark1, mark2, LanguageName, FamilyName, 
            PermanentfullAddress, PermanentState, PermanentDistrict, PermanentPincode, 
            LocalAddress, LocalState, LocalDistrict, LocalPincode
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) 
        ON DUPLICATE KEY UPDATE 
            religion=VALUES(religion), father_name=VALUES(father_name), mother_name=VALUES(mother_name), 
            gender=VALUES(gender), marital_status=VALUES(marital_status), adhar_card=VALUES(adhar_card), 
            mark1=VALUES(mark1), mark2=VALUES(mark2), LanguageName=VALUES(LanguageName), 
            FamilyName=VALUES(FamilyName), PermanentfullAddress=VALUES(PermanentfullAddress), 
            PermanentState=VALUES(PermanentState), PermanentDistrict=VALUES(PermanentDistrict), 
            PermanentPincode=VALUES(PermanentPincode), LocalAddress=VALUES(LocalAddress), 
            LocalState=VALUES(LocalState), LocalDistrict=VALUES(LocalDistrict), LocalPincode=VALUES(LocalPincode)`;

        const values = [
            registrationno, religion, father_name, mother_name, gender, marital_status, 
            adhar_card, mark1, mark2, LanguageName, FamilyName, 
            PermanentfullAddress, PermanentState, PermanentDistrict, PermanentPincode, 
            LocalAddress, LocalState, LocalDistrict, LocalPincode
        ];

        await db.execute(sql, values);
        res.status(200).json({ success: true, message: "Data saved successfully!" });

    } catch (error) {
        console.error("SQL Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};