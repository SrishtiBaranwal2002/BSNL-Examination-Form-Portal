import db from "../../db.js";


const savePersonalInfo = async (req, res) => {
    const { personalDetails, languages, addressData } = req.body;

    try {
        // 1. Insert Personal Details
        const personalSql = `
            INSERT INTO personal_info 
            (religion, father_name, mother_name, gender, marital_status, adhar_card, mark1, mark2) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
        
        const [result] = await db.execute(personalSql, [
            personalDetails.religion,
            personalDetails.fatherName,
            personalDetails.motherName,
            personalDetails.gender,
            personalDetails.maritalStatus,
            personalDetails.adharCard,
            personalDetails.mark1,
            personalDetails.mark2
        ]);

        const candidateId = result.insertId;

        // 2. Insert Addresses
        const addressSql = `
            INSERT INTO addresses (candidate_id, type, address, state, district, pincode) 
            VALUES (?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?)`;
        
        await db.execute(addressSql, [
            candidateId, 'PERMANENT', addressData.permanent.address, addressData.permanent.state, addressData.permanent.district, addressData.permanent.pincode,
            candidateId, 'CORRESPONDENCE', addressData.correspondence.address, addressData.correspondence.state, addressData.correspondence.district, addressData.correspondence.pincode
        ]);

        // 3. Insert Languages (Sirf wo jinke name bhare hain)
        const validLangs = languages.filter(l => l.name);
        for (let lang of validLangs) {
            await db.execute(
                `INSERT INTO candidate_languages (candidate_id, lang_name, can_read, can_write, can_speak) VALUES (?, ?, ?, ?, ?)`,
                [candidateId, lang.name, lang.read ? 1 : 0, lang.write ? 1 : 0, lang.speak ? 1 : 0]
            );
        }

        res.status(200).json({ success: true, message: "Data saved!" });

    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: "Database error" });
    }
};