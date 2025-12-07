const express = require('express');
const router = express.Router();
const rateService = require('../services/rates');
const validate = require('../middleware/validate');

// POST convert currency
router.post('/', validate.convert, async (req, res, next) => {
  try {
    const { amount, from, to } = req.body;
    
    const result = await rateService.convert(amount, from, to);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

// GET all available currencies
router.get('/currencies', (req, res) => {
  const currencies = rateService.getAllCurrencies();
  res.json({
    success: true,
    data: currencies.sort()
  });
});

module.exports = router;
