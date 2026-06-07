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
            mark1, mark2
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`;

        const values = [
            personalDetails.religion ,
            personalDetails.father_name,
            personalDetails.mother_name,
            personalDetails.gender,
            personalDetails.marital_Status ,
            personalDetails.adharCard ,
            personalDetails.mark1 ,
            personalDetails.mark2,
            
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