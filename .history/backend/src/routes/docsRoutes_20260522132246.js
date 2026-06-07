// ❌ पुराना (सिर्फ फोटो और साइन के लिए):
// router.post('/api/v1/docs', upload.fields([{ name: 'photo' }, { name: 'sign' }]), ...)

//  नया और सही (सारी पीडीएफ फील्ड्स के साथ):
router.post('/api/v1/docs', upload.fields([
  { name: 'photo', maxCount: 1 },
  { name: 'sign', maxCount: 1 },
  { name: 'tenth', maxCount: 1 },    // 👈 10th PDF के लिए
  { name: 'ca_cma', maxCount: 1 },   // 👈 CA/CMA PDF के लिए
  { name: 'id_proof', maxCount: 1 }  // 👈 ID Proof PDF के लिए
]), async (req, res) => {
  try {
    const { registrationno, examCity } = req.body;

    // फाइल्स के पाथ निकालें
    const photo = req.files['photo'] ? `uploads/${req.files['photo'][0].filename}` : undefined;
    const sign = req.files['sign'] ? `uploads/${req.files['sign'][0].filename}` : undefined;
    const tenth = req.files['tenth'] ? `uploads/${req.files['tenth'][0].filename}` : undefined;
    const ca_cma = req.files['ca_cma'] ? `uploads/${req.files['ca_cma'][0].filename}` : undefined;
    const id_proof = req.files['id_proof'] ? `uploads/${req.files['id_proof'][0].filename}` : undefined;

    // डेटाबेस में सेव करने का लॉजिक (Example using Mongoose)
    const updatedData = await DocsModel.findOneAndUpdate(
      { registrationno },
      { 
        examCity, 
        ...(photo && { photo }), 
        ...(sign && { sign }), 
        ...(tenth && { tenth }), 
        ...(ca_cma && { ca_cma }), 
        ...(id_proof && { id_proof }) 
      },
      { upsert: true, new: true }
    );

    res.status(200).json({ success: true, data: updatedData });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});