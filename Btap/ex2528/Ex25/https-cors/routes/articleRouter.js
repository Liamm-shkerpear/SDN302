const express = require('express');
const articleController = require('../controllers/articlesController');
const articleRouter = express.Router();
const passport = require('../config/jwtConfig'); // Assuming this is correct path to your jwtConfig
const cors = require('./cors');

articleRouter.use(express.json());
articleRouter.use(express.urlencoded({ extended: true }));

articleRouter.route('/')
    .get(cors.corsWithOptions, articleController.findAll)
articleRouter.route('/')
    .post(articleController.create)
    .put((req, res) => {
        res.status(403).json("PUT operation not supported on /articles");
    })
    .delete(articleController.delete); // This might be intended for a different handler if it's for multiple deletes or requires authentication specific to mass deletion.

articleRouter.route('/:id')
    .get(articleController.findById)
    .post(passport.verifyUser, (req, res) => { // Verify user for POST to specific ID, then return 403.
        res.status(403).end('POST operation not supported on /articles/' + req.params.id);
    })
    .put(articleController.update)
    .delete(articleController.delete);

module.exports = articleRouter;