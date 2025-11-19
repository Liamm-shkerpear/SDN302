const express = require('express');
const router = express.Router();
const axios = require('axios');
const https = require('https');

const api = 'http://localhost:3000/api';
const axiosInstance = axios.create({
  httpsAgent: new https.Agent({ rejectUnauthorized: false })
});

// Danh sách câu hỏi và tìm kiếm
router.get('/', async (req, res) => {
  try {
    let response;
    const keyword = req.query.keyword ? req.query.keyword.trim() : '';
    console.log('DEBUG: Keyword received in UI route:', keyword);
    
    if (keyword.length > 0) { // Check for non-empty string after trimming
      response = await axiosInstance.get(`${api}/questions/search`, {
        params: { keyword: keyword }
      });
    } else {
      response = await axiosInstance.get(`${api}/questions`);
    }
    
    res.render('questions/list', { 
      questions: response.data,
      keyword: keyword
    });
  } catch (error) {
    console.error('Error fetching questions:', error.message);
    res.status(500).render('error', {
      message: 'Không thể tải danh sách câu hỏi',
      error: error.message
    });
  }
});

// Form tạo câu hỏi
router.get('/create', (req, res) => {
  res.render('questions/create');
});

// Gửi form tạo
router.post('/', async (req, res) => {
  try {
    // keywords xử lý chuỗi thành mảng
    if (req.body.keywords) {
      req.body.keywords = req.body.keywords.split(',').map(k => k.trim());
    }

    // Chuyển đổi correctAnswerIndex sang số
    if (req.body.correctAnswerIndex) {
      req.body.correctAnswerIndex = parseInt(req.body.correctAnswerIndex, 10);
    }

    // Remove quizId from req.body if it's an empty string or undefined
    if (req.body.quizId === '' || req.body.quizId === undefined) {
      delete req.body.quizId;
    }

    console.log('Sending request to API:', req.body);
    const response = await axiosInstance.post(`${api}/questions`, req.body);
    console.log('API Response:', response.data);
    res.redirect('/questions');
  } catch (error) {
    console.error('Error creating question:', error.response?.data || error.message);
    res.status(500).render('error', { 
      message: 'Không thể tạo câu hỏi',
      error: error.response?.data?.error || error.message 
    });
  }
});

// Chi tiết
router.get('/:id', async (req, res) => {
  try {
    console.log('Fetching question with ID:', req.params.id);
    const question = await axiosInstance.get(`${api}/questions/${req.params.id}`);
    console.log('Question data:', question.data);
    
    if (!question.data) {
      return res.status(404).render('error', {
        message: 'Không tìm thấy câu hỏi',
        error: 'Câu hỏi bạn đang tìm kiếm không tồn tại'
      });
    }

    if (!question.data.quizId) {
      return res.render('questions/detail', { 
        question: question.data,
        quizTitle: 'Chưa có bài kiểm tra'
      });
    }

    try {
      let quizIdToFetch = question.data.quizId;
      // If quizId is an object (populated), use its _id
      if (typeof quizIdToFetch === 'object' && quizIdToFetch !== null && quizIdToFetch._id) {
        quizIdToFetch = quizIdToFetch._id;
      }
      console.log('Fetching quiz with ID:', quizIdToFetch);
      const quiz = await axiosInstance.get(`${api}/quizzes/${quizIdToFetch}`);
      console.log('Quiz data:', quiz.data);
      res.render('questions/detail', { 
        question: question.data, 
        quizTitle: quiz.data.title 
      });
    } catch (quizError) {
      console.error('Error fetching quiz:', quizError.response?.data || quizError.message);
      res.render('questions/detail', { 
        question: question.data,
        quizTitle: 'Không thể tải thông tin bài kiểm tra'
      });
    }
  } catch (error) {
    console.error('Error fetching question:', error.response?.data || error.message);
    res.status(500).render('error', {
      message: 'Không thể tải câu hỏi',
      error: error.response?.data?.error || error.message
    });
  }
});

// Form chỉnh sửa
router.get('/:id/edit', async (req, res) => {
  const [question, quizzes] = await Promise.all([
    axiosInstance.get(`${api}/questions/${req.params.id}`),
    axiosInstance.get(`${api}/quizzes`)
  ]);
  res.render('questions/edit', { question: question.data, quizzes: quizzes.data });
});

// Cập nhật
router.put('/:id', async (req, res) => {
  if (req.body.keywords) {
    req.body.keywords = req.body.keywords.split(',').map(k => k.trim());
  }
  await axiosInstance.put(`${api}/questions/${req.params.id}`, req.body);
  res.redirect('/questions');
});

// Xóa
router.delete('/:id', async (req, res) => {
  try {
    console.log('UI: Attempting to delete question:', req.params.id);
    const response = await axiosInstance.delete(`${api}/questions/${req.params.id}`);
    console.log('UI: Delete response:', response.status);
    
    if (response.status === 204) {
      console.log('UI: Question deleted successfully');
      res.redirect('/questions');
    } else {
      console.error('UI: Unexpected response status:', response.status);
      res.status(500).render('error', {
        message: 'Lỗi khi xóa câu hỏi',
        error: 'Không thể xóa câu hỏi. Vui lòng thử lại.'
      });
    }
  } catch (error) {
    console.error('UI: Error deleting question:', error.response?.data || error.message);
    res.status(500).render('error', {
      message: 'Lỗi khi xóa câu hỏi',
      error: error.response?.data?.error || error.message
    });
  }
});

module.exports = router;
