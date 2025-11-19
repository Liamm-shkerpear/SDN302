const validateArticle = async (req, res, next) => {
    try{
        const {title, date, text} = req.body;

        if(!title || !date || !text) {
            return res.staus(400).json({error : 'missing required fields'});
        }
        next();
    }
    catch (error){
        console.error(error);
        res.status(500).send('Error validating article')
    }
};

module.exports = validateArticle;