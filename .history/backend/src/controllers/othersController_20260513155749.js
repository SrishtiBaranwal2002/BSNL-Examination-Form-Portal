import db from "../config/db.js"; // Aapka database connection path

export const saveQualification = async (req, res) => {
    try {
        const { tenth, twelfth, ca_cma, gpaFormat } = req.body;

        // SQL Query: Saare 28 fields (9 per row + gpaFormat) match hone chahiye
        const sql = `INSERT INTO qualification_details (
            tenth_subject, tenth_school, tenth_board, tenth_year, tenth_total, tenth_obtained, tenth_percentage, tenth_mode, tenth_years,
            twelfth_subject, twelfth_school, twelfth_board, twelfth_year, twelfth_total, twelfth_obtained, twelfth_percentage, twelfth_mode, twelfth_years,
            ca_subject, ca_school, ca_board, ca_year, ca_total, ca_obtained, ca_percentage, ca_mode, ca_years,
            gpa_format
        ) VALUES (?,?,?,?,?,?,?,?,?, ?,?,?,?,?,?,?,?,?, ?,?,?,?,?,?,?,?,?, ?)`;

        const values = [
            // 10th Data
            tenth.subject, tenth.school, tenth.board, tenth.year || null, 
            tenth.totalMarks || 0, tenth.obtained || 0, tenth.percentage || 0, tenth.mode, tenth.years,
            // 12th Data
            twelfth.subject, twelfth.school, twelfth.board, twelfth.year || null, 
            twelfth.totalMarks || 0, twelfth.obtained || 0, twelfth.percentage || 0, twelfth.mode, twelfth.years,
            // CA/CMA Data
            ca_cma.subject, ca_cma.school, ca_cma.board, ca_cma.year || null, 
            ca_cma.totalMarks || 0, ca_cma.obtained || 0, ca_cma.percentage || 0, ca_cma.mode, ca_cma.years,
            // GPA Format
            gpaFormat
        ];

        const [result] = await db.execute(sql, values);

        res.status(201).json({
            success: true,
            message: "Qualification data saved successfully!",
            insertId: result.insertId
        });

    } catch (error) {
        console.error("Controller Error:", error);
        res.status(500).json({
            success: false,
            message: "Server Error: " + error.message
        });
    }
};