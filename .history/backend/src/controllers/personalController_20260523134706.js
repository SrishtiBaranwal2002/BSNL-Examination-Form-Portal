export const savePersonalInfo = async (req, res) => {
    try {
        const { 
            registrationno, religion, father_name, mother_name, gender, 
            marital_status, adhar_card, mark1, mark2, LanguageName, 
            LanguageActionR, LanguageActionS, LanguageActionW,
            FamilyName, FaimilyAge, Realation, Occupation, Location, 
            PermanentfullAddress, PermanentState, PermanentDistrict, PermanentPincode,
            LocalAddress, LocalState, LocalDistrict, LocalPincode 
        } = req.body;

        if (!registrationno) {
            return res.status(400).json({ success: false, message: "Registration number missing" });
        }

        // 1. Column List (Table Schema ke exact order mein)
        const sql = `INSERT INTO personal_info (
            registrationno, religion, father_name, mother_name, gender, marital_status, adhar_card, mark1, mark2, 
            LanguageName, LanguageActionR, LanguageActionS, LanguageActionW, FamilyName, FaimilyAge, Realation, Occupation, Location,
            PermanentfullAddress, PermanentState, PermanentDistrict, PermanentPincode, 
            LocalAddress, LocalState, LocalDistrict, LocalPincode
        ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) 
        ON DUPLICATE KEY UPDATE 
            religion=VALUES(religion), father_name=VALUES(father_name), mother_name=VALUES(mother_name), gender=VALUES(gender), 
            marital_status=VALUES(marital_status), adhar_card=VALUES(adhar_card), mark1=VALUES(mark1), mark2=VALUES(mark2), 
            LanguageName=VALUES(LanguageName), LanguageActionR=VALUES(LanguageActionR), LanguageActionS=VALUES(LanguageActionS), 
            LanguageActionW=VALUES(LanguageActionW), FamilyName=VALUES(FamilyName), FaimilyAge=VALUES(FaimilyAge), 
            Realation=VALUES(Realation), Occupation=VALUES(Occupation), Location=VALUES(Location),
            PermanentfullAddress=VALUES(PermanentfullAddress), PermanentState=VALUES(PermanentState), PermanentDistrict=VALUES(PermanentDistrict), PermanentPincode=VALUES(PermanentPincode), 
            LocalAddress=VALUES(LocalAddress), LocalState=VALUES(LocalState), LocalDistrict=VALUES(LocalDistrict), LocalPincode=VALUES(LocalPincode)`;

        // 2. Values array (Iska count 26 hona chahiye)
        const values = [
            registrationno, religion || null, father_name || null, mother_name || null, gender || null, 
            marital_status || null, adhar_card || null, mark1 || null, mark2 || null,
            LanguageName || null, LanguageActionR || null, LanguageActionS || null, LanguageActionW || null, 
            FamilyName || null, FaimilyAge || null, Realation || null, Occupation || null, Location || null,
            PermanentfullAddress || null, PermanentState || null, PermanentDistrict || null, PermanentPincode || null,
            LocalAddress || null, LocalState || null, LocalDistrict || null, LocalPincode || null
        ];

        // 3. db.query use karein (packet errors ke liye better)
        await db.query(sql, values);
        res.status(200).json({ success: true, message: "Data saved successfully!" });

    } catch (error) {
        console.error("SQL Error:", error);
        res.status(500).json({ success: false, message: "Database Error: " + error.message });
    }
};