const express = require('express');
const router = express.Router();
const axios = require('axios');
const https = require('https');

const api = 'http://localhost:3000/api';
const axiosInstance = axios.create({
  httpsAgent: new https.Agent({ rejectUnauthorized: false }) // chấp nhận self-signed SSL
});

// Danh sách Quiz
router.get('/', async (req, res) => {
  try {
    const { quizTitle, questionText, questionKeyword } = req.query;
    console.log('DEBUG QUIZ UI: Search params received - Quiz Title:', quizTitle, 'Question Text:', questionText, 'Question Keyword:', questionKeyword);

    const response = await axiosInstance.get(`${api}/quizzes`, {
      params: { 
        quizTitle: quizTitle || '',
        questionText: questionText || '',
        questionKeyword: questionKeyword || ''
      }
    });
    res.render('quizzes/list', { 
      quizzes: response.data,
      quizTitle: quizTitle,
      questionText: questionText,
      questionKeyword: questionKeyword
    });
  } catch (error) {
    console.error('Error fetching quizzes:', error.message);
    res.status(500).render('error', {
      message: 'Không thể tải danh sách Quiz',
      error: error.message
    });
  }
});

// Form tạo Quiz
router.get('/create', async (req, res) => {
  try {
    const response = await axiosInstance.get(`${api}/questions`);
    const allQuestions = response.data;
    res.render('quizzes/create', { allQuestions: allQuestions });
  } catch (error) {
    console.error('Error fetching questions for quiz creation form:', error.message);
    res.status(500).render('error', {
      message: 'Không thể tải danh sách câu hỏi',
      error: error.message
    });
  }
});

// Gửi form tạo Quiz
router.post('/', async (req, res) => {
  try {
    console.log('Creating quiz with data:', req.body);
    // Ensure questions is an array, even if only one item is selected
    if (req.body.questions && !Array.isArray(req.body.questions)) {
      req.body.questions = [req.body.questions];
    }

    const response = await axiosInstance.post(`${api}/quizzes`, req.body);
    console.log('Quiz API Response:', response.data);
    res.redirect('/quizzes');
  } catch (error) {
    console.error('Error creating quiz:', error.response?.data || error.message);
    res.status(500).render('error', {
      message: 'Không thể tạo quiz',
      error: error.response?.data?.error || error.message
    });
  }
});

// Xem chi tiết Quiz
router.get('/:id', async (req, res) => {
  const response = await axiosInstance.get(`${api}/quizzes/${req.params.id}`);
  res.render('quizzes/detail', { quiz: response.data });
});

// Form chỉnh sửa Quiz
router.get('/:id/edit', async (req, res) => {
  try {
    const [quizResponse, questionsResponse] = await Promise.all([
      axiosInstance.get(`${api}/quizzes/${req.params.id}`),
      axiosInstance.get(`${api}/questions`)
    ]);
    const quiz = quizResponse.data;
    const allQuestions = questionsResponse.data;

    // Get IDs of questions already in this quiz
    const quizQuestionIds = quiz.questions ? quiz.questions.map(q => q._id.toString()) : [];

    res.render('quizzes/edit', { 
      quiz: quiz, 
      allQuestions: allQuestions, 
      quizQuestionIds: quizQuestionIds 
    });
  } catch (error) {
    console.error('Error fetching data for quiz edit form:', error.message);
    res.status(500).render('error', {
      message: 'Không thể tải form chỉnh sửa quiz',
      error: error.message
    });
  }
});

// Gửi form cập nhật Quiz
router.put('/:id', async (req, res) => {
  try {
    console.log('Updating quiz with data:', req.body);
    // Ensure questions is an array, even if only one item is selected
    if (req.body.questions && !Array.isArray(req.body.questions)) {
      req.body.questions = [req.body.questions];
    }

    const response = await axiosInstance.put(`${api}/quizzes/${req.params.id}`, req.body);
    console.log('Quiz API Update Response:', response.data);
    res.redirect('/quizzes');
  } catch (error) {
    console.error('Error updating quiz:', error.response?.data || error.message);
    res.status(500).render('error', {
      message: 'Không thể cập nhật quiz',
      error: error.response?.data?.error || error.message
    });
  }
});

// Xóa Quiz
router.delete('/:id', async (req, res) => {
  try {
    console.log('DEBUG QUIZ UI: Deleting quiz with ID from params:', req.params.id);
    const response = await axiosInstance.delete(`${api}/quizzes/${req.params.id}`);
    console.log('DEBUG QUIZ UI: Delete API Response Status:', response.status);
    res.redirect('/quizzes');
  } catch (error) {
    console.error('ERROR QUIZ UI: Error deleting quiz:', error.response?.data || error.message);
    res.status(500).render('error', {
      message: 'Không thể xóa quiz',
      error: error.response?.data?.error || error.message
    });
  }
});

module.exports = router;
