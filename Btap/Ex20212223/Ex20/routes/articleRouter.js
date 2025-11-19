const express = require('express');
const articleController = require('../controllers/articlesController');
const articleRouter = express.Router();

const auth = require('../authentication/auth');

articleRouter.use(express.json());
articleRouter.use(express.urlencoded({ extended: true }));

console.log(typeof auth.isAuthenticated);
console.log(typeof (async(req,res)=>{}));

articleRouter.route('/')
  .get(auth.isAuthenticated, articleController.findAll)
  .post(auth.isAuthenticated, articleController.create)
  .put((req, res) => {
    res.status(403).json('PUT operation not supported on /articles');
  })
  .delete(auth.isAuthenticated, articleController.delete);

articleRouter.route('/:id')
  .get(auth.isAuthenticated, articleController.findById)
  .post(auth.isAuthenticated, (req, res) => {
    res.status(403).end('POST operation not supported on /articles/' + req.params.id);
  })
  .put(auth.isAuthenticated, articleController.update)
  .delete(auth.isAuthenticated, articleController.delete);

module.exports = articleRouter;