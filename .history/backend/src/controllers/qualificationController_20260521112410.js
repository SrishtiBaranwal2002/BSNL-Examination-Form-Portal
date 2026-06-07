import db from "../../db.js"; // Aapka database connection

export const saveQualification = async (req, res) => {
    try {
        const { tenth, twelfth, ca_cma, gpaFormat } = req.body;

        // SQL Query: Saare columns ka naam aapke table ke mutabiq hona chahiye
        const sql = `INSERT INTO qualifications (

           registratinno,?, GPA_Formate, tenth_subject, tenth_school, tenth_board, tenth_year, tenth_total, tenth_obtained, tenth_percentage, tenth_mode, tenth_years,
            twelfth_subject, twelfth_school, twelfth_board, twelfth_year, twelfth_total, twelfth_obtained, twelfth_percentage, twelfth_mode, twelfth_years,
            ca_subject, ca_school, ca_board, ca_year, ca_total, ca_obtained, ca_percentage, ca_mode, ca_years,
            gpa_format
        ) VALUES (?,?,?,?,?,?,?,?,?,?, ?,?,?,?,?,?,?,?,?, ?,?,?,?,?,?,?,?,?, ?)`;

        const values = [
            // 10th Row
            tenth.subject, tenth.school, tenth.board, tenth.year, tenth.totalMarks, tenth.obtained, tenth.percentage, tenth.mode, tenth.years,
            // 12th Row
            twelfth.subject, twelfth.school, twelfth.board, twelfth.year, twelfth.totalMarks, twelfth.obtained, twelfth.percentage, twelfth.mode, twelfth.years,
            // CA Row
            ca_cma.subject, ca_cma.school, ca_cma.board, ca_cma.year, ca_cma.totalMarks, ca_cma.obtained, ca_cma.percentage, ca_cma.mode, ca_cma.years,
            // Extra info
            gpaFormat
        ];

        const [result] = await db.execute(sql, values);

        return res.status(201).json({
            success: true,
            message: "Qualification details saved successfully!",
            id: result.insertId
        });

    } catch (error) {
        console.error("Error in saveQualification:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: error.message
        });
    }
};