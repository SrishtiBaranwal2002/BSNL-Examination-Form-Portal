import db from "../../db.js"; 

export const docs = async (req, res) => {
    try {
        const data = req.body; 

        // SQL Query plain text honi chahiye, placeholders (?) ke saath
        const sql = `INSERT INTO docs (
       
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        // Sara logic yahan 'values' array mein rahega
        const values = [
            data.category === null,
           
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

        // Query execute karein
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