const express = require('express');
const router = express.Router();
const Blog = require('../models/Blog');

// GET: Lấy danh sách blog
router.get('/', async (req, res) => {
    const blogs = await Blog.find();
    res.json(blogs);
});

// POST: Thêm blog mới
router.post('/', async (req, res) => {
    const newBlog = new Blog(req.body);
    await newBlog.save();
    res.status(201).json(newBlog);
});

// PUT: Cập nhật blog
router.put('/:id', async (req, res) => {
    const updatedBlog = await Blog.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedBlog);
});

// DELETE: Xóa blog
router.delete('/:id', async (req, res) => {
    await Blog.findByIdAndDelete(req.params.id);
    res.status(204).send();
});

module.exports = router;
