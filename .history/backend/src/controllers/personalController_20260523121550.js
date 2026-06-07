import db from "../../db.js";

export const savePersonalInfo = async (req, res) => {
    try {
        const { 
            registrationno, religion, father_name, mother_name, gender, 
            marital_status, adhar_card, mark1, mark2, LanguageName, 
            LanguageActionR,LanguageActionW,LanguageActionS,
            FamilyName,FaimilyAge,	Realation,	Occupation,	Location, PermanentfullAddress, PermanentState, PermanentDistrict, PermanentPincode,
            correspondenceAddress, correspondenceState, correspondenceDistrict, correspondencePincode
        } = req.body;

        if (!registrationno) {
            return res.status(400).json({ success: false, message: "Registration number is missing" });
        }

       const sql = `INSERT INTO personal_info (
    registrationno, religion, father_name, mother_name, gender, marital_status, adhar_card, mark1, mark2, 
    LanguageName, LanguageActionR, LanguageActionS, LanguageActionW, FamilyName, FaimilyAge, Realation, Occupation, Location,
    PermanentfullAddress, PermanentState, PermanentDistrict, PermanentPincode, 
    corresspondenceAddress, correspondenceState, correspondenceDistrict, correspondencePincode
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) 
ON DUPLICATE KEY UPDATE 
    religion=VALUES(religion), father_name=VALUES(father_name), mother_name=VALUES(mother_name), gender=VALUES(gender), 
    marital_status=VALUES(marital_status), adhar_card=VALUES(adhar_card), mark1=VALUES(mark1), mark2=VALUES(mark2), 
    LanguageName=VALUES(LanguageName), LanguageActionR=VALUES(LanguageActionR), LanguageActionS=VALUES(LanguageActionS), 
    LanguageActionW=VALUES(LanguageActionW), FamilyName=VALUES(FamilyName), FaimilyAge=VALUES(FaimilyAge), 
    Realation=VALUES(Realation), Occupation=VALUES(Occupation), Location=VALUES(Location),
    PermanentfullAddress=VALUES(PermanentfullAddress), PermanentState=VALUES(PermanentState), PermanentDistrict=VALUES(PermanentDistrict), PermanentPincode=VALUES(PermanentPincode), 
    correspondenceAddress=VALUES(correspondenceAddress), correspondenceState=VALUES(correspondenceState), correspondenceDistrict=VALUES(correspondenceDistrict), correspondencePincode=VALUES(correspondencePincode)`;;

        const values = [
            // INSERT
            registrationno, religion || null, father_name || null, mother_name || null, gender || null, 
            marital_status || null, adhar_card || null, mark1 || null, mark2 || null,
            LanguageName || null, FamilyName || null, 
            PermanentfullAddress || null, PermanentState || null, PermanentDistrict || null, PermanentPincode || null,
            correspondenceAddress || null, correspondenceState || null, correspondenceDistrict || null, correspondencePincode || null,

            // UPDATE
            religion || null, father_name || null, mother_name || null, gender || null, 
            marital_status || null, adhar_card || null, mark1 || null, mark2 || null,
            LanguageName || null, FamilyName || null, 
            PermanentfullAddress || null, PermanentState || null, PermanentDistrict || null, PermanentPincode || null,
            correspondenceAddress || null, correspondenceState || null, correspondenceDistrict || null, correspondencePincode || null
        ];

        await db.execute(sql, values);
        res.status(201).json({ success: true, message: "Data saved successfully!" });

    } catch (error) {
    console.error("SQL Error Full Details:", error); // Ye console mein error ki asli wajah batayega
    res.status(500).json({ success: false, message: error.message });
}
};
  
export const getPersonalInfo = async (req, res) => {
    try {
        const { registrationno } = req.params;
        const sql = "SELECT * FROM personal_info WHERE registrationno = ?";
        const [rows] = await db.execute(sql, [registrationno]);

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: "Record not found" });
        }

        res.status(200).json({ success: true, data: rows[0] });
    } catch (error) {
        console.error("Fetch Error:", error);
        res.status(500).json({ success: false, message: "Database Error: " + error.message });
    }
};