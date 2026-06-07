import db from "../../db.js"; 

export const savePersonalInfo = async (req, res) => {
    try {
        const { registrationno, personalDetails, languages, familyDetails, addressData } = req.body;

        if (!registrationno) {
            return res.status(400).json({ success: false, message: "Registration number is missing" });
        }
        if (!personalDetails) {
            return res.status(400).json({ success: false, message: "personalDetails is missing" });
        }
        if (!addressData) {
            return res.status(400).json({ success: false, message: "addressData is missing" });
        }

        // 🎯 Refactored to map directly to your actual SQL Table column naming definitions
        const sql = `INSERT INTO personal_info (
            registrationno, religion, father_name, mother_name, gender, marital_status, adhar_card, mark1, mark2,
            LanguageName, FamilyName, \`Permanent full Address\`, PermanentState, PermanentDistrict, PermanentPincode,
            CorrespondanceAddress, CorrancepondanceState, CorrencepondaceDistrict, CorrencepondacePincode
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) 
        ON DUPLICATE KEY UPDATE 
            religion=?, father_name=?, mother_name=?, gender=?, marital_status=?, adhar_card=?, mark1=?, mark2=?,
            LanguageName=?, FamilyName=?, \`Permanent full Address\`=?, PermanentState=?, PermanentDistrict=?, PermanentPincode=?,
            CorrespondanceAddress=?, CorrancepondanceState=?, CorrencepondaceDistrict=?, CorrencepondacePincode=?`;

        const languagesStr = languages ? JSON.stringify(languages) : null;
        const familyStr = familyDetails ? JSON.stringify(familyDetails) : null;

        const values = [
            // --- FOR INSERT ---
            registrationno,
            personalDetails.religion || null,
            personalDetails.father_name || null,  // Fixed property casing mapping
            personalDetails.mother_name || null,  // Fixed property casing mapping
            personalDetails.gender || null,
            personalDetails.marital_status || null, // Fixed property casing mapping
            personalDetails.adhar_card || null,    // Fixed property casing mapping
            personalDetails.mark1 || null,
            personalDetails.mark2 || null,
            languagesStr,
            familyStr,
            addressData.PermanentfullAddress || null,
            addressData.PermanentState || null,
            addressData.PermanentDistrict || null,
            addressData.PermanentPincode || null,
            addressData.CorrespondanceAddress || null,
            addressData.CorrancepondanceState || null,
            addressData.CorrencepondaceDistrict || null,
            addressData.CorrencepondacePincode || null,

            // --- FOR ON DUPLICATE KEY UPDATE ---
            personalDetails.religion || null,
            personalDetails.father_name || null,
            personalDetails.mother_name || null,
            personalDetails.gender || null,
            personalDetails.marital_status || null,
            personalDetails.adhar_card || null,
            personalDetails.mark1 || null,
            personalDetails.mark2 || null,
            languagesStr,
            familyStr,
            addressData.PermanentfullAddress || null,
            addressData.PermanentState || null,
            addressData.PermanentDistrict || null,
            addressData.PermanentPincode || null,
            addressData.CorrespondanceAddress || null,
            addressData.CorrancepondanceState || null,
            addressData.CorrencepondaceDistrict || null,
            addressData.CorrencepondacePincode || null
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

        let parsedLanguages = [];
        let parsedFamily = [];

        try {
            if (data.LanguageName) parsedLanguages = JSON.parse(data.LanguageName);
            if (data.FamilyName) parsedFamily = JSON.parse(data.FamilyName);
        } catch (e) {
            console.error("Error parsing JSON strings from DB:", e);
        }

        res.status(200).json({
            success: true,
            data: {
                personalDetails: {
                    religion: data.religion,
                    father_name: data.father_name,   
                    mother_name: data.mother_name,
                    gender: data.gender,
                    marital_status: data.marital_status,
                    adhar_card: data.adhar_card,
                    mark1: data.mark1,
                    mark2: data.mark2
                },
                languages: parsedLanguages,
                familyDetails: parsedFamily,
                addressData: {
                    PermanentfullAddress: data['Permanent full Address'],
                    PermanentState: data.PermanentState,
                    PermanentDistrict: data.PermanentDistrict,
                    PermanentPincode: data.PermanentPincode,
                    CorrespondanceAddress: data.CorrespondanceAddress,
                    CorrancepondanceState: data.CorrancepondanceState,
                    CorrencepondaceDistrict: data.CorrencepondaceDistrict,
                    CorrencepondacePincode: data.CorrencepondacePincode
                }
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