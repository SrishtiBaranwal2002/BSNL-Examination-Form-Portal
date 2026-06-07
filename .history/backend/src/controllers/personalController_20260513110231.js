import db from "../../db.js"; 

export const savePersonalInfo = async (req, res) => {
    try {
        // 1. Destructure carefully from req.body
        const { personalDetails, languages, addressData } = req.body;

        // 2. Check if personalDetails exists (Safety Check)
        if (!personalDetails) {
            return res.status(400).json({ 
                success: false, 
                message: "Backend Error: personalDetails is missing in request body" 
            });
        }

        // 3. SQL Query (8 Columns = 8 Placeholders)
        const sql = `INSERT INTO personal_info (
            religion, father_name, mother_name, gender, marital_status, adhar_card, 
            mark1, mark2
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

        // 4. Mapping values (Check these keys match your Frontend State exactly)
        const values = [
            personalDetails.religion || null,
            personalDetails.fatherName || null,   // React state check: fatherName
            personalDetails.motherName || null,   // React state check: motherName
            personalDetails.gender || null,
            personalDetails.maritalStatus || null, // React state check: maritalStatus
            personalDetails.adharCard || null,
            personalDetails.mark1 || null,
            personalDetails.mark2 || null
        ];

        // 5. Execute
        const [result] = await db.execute(sql, values);

        res.status(201).json({
            success: true,
            message: "Data saved successfully!",
            insertId: result.insertId
        });

    } catch (error) {
        // Detailed console log for debugging
        console.error("SQL Error:", error);
        
        res.status(500).json({
            success: false,
            message: error.code === 'ER_DUP_ENTRY' ? "Adhar Card already exists" : "Database Error: " + error.message
        });
    }
};