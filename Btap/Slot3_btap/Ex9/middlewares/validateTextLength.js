const validateTextLength = (req, res, next) => {
    const { text } = req.body;
  
    if (!text || text.length < 10) {
      return res.status(400).json({ error: 'Text is required and must be at least 10 characters long' });
    }
    next();
  };
  
  module.exports = validateTextLength;