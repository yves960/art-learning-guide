// api/index.js
const express = require('express');
const router = express.Router();

const stylesRoutes = require('./styles');
const learnRoutes = require('./learn');
const materialsRoutes = require('./materials');
const practiceRoutes = require('./practice');

router.use('/styles', stylesRoutes);
router.use('/learn', learnRoutes);
router.use('/materials', materialsRoutes);
router.use('/practice', practiceRoutes);

module.exports = router;
