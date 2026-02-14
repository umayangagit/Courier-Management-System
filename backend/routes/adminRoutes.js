// routes/staffRoutes.js
const express = require('express');
const { body } = require('express-validator');
const { registerAdmin} = require('../controllers/adminController');

const router = express.Router();

router.post(
  '/registeradmin',
  [
    body('username').notEmpty(),
    body('password').isLength({ min: 6 })
  ],
  registerAdmin
);



module.exports = router;