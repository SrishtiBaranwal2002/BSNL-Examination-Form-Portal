import db from "../../db.js"; 

// 🎯 1. डेटाबेस में डेटा सेव करने के लिए (POST)
export const otherinfo = async (req, res) => {
    try {
        const data = req.body; 

        // SQL Query: आपके स्कीमा के अनुसार कॉलम के नाम बिल्कुल सही किए गए हैं
        const sql = `INSERT INTO other_Details (
            registrationno,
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

        // values Array: फ्रंटएंड से आने वाले डेटा को यहाँ सही मैप किया गया है
        const values = [
            data.registrationno || null, 
            data.category || null, // 👈 'data.category === null' वाली गलती यहाँ फिक्स कर दी है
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

        // Query को रन करें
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

// 🎯 2. डेटाबेस से डेटा वापस निकाल कर दिखाने के लिए (GET)
export const getOtherInfo = async (req, res) => {
    try {
        // यूआरएल पैरामीटर से registrationno को निकाला जाएगा
        const { regNo } = req.params; 

        if (!regNo) {
            return res.status(400).json({ success: false, message: "Registration number is required" });
        }

        // आपके स्कीमा के अनुसार 'registrationno' कॉलम से मैच किया
        const sql = `SELECT * FROM other_Details WHERE registrationno = ?`;
        const [rows] = await db.execute(sql, [regNo]);

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No details found for this registration number."
            });
        }

        // फ्रंटएंड को डेटा वापस भेजें
        res.status(200).json({
            success: true,
            data: rows[0] 
        });

    } catch (error) {
        console.error("FETCH ERROR:", error.message);
        res.status(500).json({
            success: false,
            message: "Database Error: " + error.message
        });
    }
};