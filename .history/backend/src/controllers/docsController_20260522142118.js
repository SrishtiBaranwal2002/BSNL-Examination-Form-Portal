import db from "../../db.js"; 
import DocsModel from '../models/DocsModel.js';

// 📤 1. DOCUMENTS SAVE KARNE KE LIYE (POST)
export const docs = async (req, res) => {
    try {
        // Frontend FormData se dono fields nikalein
        const { registrationno, examCity } = req.body; 
        const files = req.files;

        // Validation: Check registration number
        if (!registrationno) {
            return res.status(400).json({
                success: false,
                message: "Registration number (registrationno) is required."
            });
        }

        // Validation: Check mandatory files
        if (!files || !files.photo || !files.sign || !files.tenth || !files.ca_cma) {
            return res.status(400).json({
                success: false,
                message: "Missing mandatory files. Please upload them again."
            });
        }

        // Public URLs paths setup (Express static middleware ke liye)
        const photoUrl = "/uploads/" + files.photo[0].filename;
        const signUrl = "/uploads/" + files.sign[0].filename;
        const tenthUrl = "/uploads/" + files.tenth[0].filename;
        const caCmaUrl = "/uploads/" + files.ca_cma[0].filename;
        
        // Optional id_proof verification
        const idProofUrl = (files.id_proof && files.id_proof[0]) 
            ? "/uploads/" + files.id_proof[0].filename 
            : null;

        // SQL Query - registrationno column ke sath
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
        // Promise wrapper handle karne ke liye fallback mechanism
        try {
            [result] = await db.execute(sql, values);
        } catch (dbError) {
            const databasePromise = db.promise ? db.promise() : db;
            [result] = await databasePromise.execute(sql, values);
        }

        return res.status(201).json({
            success: true,
            message: "Documents and details saved successfully!",
            insertedId: result.insertId
        });

    } catch (error) {
        console.error("🔥 SERVER ERROR ON SAVE:", error); 
        return res.status(500).json({
            success: false,
            message: "Server Error: " + error.message
        });
    }
};

// 🔍 2. FRONTEND PAR DATA SHOW KARNE KE LIYE (GET)
export const getDocs = async (req, res) => {
    try {
        // Frontend se query parameter aayega: /api/v1/docs?registrationno=XYZ
        const { registrationno } = req.query; 

        if (!registrationno) {
            return res.status(400).json({
                success: false,
                message: "Registration number is required to fetch data."
            });
        }

        // Query to fetch the latest uploaded docs for the candidate
        const sql = `SELECT * FROM docs WHERE registrationno = ? ORDER BY id DESC LIMIT 1`;
        
        let rows;
        try {
            [rows] = await db.execute(sql, [registrationno.trim()]);
        } catch (dbError) {
            const databasePromise = db.promise ? db.promise() : db;
            [rows] = await databasePromise.execute(sql, [registrationno.trim()]);
        }

        if (!rows || rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No documents found for this registration number."
            });
        }

        // Success Response - Frontend ko direct object milega
        return res.status(200).json({
            success: true,
            data: rows[0]
        });

    } catch (error) {
        console.error("🔥 SERVER ERROR ON FETCH:", error);
        return res.status(500).json({
            success: false,
            message: "Server Error: " + error.message
        });
    }
};