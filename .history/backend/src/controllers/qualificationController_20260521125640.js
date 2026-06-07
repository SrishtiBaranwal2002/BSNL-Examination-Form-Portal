import db from "../../db.js"; 

export const saveQualification = async (req, res) => {
    try {
        const { registrationno, tenth, twelfth, ca_cma, gpaFormat } = req.body;

        if (!registrationno || registrationno === "Loading...") {
            return res.status(400).json({ success: false, message: "Valid Registration number is missing" });
        }

        // Destructure safely with defaults if frontend values are missing
        const t = tenth || {};
        const tw = twelfth || {};
        const ca = ca_cma || {};

        // Safe type converters for numeric/decimal DB constraints
        const numOrNull = (val) => (val === "" || val === undefined || val === null) ? null : parseInt(val, 10);
        const floatOrNull = (val) => (val === "" || val === undefined || val === null) ? null : parseFloat(val);

        // ✅ बिल्कुल सही और फिक्स्ड SQL (सारे 32 अलग-अलग कॉलम्स के लिए)
        const sql = `
            INSERT INTO qualifications (
                registrationno, gpa_format, 
                tenth_subject, tenth_school, tenth_board, tenth_year, tenth_total, tenth_obtained, tenth_percentage, tenth_mode, tenth_years, 
                twelfth_subject, twelfth_school, twelfth_board, twelfth_year, twelfth_total, twelfth_obtained, twelfth_percentage, twelfth_mode, twelfth_years, 
                ca_subject, ca_school, ca_board, ca_year, ca_total, ca_obtained, ca_percentage, ca_mode, ca_years
            ) VALUES (
                ?, ?, 
                ?, ?, ?, ?, ?, ?, ?, ?, ?, 
                ?, ?, ?, ?, ?, ?, ?, ?, ?, 
                ?, ?, ?, ?, ?, ?, ?, ?, ?
            ) 
            ON DUPLICATE KEY UPDATE 
                gpa_format = VALUES(gpa_format),
                tenth_subject = VALUES(tenth_subject), tenth_school = VALUES(tenth_school), tenth_board = VALUES(tenth_board), tenth_year = VALUES(tenth_year), tenth_total = VALUES(tenth_total), tenth_obtained = VALUES(tenth_obtained), tenth_percentage = VALUES(tenth_percentage), tenth_mode = VALUES(tenth_mode), tenth_years = VALUES(tenth_years),
                twelfth_subject = VALUES(twelfth_subject), twelfth_school = VALUES(twelfth_school), twelfth_board = VALUES(twelfth_board), twelfth_year = VALUES(twelfth_year), twelfth_total = VALUES(twelfth_total), twelfth_obtained = VALUES(twelfth_obtained), twelfth_percentage = VALUES(twelfth_percentage), twelfth_mode = VALUES(twelfth_mode), twelfth_years = VALUES(twelfth_years),
                ca_subject = VALUES(ca_subject), ca_school = VALUES(ca_school), ca_board = VALUES(ca_board), ca_year = VALUES(ca_year), ca_total = VALUES(ca_total), ca_obtained = VALUES(ca_obtained), ca_percentage = VALUES(ca_percentage), ca_mode = VALUES(ca_mode), ca_years = VALUES(ca_years)
        `;

        // ✅ वैल्यूज एरे में केवल 32 आइटम्स (एक ही बार डेटा पास करना है)
        const values = [
            registrationno, gpaFormat || null,
            t.subject || null, t.school || null, t.board || null, numOrNull(t.year), numOrNull(t.totalMarks), numOrNull(t.obtained), floatOrNull(t.percentage), t.mode || "Regular", numOrNull(t.years),
            tw.subject || null, tw.school || null, tw.board || null, numOrNull(tw.year), numOrNull(tw.totalMarks), numOrNull(tw.obtained), floatOrNull(tw.percentage), tw.mode || "Regular", numOrNull(tw.years),
            ca.subject || null, ca.school || null, ca.board || null, numOrNull(ca.year), numOrNull(ca.totalMarks), numOrNull(ca.obtained), floatOrNull(ca.percentage), ca.mode || "Regular", numOrNull(ca.years)
        ];

        await db.execute(sql, values);

        return res.status(200).json({
            success: true,
            message: "Qualification details saved successfully!"
        });

    } catch (error) {
        console.error("SQL Error in saveQualification:", error);
        return res.status(500).json({ success: false, message: "Database Error: " + error.message });
    }
};

export const getQualification = async (req, res) => {
    try {
        const { registrationno } = req.params; 

        const sql = "SELECT * FROM qualifications WHERE registrationno = ?";
        const [rows] = await db.execute(sql, [registrationno]);

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No qualification details found."
            });
        }

        return res.status(200).json({
            success: true,
            data: rows[0]
        });

    } catch (error) {
        console.error("Fetch SQL Error:", error);
        return res.status(500).json({ success: false, message: "Server Database Error" });
    }
};