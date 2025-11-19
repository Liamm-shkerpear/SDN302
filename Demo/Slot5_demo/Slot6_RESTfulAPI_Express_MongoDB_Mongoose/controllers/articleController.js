const Article = require('../models/Article');

// Lấy danh sách bài viết
exports.getArticles = async (req, res) => {
    const articles = await Article.find();
    res.json(articles);
};

// Thêm bài viết mới
exports.createArticle = async (req, res) => {
    const article = new Article(req.body);
    await article.save();
    res.status(201).json(article);
};

// Cập nhật bài viết
exports.updateArticle = async (req, res) => {
    const updatedArticle = await Article.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true } // sau khi update sẽ trả về 1 document mới 
    );
    res.json(updatedArticle);
};

// Xóa bài viết
exports.deleteArticle = async (req, res) => {
    await Article.findByIdAndDelete(req.params.id);
    res.status(204).send();
};
