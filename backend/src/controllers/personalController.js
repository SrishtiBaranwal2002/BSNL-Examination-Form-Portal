import db from "../../db.js";

// 1. डेटा सेव करने का फंक्शन
export const savePersonalInfo = async (req, res) => {
    try {
        const { 
            registrationno, religion, father_name, mother_name, gender, 
            marital_status, adhar_card, mark1, mark2, LanguageName, 
            FamilyName, PermanentfullAddress, PermanentState, PermanentDistrict, 
            PermanentPincode, LocalAddress, LocalState, LocalDistrict, LocalPincode
        } = req.body;
        console.log(req.body)

        if (!registrationno) return res.status(400).json({ success: false, message: "Registration number missing" });

        // SQL Query (कॉलम और वैल्यूज की संख्या 19 है)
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

// 2. डेटा फेच करने का फंक्शन (जो पहले मिसिंग था)
export const getPersonalInfo = async (req, res) => {
    console.log(req.body)
    try {
        const { registrationno } = req.params;

        if (!registrationno) return res.status(400).json({ success: false, message: "Registration number required" });

        const sql = "SELECT * FROM personal_info WHERE registrationno = ?";
        const [rows] = await db.execute(sql, [registrationno]);

        if (rows.length > 0) {
            res.status(200).json({ success: true, data: rows[0] });
        } else {
            res.status(404).json({ success: false, message: "No record found" });
        }
    } catch (error) {
        console.error("Fetch Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};