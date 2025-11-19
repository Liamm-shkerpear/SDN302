const express = require('express');
const articleController = require('../controllers/articlesController');
const articleRouter = express.Router();

const auth = require('../authentication/auth');

articleRouter.use(express.json());
articleRouter.use(express.urlencoded({ extended: true }));

console.log(typeof auth.isAuthenticated);
console.log(typeof (async(req,res)=>{}));

articleRouter.route('/')
  .get(auth.isAuthenticated_Session, articleController.findAll)
  .post(auth.isAuthenticated_Session, articleController.create)
  .put((req, res) => {
    res.status(403).json('PUT operation not supported on /articles');
  })
  .delete(auth.isAuthenticated_Session, articleController.delete);

articleRouter.route('/:id')
  .get(auth.isAuthenticated_Session, articleController.findById)
  .post(auth.isAuthenticated_Session, (req, res) => {
    res.status(403).end('POST operation not supported on /articles/' + req.params.id);
  })
  .put(auth.isAuthenticated_Session, articleController.update)
  .delete(auth.isAuthenticated_Session, articleController.delete);

module.exports = articleRouter;