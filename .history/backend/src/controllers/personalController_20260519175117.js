import db from "../../db.js"; 

export const savePersonalInfo = async (req, res) => {
    try {
        const { registrationno, personalDetails, languages, familyDetails, addressData } = req.body;

        if (!registrationno || !personalDetails) {
            return res.status(400).json({ success: false, message: "Required data is missing" });
        }

        // 🎯 1. एरे में से पहली भाषा और पहला फैमिली मेंबर निकालें (आपके टेबल स्ट्रक्चर के लिए)
        const lang1 = languages && languages[0] ? languages[0] : {};
        const fam1 = familyDetails && familyDetails[0] ? familyDetails[0] : {};
        
        const perm = addressData?.permanent || {};
        const corr = addressData?.correspondence || {};

        // 🎯 2. SQL क्वेरी - आपके टेबल के सभी 27 कॉलम्स के नाम (id ऑटो-इन्क्रीमेंट है)
        const sql = `INSERT INTO personal_info (
            registrationno, religion, father_name, mother_name, gender, marital_status, adhar_card, mark1, mark2,
            LanguageName, \`LanguageAction(R)\`, \`LanguageAction(S)\`, \`LanguageAction(W)\`,
            FamilyName, FaimilyAge, Realation, Occupation, Location,
            \`Permanent Address\`, FullAddress, State, District, Pincode,
            CorrespondanceAddress, CorrancepondanceState, CorrencepondaceDistrict, CorrencepondacePincode
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE 
            religion=?, father_name=?, mother_name=?, gender=?, marital_status=?, adhar_card=?, mark1=?, mark2=?,
            LanguageName=?, \`LanguageAction(R)\`=?, \`LanguageAction(S)\`=?, \`LanguageAction(W)\`=?,
            FamilyName=?, FaimilyAge=?, Realation=?, Occupation=?, Location=?,
            \`Permanent Address\`=?, FullAddress=?, State=?, District=?, Pincode=?,
            CorrespondanceAddress=?, CorrancepondanceState=?, CorrencepondaceDistrict=?, CorrencepondacePincode=?`;

        // 🎯 3. वैल्यूज का सटीक एरे (INSERT और UPDATE दोनों के लिए)
        const rowValues = [
            registrationno,
            personalDetails.religion || null,
            personalDetails.fatherName || null,
            personalDetails.motherName || null,
            personalDetails.gender || null,
            personalDetails.maritalStatus || null,
            personalDetails.adharCard || null,
            personalDetails.mark1 || null,
            personalDetails.mark2 || null,
            lang1.name || "",
            lang1.read ? "Yes" : "No",
            lang1.speak ? "Yes" : "No",
            lang1.write ? "Yes" : "No",
            fam1.name || "",
            fam1.age ? parseInt(fam1.age) : null,
            fam1.relation || "",
            fam1.occupation || "",
            fam1.location || "",
            perm.address || "",
            perm.address || "", // FullAddress में भी वही डाल रहे हैं
            perm.state || "",
            perm.district || "",
            perm.pincode ? parseInt(perm.pincode) : null,
            corr.address || "",
            corr.state || "",
            corr.district || "",
            corr.pincode ? parseInt(corr.pincode) : null
        ];

        // ON DUPLICATE KEY UPDATE के लिए वैल्यूज को दोगुना (Duplicate) करें (सिवाय registrationno के)
        const values = [registrationno, ...rowValues.slice(1), ...rowValues.slice(1)];

        await db.execute(sql, values);

        return res.status(200).json({
            success: true,
            message: "Data saved successfully!"
        });

    } catch (error) {
        console.error("SQL Error:", error);
        return res.status(500).json({ success: false, message: "Database Error: " + error.message });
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
                message: "No personal info found"
            });
        }

        const data = rows[0];

        // 🎯 4. डेटाबेस के सीधे कॉलम्स को वापस रिएक्ट के स्टेट (Array/Object) फॉर्मेट में ढालें
        return res.status(200).json({
            success: true,
            data: {
                personalDetails: {
                    religion: data.religion,
                    fatherName: data.father_name,   
                    motherName: data.mother_name,
                    gender: data.gender,
                    maritalStatus: data.marital_status,
                    adharCard: data.adhar_card,
                    mark1: data.mark1,
                    mark2: data.mark2
                },
                languages: [
                    { 
                        id: 1, 
                        name: data.LanguageName || "", 
                        read: data['LanguageAction(R)'] === "Yes", 
                        speak: data['LanguageAction(S)'] === "Yes", 
                        write: data['LanguageAction(W)'] === "Yes", 
                        mandatory: true 
                    }
                ],
                familyDetails: [
                    { 
                        name: data.FamilyName || "", 
                        age: data.FaimilyAge || "", 
                        relation: data.Realation || "", 
                        occupation: data.Occupation || "", 
                        location: data.Location || "" 
                    }
                ],
                addressData: {
                    isSame: data.\`Permanent Address\` === data.CorrespondanceAddress,
                    permanent: { 
                        address: data.\`Permanent Address\` || "", 
                        state: data.State || "", 
                        district: data.District || "", 
                        pincode: data.Pincode || "" 
                    },
                    correspondence: { 
                        address: data.CorrespondanceAddress || "", 
                        state: data.CorrancepondanceState || "", 
                        district: data.CorrencepondaceDistrict || "", 
                        pincode: data.CorrencepondacePincode || "" 
                    }
                }
            }
        });

    } catch (error) {
        console.error("Fetch SQL Error:", error);
        return res.status(500).json({ success: false, message: "Server Database Error" });
    }
};