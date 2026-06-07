import db from "../config/db.js"; // Aapka db connection file

export const saveQualification = async (req, res) => {
    try {
        const { tenth, twelfth, ca_cma, gpaFormat } = req.body;

        // Validation: Mandatory sections check
        if (!tenth.subject || !ca_cma.subject || !gpaFormat) {
            return res.status(400).json({ 
                success: false, 
                message: "Please fill all mandatory fields (10th, CA/CMA, and GPA format)." 
            });
        }

        const sql = `INSERT INTO qualification_details (
            tenth_subject, tenth_school, tenth_board, tenth_year, tenth_total, tenth_obtained, tenth_percentage, tenth_mode, tenth_years,
            twelfth_subject, twelfth_school, twelfth_board, twelfth_year, twelfth_total, twelfth_obtained, twelfth_percentage, twelfth_mode, twelfth_years,
            ca_subject, ca_school, ca_board, ca_year, ca_total, ca_obtained, ca_percentage, ca_mode, ca_years,
            gpa_format
        ) VALUES (?,?,?,?,?,?,?,?,?, ?,?,?,?,?,?,?,?,?, ?,?,?,?,?,?,?,?,?, ?)`;

        const values = [
            // 10th
            tenth.subject, tenth.school, tenth.board, tenth.year || null, 
            tenth.totalMarks || 0, tenth.obtained || 0, tenth.percentage || 0, 
            tenth.mode, tenth.years,
            // 12th
            twelfth.subject, twelfth.school, twelfth.board, twelfth.year || null, 
            twelfth.totalMarks || 0, twelfth.obtained || 0, twelfth.percentage || 0, 
            twelfth.mode, twelfth.years,
            // CA/CMA
            ca_cma.subject, ca_cma.school, ca_cma.board, ca_cma.year || null, 
            ca_cma.totalMarks || 0, ca_cma.obtained || 0, ca_cma.percentage || 0, 
            ca_cma.mode, ca_cma.years,
            // Extra
            gpaFormat
        ];

        const [result] = await db.execute(sql, values);

        res.status(201).json({
            success: true,
            message: "Qualification details saved successfully!",
            id: result.insertId
        });

    } catch (error) {
        console.error("Database Error:", error);
        res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: error.message
        });
    }
};