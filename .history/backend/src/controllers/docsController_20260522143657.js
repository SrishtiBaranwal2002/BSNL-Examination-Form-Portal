import db from "../../db.js"; 

// प्रॉमिस हैंडलर के लिए एक छोटा हेल्पर फंक्शन (ताकि कोड साफ सुथरा रहे)
const getDbInstance = () => {
    return db.promise ? db.promise() : db;
};

// 📤 1. DOCUMENTS SAVE YA UPDATE KARNE KE LIYE (POST)
export const docs = async (req, res) => {
    try {
        const { registrationno, examCity } = req.body; 
        const files = req.files || {};
        const database = getDbInstance();

        // Validation: Check registration number
        if (!registrationno) {
            return res.status(400).json({
                success: false,
                message: "Registration number (registrationno) is required."
            });
        }

        const cleanRegNo = registrationno.trim();

        // 🔍 सबसे पहले चेक करें कि क्या इस कैंडिडेट का रिकॉर्ड पहले से मौजूद है
        const checkSql = `SELECT * FROM docs WHERE registrationno = ? LIMIT 1`;
        const [existingRows] = await database.execute(checkSql, [cleanRegNo]);
        const isExisting = existingRows && existingRows.length > 0;
        const existingData = isExisting ? existingRows[0] : null;

        // 🛑 अगर नया कैंडिडेट है और जरूरी फाइलें गायब हैं, तो एरर दें
        if (!isExisting) {
            if (!files.photo || !files.sign || !files.tenth || !files.ca_cma) {
                return res.status(400).json({
                    success: false,
                    message: "Missing mandatory files. Photo, Sign, 10th, and CA/CMA certificates are required for fresh upload."
                });
            }
        }

        // 📂 फाइल्स का पाथ सेटअप: अगर नई फाइल आई है तो नया पाथ, नहीं तो पुराना सेव्ड पाथ इस्तेमाल करें
        const photoUrl  = files.photo  ? "/uploads/" + files.photo[0].filename  : (existingData ? existingData.photo : null);
        const signUrl   = files.sign   ? "/uploads/" + files.sign[0].filename   : (existingData ? existingData.sign : null);
        const tenthUrl  = files.tenth  ? "/uploads/" + files.tenth[0].filename  : (existingData ? existingData.tenth : null);
        const caCmaUrl  = files.ca_cma ? "/uploads/" + files.ca_cma[0].filename : (existingData ? existingData.ca_cma : null);
        
        // id_proof optional है
        const idProofUrl = files.id_proof ? "/uploads/" + files.id_proof[0].filename : (existingData ? existingData.id_proof : null);

        // फाइनल एग्जाम सिटी (अगर ब्लैंक भेजी है तो पुरानी वाली रखें)
        const finalExamCity = examCity ? examCity.trim() : (existingData ? existingData.examCity : "");

        if (isExisting) {
            // 🔄 2. अगर कैंडिडेट पहले से है, तो UPDATE करें
            const updateSql = `
                UPDATE docs 
                SET examCity = ?, photo = ?, sign = ?, tenth = ?, ca_cma = ?, id_proof = ? 
                WHERE registrationno = ?`;
            
            await database.execute(updateSql, [
                finalExamCity, 
                photoUrl, 
                signUrl, 
                tenthUrl, 
                caCmaUrl, 
                idProofUrl, 
                cleanRegNo
            ]);

            return res.status(200).json({
                success: true,
                message: "Documents and Exam City updated successfully!"
            });

        } else {
            // 📥 3. अगर नया कैंडिडेट है, तो INSERT करें
            const insertSql = `
                INSERT INTO docs (
                    registrationno, examCity, photo, sign, tenth, ca_cma, id_proof
                ) VALUES (?, ?, ?, ?, ?, ?, ?)`;

            const [result] = await database.execute(insertSql, [
                cleanRegNo,
                finalExamCity,
                photoUrl,   
                signUrl,    
                tenthUrl,   
                caCmaUrl,   
                idProofUrl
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
        // फ्रंटएंड और राउटर के अनुसार params से रजिस्ट्रेशन नंबर निकाला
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

        // Success Response - फ्रंटएंड को डेटा ऑब्जेक्ट मिल जाएगा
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