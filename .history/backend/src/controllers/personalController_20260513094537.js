const db = require('../config/db'); // Aapka database connection

exports.savePersonalInfo = async (req, res) => {
    try {
        const { personalDetails, languages, addressData } = req.body;

        const sql = `INSERT INTO candidates (
            religion, father_name, mother_name, gender, marital_status, adhar_card, 
            mark1, mark2, languages_known, 
            perm_address, perm_state, perm_district, perm_pincode,
            corr_address, corr_state, corr_district, corr_pincode
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        const values = [
            personalDetails.religion,
            personalDetails.fatherName,
            personalDetails.motherName,
            personalDetails.gender,
            personalDetails.maritalStatus,
            personalDetails.adharCard,
            personalDetails.mark1,
            personalDetails.mark2,
            JSON.stringify(languages), // Array ko stringify karna zaroori hai
            addressData.permanent.address,
            addressData.permanent.state,
            addressData.permanent.district,
            addressData.permanent.pincode,
            addressData.correspondence.address,
            addressData.correspondence.state,
            addressData.correspondence.district,
            addressData.correspondence.pincode
        ];

        // Query Execute karein
        const [result] = await db.execute(sql, values);

        res.status(201).json({
            success: true,
            message: "Data saved successfully in SQL!",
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