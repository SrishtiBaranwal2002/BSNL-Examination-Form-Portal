export const savePersonalInfo = async (req, res) => {
    try {
        const { 
            registrationno, religion, father_name, mother_name, gender, 
            marital_status, adhar_card, mark1, mark2, LanguageName, 
            FamilyName, PermanentfullAddress, PermanentState, PermanentDistrict, 
            PermanentPincode, correspondenceAddress, correspondenceState, 
            correspondenceDistrict, correspondencePincode 
        } = req.body;

        const sql = `INSERT INTO personal_info (
            registrationno, religion, father_name, mother_name, gender, marital_status, adhar_card, mark1, mark2, 
            LanguageName, FamilyName, 
            PermanentfullAddress, PermanentState, PermanentDistrict, PermanentPincode, 
            correspondenceAddress, correspondenceState, correspondenceDistrict, correspondencePincode
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) 
        ON DUPLICATE KEY UPDATE 
            religion=VALUES(religion), father_name=VALUES(father_name), mother_name=VALUES(mother_name), 
            gender=VALUES(gender), marital_status=VALUES(marital_status), adhar_card=VALUES(adhar_card), 
            mark1=VALUES(mark1), mark2=VALUES(mark2), LanguageName=VALUES(LanguageName), 
            FamilyName=VALUES(FamilyName), PermanentfullAddress=VALUES(PermanentfullAddress), 
            PermanentState=VALUES(PermanentState), PermanentDistrict=VALUES(PermanentDistrict), 
            PermanentPincode=VALUES(PermanentPincode), correspondenceAddress=VALUES(correspondenceAddress), 
            correspondenceState=VALUES(correspondenceState), correspondenceDistrict=VALUES(correspondenceDistrict), 
            correspondencePincode=VALUES(correspondencePincode)`;

        const values = [
            registrationno, religion, father_name, mother_name, gender, marital_status, adhar_card, mark1, mark2, 
            LanguageName, FamilyName, 
            PermanentfullAddress, PermanentState, PermanentDistrict, PermanentPincode, 
            correspondenceAddress, correspondenceState, correspondenceDistrict, correspondencePincode
        ];

        await db.execute(sql, values);
        res.status(200).json({ success: true, message: "Data saved successfully!" });
    } catch (error) {
        console.error("SQL Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};