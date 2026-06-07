import db from "../../db.js"; 

export const savePersonalInfo = async (req, res) => {
    try {
        // 🎯 registrationno को भी निकालें जो फ्रंटएंड पेलोड के रूट पर है
        const { registrationno, personalDetails } = req.body;

        if (!personalDetails) {
            return res.status(400).json({ success: false, message: "personalDetails is missing" });
        }

        // 🎯 SQL में registration_no कॉलम को भी शामिल करें (9 कॉलम = 9 placeholders)
        const sql = `INSERT INTO personal_info (
            registration_no, religion, father_name, mother_name, gender, marital_status, adhar_card, mark1, mark2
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