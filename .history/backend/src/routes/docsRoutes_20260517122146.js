import express from 'express';
const router =express.Router();

import docRoutes from './src/routes/docsRoutes.js';



app.use('/api/v1', docRoutes); // यह मिलकर बनाएगा: /api/v1/docs