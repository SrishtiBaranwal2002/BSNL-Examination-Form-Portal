import db from "../../db.js"; 

// 📤 1. DOCUMENTS SAVE KARNE KE LIYE (POST)
export const docs = async (req, res) => {
    try {
        // 🌟 FIX: Frontend se registrationno ko nikalein
        const { registrationno, examCity } = req.body; 
        const files = req.files;

        if (!registrationno) {
            return res.status(400).json({ success: false, message: "Registration number is required." });
        }

        if (!files || !files.photo || !files.sign || !files.tenth || !files.ca_cma) {
            return res.status(400).json({ success: false, message: "Missing mandatory files. Please upload them again." });
        }

        // Base path setup for files (Aap static server route ke hisab se badal sakte hain)
        const photoUrl = "/uploads/" + files.photo[0].filename;
        const signUrl = "/uploads/" + files.sign[0].filename;
        const tenthUrl = "/uploads/" + files.tenth[0].filename;
        const caCmaUrl = "/uploads/" + files.ca_cma[0].filename;
        
        const idProofUrl = (files.id_proof && files.id_proof[0]) 
            ? "/uploads/" + files.id_proof[0].filename 
            : null;

        // 🌟 FIX: SQL Query me registrationno add kiya
        const sql = `INSERT INTO docs (
            registrationno,
            examCity, 
            photo, 
            sign, 
            tenth, 
            ca_cma, 
            id_proof
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`;

        const values = [
            registrationno.trim(),
            examCity || "",
            photoUrl,   
            signUrl,    
            tenthUrl,   
            caCmaUrl,   
            idProofUrl
        ];

        let result;
        const databasePromise = db.promise ? db.promise() : db;
        [result] = await databasePromise.execute(sql, values);

        return res.status(201).json({
            success: true,
            message: "Documents saved successfully!",
            insertedId: result.insertId
        });

    } catch (error) {
        console.error("🔥 SERVER ERROR:", error); 
        return res.status(500).json({ success: false, message: "Server Error: " + error.message });
    }
};

// 🌟 2. FRONTEND PAR DATA SHOW KARNE KE LIYE (NEW GET CONTROLLER)
export const getDocs = async (req, res) => {
    try {
        // Frontend se URL me query aayegi: /api/v1/docs?registrationno=XYZ
        const { registrationno } = req.query; 

        if (!registrationno) {
            return res.status(400).json({ success: false, message: "Registration number is required to fetch data." });
        }

        const sql = `SELECT * FROM docs WHERE registrationno = ? ORDER BY id DESC LIMIT 1`;
        
        const databasePromise = db.promise ? db.promise() : db;
        const [rows] = await databasePromise.execute(sql, [registrationno.trim()]);

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: "No documents found for this registration number." });
        }

        return res.status(200).json({
            success: true,
            data: rows[0] // Frontend ko single row object milega
        });

    } catch (error) {
        console.error("🔥 FETCH ERROR:", error);
        return res.status(500).json({ success: false, message: "Server Error: " + error.message });
    }
};