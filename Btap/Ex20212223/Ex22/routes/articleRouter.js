const express = require('express');
const articleController = require('../controllers/articlesController');
const articleRouter = express.Router();
const passport = require('passport');

articleRouter.use(express.json());
articleRouter.use(express.urlencoded({ extended: true }));

// Helper function to use passport.authenticate with async/await
articleRouter.route('/')
    .get(passport.authenticate('local'), articleController.findAll)
    .post(passport.authenticate('local'), articleController.create)
    .put((req, res) => {
        res.status(403).json("PUT operation not supported on /articles");
    })
    .delete(articleController.delete); // This looks like it might be an error. A delete on the base route usually implies deleting all, which typically requires a specific method.

articleRouter.route('/:id')
    .get(articleController.findById)
    .post(passport.authenticate('local'), (req, res) => {
        res.status(403).end('POST operation not supported on /articles/' + req.params.id);
    })
    .put(articleController.update)
    .delete(passport.authenticate('local'), articleController.delete); // Note: Calling articleController.delete here directly for a single item.

module.exports = articleRouter;