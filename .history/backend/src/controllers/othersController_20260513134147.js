import db from "../../db.js"; 

export const otherinfo = async (req, res) => {
    try {
        // Frontend se direct data aa raha hai, isliye destructuring ki zaroorat nahi
        const data = req.body; 

        // Database columns aur Frontend keys ka mismatch theek kiya gaya hai
        const sql = `INSERT INTO otherDetails (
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
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        const values = [
            data.category,
            data.subcatogry || null, // Frontend key 'subcatogry' matches controller
            data.cd_ncl || null,
            data.physical_disability,
            data.pwd_type || null,
            data.pwd_certificateno || null,
            data.dateofissuepwdcertificate || null,
            data.pwdcertificateauthority || null,
            data.percentageofdisability || null,
            data.scribe || null,
            data.criminalconviction
        ];

        console.log("Saving Data:", values);

        const [result] = await db.execute(sql, values);

        res.status(201).json({
            success: true,
            message: "Data saved successfully!",
            insertId: result.insertId
        });

    } catch (error) {
        console.error("SQL Error Details:", error);
        res.status(500).json({
            success: false,
            message: "Database Error: " + error.sqlMessage // Asli SQL error dikhane ke liye
        });
    }
};