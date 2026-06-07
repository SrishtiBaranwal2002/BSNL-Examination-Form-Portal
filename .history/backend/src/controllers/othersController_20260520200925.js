import db from "../../db.js"; 

// 🎯 1. डेटा स्टोर करने के लिए (POST)
export const otherinfo = async (req, res) => {
    try {
        const data = req.body; 

        // SQL Query में registration_no कॉलम भी जोड़ दिया है
        const sql = `INSERT INTO other_Details (
            registration_no,
            category,
            sub_category, 
            ncl_status, 
            is_pwd, 
            pwd_type, 
            pwd_certificate_no, 
            pwd_issue_date, 
            pwd_certificate_authority, 
            pwd_percentage, 
            require_scribe, 
            criminal_conviction
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        // values एरे में category और registration_no को सही किया गया
        const values = [
            data.registrationno || null, // <--- फ्रंटएंड से आ रहा रजिस्ट्रेशन नंबर
            data.category || null,       // <--- आपकी केटेगरी की समस्या यहाँ हल हो गई
            data.subcatogry === undefined ? null : data.subcatogry,
            data.cd_ncl === undefined ? null : data.cd_ncl,
            data.physical_disability || 'No',
            data.pwd_type || null,
            data.pwd_certificateno || null,
            data.dateofissuepwdcertificate || null,
            data.pwdcertificateauthority || null,
            data.percentageofdisability === undefined ? null : data.percentageofdisability,
            data.scribe || null,
            data.criminalconviction || 'No'
        ];

        const [result] = await db.execute(sql, values);

        res.status(201).json({
            success: true,
            message: "Data saved successfully!",
        });

    } catch (error) {
        console.error("SQL ERROR:", error.message);
        res.status(500).json({
            success: false,
            message: "Database Error: " + error.message
        });
    }
};

// 🎯 2. रजिस्ट्रेशन नंबर से डेटा वापस दिखाने के लिए (GET)
export const getOtherInfo = async (req, res) => {
    try {
        // यूआरएल से रजिस्ट्रेशन नंबर निकालेंगे (e.g., /otherdetails/BSNL2026457625)
        const { regNo } = req.params; 

        if (!regNo) {
            return res.status(400).json({ success: false, message: "Registration number is required" });
        }

        const sql = `SELECT * FROM other_Details WHERE registration_no = ?`;
        const [rows] = await db.execute(sql, [regNo]);

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No details found for this registration number."
            });
        }

        res.status(200).json({
            success: true,
            data: rows[0] // फ्रंटएंड को कैंडिडेट का सेव्ड डेटा भेज रहे हैं
        });

    } catch (error) {
        console.error("FETCH ERROR:", error.message);
        res.status(500).json({
            success: false,
            message: "Database Error: " + error.message
        });
    }
};