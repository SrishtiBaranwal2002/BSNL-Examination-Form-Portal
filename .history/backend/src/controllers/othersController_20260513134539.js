import db from "../../db.js"; 

export const otherinfo = async (req, res) => {
    try {
        // Frontend direct formData bhej raha hai, isliye direct req.body use karein
        const data = req.body; 

        if (!data || Object.keys(data).length === 0) {
            return res.status(400).json({ success: false, message: "No data received" });
        }

        // Database Structure ke exact columns:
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

        // Values mapping (Frontend keys vs DB columns)
        const values = [
            data.category,
            data.subcatogry ,           // Frontend key is subcatogry
            data.cd_ncl ,               // Frontend key is cd_ncl
            data.physical_disability,  // Frontend key is physical_disability
            data.pwd_type ,
            data.pwd_certificateno ,
            data.dateofissuepwdcertificate,
            data.pwdcertificateauthority ,
            data.percentageofdisability ,
            data.scribe,
            data.criminalconviction || 'No'
        ];

        console.log("Attempting to save values:", values);

        // Execute query (Variable name should be 'values')
        const [result] = await db.execute(sql, values);

        res.status(201).json({
            success: true,
            message: "Data saved successfully!",
            insertId: result.insertId
        });

    } catch (error) {
        // Console check karein exact MySQL error dekhne ke liye
        console.error("SQL ERROR:", error.message);
        res.status(500).json({
            success: false,
            message: "Database Error: " + error.message
        });
    }
};