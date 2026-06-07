const Candidate = require('../models/Candidate'); // Aapka Model

exports.savePersonalInfo = async (req, res) => {
    try {
        const { personalDetails, languages, addressData } = req.body;

        // Aap yahan check kar sakte hain ki user pehle se exist karta hai ya nahi
        // Agar naya user hai toh 'create', purana hai toh 'findOneAndUpdate'
        const newRecord = await Candidate.create({
            religion: personalDetails.religion,
            fatherName: personalDetails.fatherName,
            motherName: personalDetails.motherName,
            gender: personalDetails.gender,
            maritalStatus: personalDetails.maritalStatus,
            adharCard: personalDetails.adharCard,
            marks: {
                mark1: personalDetails.mark1,
                mark2: personalDetails.mark2
            },
            languagesKnown: languages, // Array of objects
            address: {
                permanent: addressData.permanent,
                correspondence: addressData.correspondence
            }
        });

        res.status(201).json({
            success: true,
            message: "Data saved successfully!",
            data: newRecord
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Database Error: " + error.message
        });
    }
};