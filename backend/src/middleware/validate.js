const validate = {
  product: (req, res, next) => {
    const { name, priceUSD } = req.body;
    
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Valid product name is required'
      });
    }
    
    if (!priceUSD || typeof priceUSD !== 'number' || priceUSD < 0) {
      return res.status(400).json({
        success: false,
        error: 'Valid price in USD is required'
      });
    }
    
    next();
  },
  
  convert: (req, res, next) => {
    const { amount, from, to } = req.body;
    
    if (!amount || typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Valid amount is required'
      });
    }
    
    if (!from || typeof from !== 'string' || from.trim().length !== 3) {
      return res.status(400).json({
        success: false,
        error: 'Valid from currency code (3 letters) is required'
      });
    }
    
    if (!to || typeof to !== 'string' || to.trim().length !== 3) {
      return res.status(400).json({
        success: false,
        error: 'Valid to currency code (3 letters) is required'
      });
    }
    
    next();
  }
};

module.exports = validate;
