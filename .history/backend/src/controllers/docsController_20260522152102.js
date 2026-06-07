import db from "../../db.js"; 
import path from "path";

// प्रॉमिस हैंडलर के लिए हेल्पर फंक्शन
const getDbInstance = () => {
    return db.promise ? db.promise() : db;
};

// 📤 1. DOCUMENTS SAVE YA UPDATE KARNE KE LIYE (POST)
export const docs = async (req, res) => {
    try {
        const { registrationno, examCity } = req.body; 
        const files = req.files || {};
        const database = getDbInstance();

        if (!registrationno) {
            return res.status(400).json({
                success: false,
                message: "Registration number (registrationno) is required."
            });
        }

        const cleanRegNo = registrationno.trim();

        // 🔍 चेक करें कि कैंडिडेट पहले से मौजूद है या नहीं
        const checkSql = `SELECT * FROM docs WHERE registrationno = ? LIMIT 1`;
        const [existingRows] = await database.execute(checkSql, [cleanRegNo]);
        const isExisting = existingRows && existingRows.length > 0;
        const existingData = isExisting ? existingRows[0] : null;

        // 🛑 नए कैंडिडेट के लिए वैलिडेशन
        if (!isExisting) {
            if (!files.photo || !files.sign || !files.tenth || !files.ca_cma) {
                return res.status(400).json({
                    success: false,
                    message: "Missing mandatory files. Photo, Sign, 10th, and CA/CMA certificates are required for fresh upload."
                });
            }
        }

        // 📂 100% सही एब्सोल्यूट पाथ मैकेनिज्म (सिंटैक्स एरर पूरी तरह फिक्स)
        const photoUrl  = files.photo  ? path.resolve(files.photo[0].path)  : (existingData ? existingData.photo : null);
        const signUrl   = files.sign   ? path.resolve(files.sign[0].path)   : (existingData ? existingData.sign : null);
        const tenthUrl  = files.tenth  ? path.resolve(files.tenth[0].path)  : (existingData ? existingData.tenth : null);
        const caCmaUrl  = files.ca_cma ? path.resolve(files.ca_cma[0].path) : (existingData ? existingData.ca_cma : null);
        const idProofUrl = files.id_proof ? path.resolve(files.id_proof[0].path) : (existingData ? existingData.id_proof : null);

        const finalExamCity = examCity ? examCity.trim() : (existingData ? existingData.examCity : "");

        if (isExisting) {
            // 🔄 UPDATE Query
            const updateSql = `
                UPDATE docs 
                SET examCity = ?, photo = ?, sign = ?, tenth = ?, ca_cma = ?, id_proof = ? 
                WHERE registrationno = ?`;
            
            await database.execute(updateSql, [
                finalExamCity, photoUrl, signUrl, tenthUrl, caCmaUrl, idProofUrl, cleanRegNo
            ]);

            return res.status(200).json({
                success: true,
                message: "Documents and Exam City updated successfully!"
            });

        } else {
            // 📥 INSERT Query
            const insertSql = `
                INSERT INTO docs (
                    registrationno, examCity, photo, sign, tenth, ca_cma, id_proof
                ) VALUES (?, ?, ?, ?, ?, ?, ?)`;

            const [result] = await database.execute(insertSql, [
                cleanRegNo, finalExamCity, photoUrl, signUrl, tenthUrl, caCmaUrl, idProofUrl
            ]);

            return res.status(201).json({
                success: true,
                message: "Documents and details saved successfully!",
                insertedId: result.insertId
            });
        }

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
        const { registrationno } = req.params; 
        const database = getDbInstance();

        if (!registrationno) {
            return res.status(400).json({
                success: false,
                message: "Registration number is required to fetch data."
            });
        }

        const sql = `SELECT * FROM docs WHERE registrationno = ? LIMIT 1`;
        const [rows] = await database.execute(sql, [registrationno.trim()]);

        if (!rows || rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No documents found for this registration number."
            });
        }

        // 🌟 क्लोन बनाएं ताकि ओरिजिनल डेटाबेस रो सुरक्षित रहे
        const sendableData = { ...rows[0] };

        // 🛠️ मैजिक कनवर्टर: DB के C:\...\file.pdf को वेब यूआरएल (/uploads/file.pdf) में बदलना 
        // ताकि ब्राउज़र की सुरक्षा के कारण रिएक्ट में "VIEW" बटन न टूटे
        if (sendableData.photo) sendableData.photo = "uploads/" + path.basename(sendableData.photo);
        if (sendableData.sign) sendableData.sign = "uploads/" + path.basename(sendableData.sign);
        if (sendableData.tenth) sendableData.tenth = "uploads/" + path.basename(sendableData.tenth);
        if (sendableData.ca_cma) sendableData.ca_cma = "uploads/" + path.basename(sendableData.ca_cma);
        if (sendableData.id_proof) sendableData.id_proof = "uploads/" + path.basename(sendableData.id_proof);

        return res.status(200).json({
            success: true,
            data: sendableData
        });

    } catch (error) {
        console.error("🔥 SERVER ERROR ON FETCH:", error);
        return res.status(500).json({
            success: false,
            message: "Server Error: " + error.message
        });
    }
};