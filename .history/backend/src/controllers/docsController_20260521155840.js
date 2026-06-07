import db from "../../db.js"; 

// 📤 1. Documents Save karne ke liye (POST)
export const docs = async (req, res) => {
    try {
        // Frontend se registrationno aur baki details nikalein
        const { registrationno, examCity } = req.body; 
        const files = req.files;

        if (!registrationno) {
            return res.status(400).json({ success: false, message: "Registration number is required." });
        }

        if (!files || !files.photo || !files.sign || !files.tenth || !files.ca_cma) {
            return res.status(400).json({ success: false, message: "Missing mandatory files." });
        }

        // Database me path save karne ke liye base setup
        const photoUrl = "/uploads/" + files.photo[0].filename;
        const signUrl = "/uploads/" + files.sign[0].filename;
        const tenthUrl = "/uploads/" + files.tenth[0].filename;
        const caCmaUrl = "/uploads/" + files.ca_cma[0].filename;
        
        const idProofUrl = (files.id_proof && files.id_proof[0]) 
            ? "/uploads/" + files.id_proof[0].filename 
            : null;

        // SQL Query me registrationno column add kiya gaya hai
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
        console.error("🔥 SERVER ERROR ON SAVE:", error); 
        return res.status(500).json({ success: false, message: "Server Error: " + error.message });
    }
};

// 🔍 2. Frontend par Data Show karne ke liye (GET)
export const getDocs = async (req, res) => {
    try {
        // Frontend URL se query parameter read karega: /api/v1/docs?registrationno=XYZ
        const { registrationno } = req.query; 

        if (!registrationno) {
            return res.status(400).json({ success: false, message: "Registration number is required." });
        }

        const sql = `SELECT * FROM docs WHERE registrationno = ? ORDER BY id DESC LIMIT 1`;
        
        let rows;
        const databasePromise = db.promise ? db.promise() : db;
        [rows] = await databasePromise.execute(sql, [registrationno.trim()]);

        if (!rows || rows.length === 0) {
            return res.status(404).json({ success: false, message: "No data found for this registration number." });
        }

        // Sahi tarike se data frontend ko object format me return karein
        return res.status(200).json({
            success: true,
            data: rows[0]
        });

    } catch (error) {
        console.error("🔥 SERVER ERROR ON FETCH:", error);
        return res.status(500).json({ success: false, message: "Server Error: " + error.message });
    }
};