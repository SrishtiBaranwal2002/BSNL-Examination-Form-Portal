import db from "../../db.js"; 

export const savePersonalInfo = async (req, res) => {
    try {
        const { personalDetails, languages, addressData } = req.body;

        // Check if data exists to prevent "undefined" errors
        if (!personalDetails || !addressData) {
            return res.status(400).json({ success: false, message: "Required data missing" });
        }

        const sql = `INSERT INTO personal_info (
            religion, father_name, mother_name, gender, marital_status, adhar_card, 
            mark1, mark2, languages_known, 
            perm_address, perm_state, perm_district, perm_pincode,
            corr_address, corr_state, corr_district, corr_pincode
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        const values = [
            personalDetails.religion || null,
            personalDetails.fatherName || null,
            personalDetails.motherName || null,
            personalDetails.gender || null,
            personalDetails.maritalStatus || null,
            personalDetails.adharCard || null,
            personalDetails.mark1 || null,
            personalDetails.mark2 || null,
            JSON.stringify(languages || []),
            addressData.permanent?.address || null,
            addressData.permanent?.state || null,
            addressData.permanent?.district || null,
            addressData.permanent?.pincode || null,
            addressData.correspondence?.address || null,
            addressData.correspondence?.state || null,
            addressData.correspondence?.district || null,
            addressData.correspondence?.pincode || null
        ];

        const [result] = await db.execute(sql, values);

        res.status(201).json({
            success: true,
            message: "Data saved successfully!",
            insertId: result.insertId
        });

    } catch (error) {
        console.error("SQL Error:", error);
        res.status(500).json({
            success: false,
            message: error.code === 'ER_DUP_ENTRY' ? "Adhar Card already exists" : "Database Error"
        });
    }
};