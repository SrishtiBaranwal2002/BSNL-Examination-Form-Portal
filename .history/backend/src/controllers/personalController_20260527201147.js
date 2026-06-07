import db from "../../db.js";

export const savePersonalInfo = async (req, res) => {
    try {
        const { 
            registrationno, religion, father_name, mother_name, gender, 
            marital_status, adhar_card, mark1, mark2, LanguageName, 
            FamilyName, PermanentfullAddress, PermanentState, PermanentDistrict, 
            PermanentPincode, LocalAddress, LocalState, LocalDistrict, LocalPincode
        } = req.body;

        if (!registrationno) return res.status(400).json({ success: false, message: "Registration number missing" });

        // यहाँ 26 कॉलम का INSERT है
        const sql = `INSERT INTO personal_info (
            registrationno, religion, father_name, mother_name, gender, marital_status, 
            adhar_card, mark1, mark2, LanguageName, LanguageActionR, LanguageActionS, LanguageActionW, 
            FamilyName, FaimilyAge, Realation, Occupation, Location,
            PermanentfullAddress, PermanentState, PermanentDistrict, PermanentPincode, 
            LocalAddress, LocalState, LocalDistrict, LocalPincode
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) 
        ON DUPLICATE KEY UPDATE 
            religion=VALUES(religion), father_name=VALUES(father_name), mother_name=VALUES(mother_name), 
            gender=VALUES(gender), marital_status=VALUES(marital_status), adhar_card=VALUES(adhar_card), 
            mark1=VALUES(mark1), mark2=VALUES(mark2), LanguageName=VALUES(LanguageName), 
            FamilyName=VALUES(FamilyName), PermanentfullAddress=VALUES(PermanentfullAddress), 
            PermanentState=VALUES(PermanentState), PermanentDistrict=VALUES(PermanentDistrict), 
            PermanentPincode=VALUES(PermanentPincode), LocalAddress=VALUES(LocalAddress), 
            LocalState=VALUES(LocalState), LocalDistrict=VALUES(LocalDistrict), LocalPincode=VALUES(LocalPincode)`;

        // यहाँ 26 वैल्यूज होनी चाहिए (अनयूज्ड कॉलम्स के लिए null)
        const values = [
            registrationno, religion, father_name, mother_name, gender, marital_status, 
            adhar_card, mark1, mark2, LanguageName, null, null, null, // LanguageAction R, S, W
            FamilyName, null, null, null, null, // FaimilyAge, Realation, Occupation, Location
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