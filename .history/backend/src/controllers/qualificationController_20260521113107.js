import db from "../../db.js"; 

export const saveQualification = async (req, res) => {
    try {
        // 1. फ्रंटएंड पेलोड से वेरिएबल्स को डिस्ट्रक्चर करें
        const { 
            registrationno, GPA_Formate, 
            tenth_subject, tenth_school, tenth_board, tenth_year, tenth_total, tenth_obtained, tenth_percentage, tenth_mode, tenth_years,
            twelfth_subject, twelfth_school, twelfth_board, twelfth_year, twelfth_total, twelfth_obtained, twelfth_percentage, twelfth_mode, twelfth_years,
            ca_subject, ca_school, ca_board, ca_year, ca_total, ca_obtained, ca_percentage, ca_mode, ca_years
        } = req.body;

        // वैलिडेशन चेक
        if (!registrationno || registrationno === "Loading...") {
            return res.status(400).json({ success: false, message: "Valid Registration number is missing" });
        }

        // 2. स्कीमा के अनुसार बिल्कुल सटीक SQL क्वेरी (स्पेस वाले 'GPA formate' को बैकट्रिक्स में रखा है)
        const sql = "INSERT INTO qualifications (" +
            "registrationno, `GPA formate`, " +
            "tenth_subject, tenth_school, tenth_board, tenth_year, tenth_total, tenth_obtained, tenth_percentage, tenth_mode, tenth_years, " +
            "twelfth_subject, twelfth_school, twelfth_board, twelfth_year, twelfth_total, twelfth_obtained, twelfth_percentage, twelfth_mode, twelfth_years, " +
            "ca_subject, ca_school, ca_board, ca_year, ca_total, ca_obtained, ca_percentage, ca_mode, ca_years" +
        ") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) " +
        "ON DUPLICATE KEY UPDATE " +
            "`GPA formate`=?, " +
            "tenth_subject=?, tenth_school=?, tenth_board=?, tenth_year=?, tenth_total=?, tenth_obtained=?, tenth_percentage=?, tenth_mode=?, tenth_years=?, " +
            "twelfth_subject=?, twelfth_school=?, twelfth_board=?, twelfth_year=?, twelfth_total=?, twelfth_obtained=?, twelfth_percentage=?, twelfth_mode=?, twelfth_years=?, " +
            "ca_subject=?, ca_school=?, ca_board=?, ca_year=?, ca_total=?, ca_obtained=?, ca_percentage=?, ca_mode=?, ca_years=?";

        // नंबर और डेसिमल वाले फील्ड्स को सेफली फॉर्मेट करना ताकि खाली स्ट्रिंग होने पर SQL क्रैश न हो
        const numOrNull = (val) => (val === "" || val === undefined || val === null) ? null : parseInt(val, 10);
        const floatOrNull = (val) => (val === "" || val === undefined || val === null) ? null : parseFloat(val);

        // 3. प्लेसहोल्डर्स के लिए वैल्यूज का ऐरे (कुल 30 INSERT के लिए + 29 UPDATE के लिए)
        const values = [
            // --- INSERT के लिए (30 values) ---
            registrationno, GPA_Formate || null,
            tenth_subject || null, tenth_school || null, tenth_board || null, numOrNull(tenth_year), numOrNull(tenth_total), numOrNull(tenth_obtained), floatOrNull(tenth_percentage), tenth_mode || null, numOrNull(tenth_years),
            twelfth_subject || null, twelfth_school || null, twelfth_board || null, numOrNull(twelfth_year), numOrNull(twelfth_total), numOrNull(twelfth_obtained), floatOrNull(twelfth_percentage), twelfth_mode || null, numOrNull(twelfth_years),
            ca_subject || null, ca_school || null, ca_board || null, numOrNull(ca_year), numOrNull(ca_total), numOrNull(ca_obtained), floatOrNull(ca_percentage), ca_mode || null, numOrNull(ca_years),

            // --- ON DUPLICATE KEY UPDATE के लिए (29 values - registrationno को छोड़कर) ---
            GPA_Formate || null,
            tenth_subject || null, tenth_school || null, tenth_board || null, numOrNull(tenth_year), numOrNull(tenth_total), numOrNull(tenth_obtained), floatOrNull(tenth_percentage), tenth_mode || null, numOrNull(tenth_years),
            twelfth_subject || null, twelfth_school || null, twelfth_board || null, numOrNull(twelfth_year), numOrNull(twelfth_total), numOrNull(twelfth_obtained), floatOrNull(twelfth_percentage), twelfth_mode || null, numOrNull(twelfth_years),
            ca_subject || null, ca_school || null, ca_board || null, numOrNull(ca_year), numOrNull(ca_total), numOrNull(ca_obtained), floatOrNull(ca_percentage), ca_mode || null, numOrNull(ca_years)
        ];

        const [result] = await db.execute(sql, values);

        return res.status(200).json({
            success: true,
            message: "Qualification details saved successfully!"
        });

    } catch (error) {
        console.error("SQL Error in saveQualification:", error);
        return res.status(500).json({ success: false, message: "Database Error: " + error.message });
    }
};

// 🎯 डेटा वापस फॉर्म में फ़ेच करने के लिए GET API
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