import db from "../../db.js"; 

export const savePersonalInfo = async (req, res) => {
    try {
        // 🎯 registrationno को भी निकालें जो फ्रंटएंड पेलोड के रूट पर है
        const { registrationno, personalDetails,languages, familyDetails,addressData} = req.body;

        if (!personalDetails) {
            return res.status(400).json({ success: false, message: "personalDetails is missing" });
        }

        // 🎯 SQL में registration_no कॉलम को भी शामिल करें (9 कॉलम = 9 placeholders)
        const sql = `INSERT INTO personal_info (
            registrationno, religion, father_name, mother_name, gender, marital_status, adhar_card, mark1, mark2
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) 
        ON DUPLICATE KEY UPDATE 
            religion=?, father_name=?, mother_name=?, gender=?, marital_status=?, adhar_card=?, mark1=?, mark2=?`;

        // values में registrationno सबसे पहले आएगा
        const values = [
            registrationno,
            personalDetails.religion || null,
            personalDetails.fatherName || null,
            personalDetails.motherName || null,
            personalDetails.gender || null,
            personalDetails.maritalStatus || null,
            personalDetails.adharCard || null,
            personalDetails.mark1 || null,
            personalDetails.mark2 || null,
            // ON DUPLICATE KEY UPDATE के लिए दोबारा सेम वैल्यूज (ताकि अगली बार यूजर अपडेट करे तो एरर न आए)
            personalDetails.religion || null,
            personalDetails.fatherName || null,
            personalDetails.motherName || null,
            personalDetails.gender || null,
            personalDetails.maritalStatus || null,
            personalDetails.adharCard || null,
            personalDetails.mark1 || null,
            personalDetails.mark2 || null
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
        // URL से registrationno निकालें (e.g., /api/v1/personalinfo/BSNL2026863694)
        const { registrationno } = req.params; 

        const sql = `SELECT * FROM personal_info WHERE registrationno = ?`;
        const [rows] = await db.execute(sql, [registrationno]);

        // अगर डेटाबेस में कैंडिडेट नहीं मिलता है
        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No personal info found for this registration number"
            });
        }

        const data = rows[0];

        // 🎯 डेटा को उसी फॉर्मेट में मैप करें जैसा फ्रंटएंड का useState उम्मीद कर रहा है
        res.status(200).json({
            success: true,
            data: {
                personalDetails: {
                    religion: data.religion,
                    fatherName: data.father_name,   // DB (snake_case) से React (camelCase) मैपिंग
                    motherName: data.mother_name,
                    gender: data.gender,
                    maritalStatus: data.marital_status,
                    adharCard: data.adhar_card,
                    mark1: data.mark1,
                    mark2: data.mark2
                },
                
                // अगर आप भाषा और एड्रेस भी इसी टेबल में रखते हैं तो यहाँ जोड़ सकते हैं
                //language
                Language:{

            
                    Language:data.Language,
                    Action:data.Action
                },

                
                //faimily
                Faimily:{
                
                    FaimilyName:data.FaimilyName,
                    FaimilyAge: data.FaimilyAge,
                    Relation: data.Relation,
                    Occupation:data.Occupation,
                    Location:data.Location,
                },
            
                Address:{
                
                    PermanentAddress:data.PermanentAddress,
                    FullAddress:data.FullAddress,
                    State: data.State,
                    District:data.District,
                    Pincode:data.Pincode,
                    CorrespondenceAddress:data.CorrespondenceAddress,
                    CorrespondenceState:data.CorrespondenceState,
                    CorrencepondanceDistrict: data.CorrencepondanceDistrict,
                    CorrencepondancePincode: data.CorrencepondancePincode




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