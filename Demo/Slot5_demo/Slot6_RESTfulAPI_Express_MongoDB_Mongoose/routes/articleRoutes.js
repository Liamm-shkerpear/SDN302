const express = require('express');
const {
    getArticles,
    createArticle,
    updateArticle,
    deleteArticle
} = require('../controllers/articleController');

const router = express.Router();

router.route('/articles')
    .get(getArticles)
    .post(createArticle);

router.route('/articles/:id')
    .put(updateArticle)
    .delete(deleteArticle);

module.exports = router;
