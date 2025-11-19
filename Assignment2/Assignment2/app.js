const express = require('express');
const connectDB = require('./config/db');

// API Controllers
const quizController = require('./controllers/quizController');
const questionController = require('./controllers/questionController');

const axios = require('axios');
const https = require('https');

const axiosInstance = axios.create({
    httpsAgent: new https.Agent({ rejectUnauthorized: false })
});
const API_BASE_URL = 'http://localhost:3000/api';

const bodyParser = require('body-parser');
const methodOverride = require('method-override');
const path = require('path');
const { engine } = require('express-handlebars');
const ejs = require('ejs'); // <--- Giữ nguyên dòng này

const app = express();
const port = process.env.PORT || 3000;

// ====================================================================
// MIDDLEWARE CONFIGURATION
// ====================================================================
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(methodOverride('_method'));

// ====================================================================
// VIEW ENGINE CONFIGURATION
// ====================================================================

// Cấu hình Handlebars
app.engine('hbs', engine({
    extname: '.hbs',
    defaultLayout: 'main',
    layoutsDir: path.join(__dirname, 'views/layouts/'), 
    partialsDir: path.join(__dirname, 'views/partials/')
}));
// Quan trọng: Đăng ký EJS engine ĐẶC BIỆT để Express biết cách xử lý .ejs
// Khi bạn gọi res.render('file.ejs'), Express sẽ dùng engine này
app.engine('ejs', ejs.renderFile); // <--- THAY ĐỔI QUAN TRỌNG Ở ĐÂY

// Đặt view engine mặc định (bạn có thể chọn hbs hoặc ejs tùy vào phần lớn views của bạn)
// Nếu bạn muốn mặc định là EJS:
// app.set('view engine', 'ejs');
// Nếu bạn muốn mặc định là HBS (như hiện tại, và chỉ định .ejs khi dùng EJS):
app.set('view engine', 'hbs'); // Giữ nguyên hbs làm mặc định

app.set('views', path.join(__dirname, 'views'));

// ====================================================================
// DATABASE CONNECTION
// ====================================================================
connectDB();

// ====================================================================
// API ROUTES
// ... (Các route API không thay đổi)
// ====================================================================
// Quizzes API
app.get('/api/quizzes', quizController.getAllQuizzes);
app.post('/api/quizzes', quizController.createQuiz);
app.get('/api/quizzes/:quizId', quizController.getQuizById);
app.put('/api/quizzes/:quizId', quizController.updateQuiz);
app.delete('/api/quizzes/:quizId', quizController.deleteQuiz);
app.get('/api/quizzes/:quizId/populate', quizController.getQuizWithFilteredQuestions);
app.post('/api/quizzes/:quizId/question', quizController.addSingleQuestionToQuiz);
app.post('/api/quizzes/:quizId/questions', quizController.addMultipleQuestionsToQuiz);
app.post('/api/quizzes/:quizId/addExisting', quizController.addExistingQuestionToQuiz);
app.post('/api/quizzes/:quizId/addExistingMany', quizController.addExistingQuestionsToQuiz);

// Questions API
app.get('/api/questions', questionController.getAllQuestions);
app.get('/api/questions/:questionId', questionController.getQuestionById);
app.post('/api/questions', questionController.createQuestion);
app.put('/api/questions/:questionId', questionController.updateQuestion);
app.delete('/api/questions/:questionId', questionController.deleteQuestion);
app.delete('/api/questions/', questionController.deleteAllQuestions);

// ====================================================================
// UI ROUTES
// ====================================================================

// Home Route
app.get('/', (req, res) => {
    res.render('index.ejs', { title: 'Trang chủ' });
});

// --- UI Quiz Routes ---
app.get('/quizzes', async (req, res) => {
    const response = await axiosInstance.get(`${API_BASE_URL}/quizzes`);
    res.render('quizzes/list.ejs', { quizzes: response.data, title: 'Quản lý Quizzes' });
});

app.get('/quizzes/create', (req, res) => {
    res.render('quizzes/create.ejs', { title: 'Tạo Quiz Mới' });
});

app.post('/quizzes', async (req, res) => {
    await axiosInstance.post(`${API_BASE_URL}/quizzes`, req.body);
    res.redirect('/quizzes');
});

app.get('/quizzes/:id', async (req, res) => {
    const quizResponse = await axiosInstance.get(`${API_BASE_URL}/quizzes/${req.params.id}`);
    res.render('quizzes/detail.ejs', { quiz: quizResponse.data, title: `Chi tiết Quiz: ${quizResponse.data.title}` });
});

app.get('/quizzes/:id/edit', async (req, res) => {
    const response = await axiosInstance.get(`${API_BASE_URL}/quizzes/${req.params.id}`);
    res.render('quizzes/edit.ejs', { quiz: response.data, title: `Chỉnh sửa Quiz: ${response.data.title}` });
});

app.put('/quizzes/:id', async (req, res) => {
    await axiosInstance.put(`${API_BASE_URL}/quizzes/${req.params.id}`, req.body);
    res.redirect(`/quizzes/${req.params.id}`);
});

app.delete('/quizzes/:id', async (req, res) => {
    await axiosInstance.delete(`${API_BASE_URL}/quizzes/${req.params.id}`);
    res.redirect('/quizzes');
});

app.get('/quizzes/:id/add-questions', async (req, res) => {
    const quizResponse = await axiosInstance.get(`${API_BASE_URL}/quizzes/${req.params.id}`);
    const allQuestionsResponse = await axiosInstance.get(`${API_BASE_URL}/questions`);
    
    const quizQuestionIds = quizResponse.data.question.map(q => q._id.toString());
    const availableQuestions = allQuestionsResponse.data.filter(q => !quizQuestionIds.includes(q._id.toString()));

    res.render('quizzes/add-questions.ejs', {
        quiz: quizResponse.data,
        availableQuestions: availableQuestions,
        title: `Thêm câu hỏi vào Quiz: ${quizResponse.data.title}`
    });
});

app.post('/quizzes/:id/add-questions', async (req, res) => {
    const { questionIds } = req.body;
    if (!questionIds || questionIds.length === 0) {
        return res.redirect(`/quizzes/${req.params.id}`);
    }
    const idsToAdd = Array.isArray(questionIds) ? questionIds : [questionIds];
    await axiosInstance.post(`${API_BASE_URL}/quizzes/${req.params.id}/addExistingMany`, { questionIds: idsToAdd });
    res.redirect(`/quizzes/${req.params.id}`);
});

// --- UI Question Routes ---
app.get('/questions', async (req, res) => {
    const response = await axiosInstance.get(`${API_BASE_URL}/questions`);
    res.render('questions/list.ejs', { questions: response.data, title: 'Quản lý Questions' });
});

app.get('/questions/create', (req, res) => {
    res.render('questions/create.ejs', { title: 'Tạo Question Mới' });
});

app.post('/questions', async (req, res) => {
    const { text, option, keywords, correctAnswerIndex } = req.body;
    const formattedOptions = option.split('\n').map(o => o.trim()).filter(o => o !== '');
    const formattedKeywords = keywords.split(',').map(k => k.trim()).filter(k => k !== '');

    await axiosInstance.post(`${API_BASE_URL}/questions`, {
        text,
        option: formattedOptions,
        keywords: formattedKeywords,
        correctAnswerIndex: parseInt(correctAnswerIndex)
    });
    res.redirect('/questions');
});

app.get('/questions/:id', async (req, res) => {
    const questionResponse = await axiosInstance.get(`${API_BASE_URL}/questions/${req.params.id}`);
    res.render('questions/detail.ejs', {
        question: questionResponse.data,
        title: `Chi tiết Question: ${questionResponse.data.text}`
    });
});

app.get('/questions/:id/edit', async (req, res) => {
    const questionResponse = await axiosInstance.get(`${API_BASE_URL}/questions/${req.params.id}`);
    res.render('questions/edit.ejs', {
        question: questionResponse.data,
        title: `Chỉnh sửa Question: ${questionResponse.data.text}`
    });
});

app.put('/questions/:id', async (req, res) => {
    const { text, option, keywords, correctAnswerIndex } = req.body;
    const formattedOptions = option.split('\n').map(o => o.trim()).filter(o => o !== '');
    const formattedKeywords = keywords.split(',').map(k => k.trim()).filter(k => k !== '');

    await axiosInstance.put(`${API_BASE_URL}/questions/${req.params.id}`, {
        text,
        option: formattedOptions,
        keywords: formattedKeywords,
        correctAnswerIndex: parseInt(correctAnswerIndex)
    });
    res.redirect(`/questions/${req.params.id}`);
});

app.delete('/questions/:id', async (req, res) => {
    await axiosInstance.delete(`${API_BASE_URL}/questions/${req.params.id}`);
    res.redirect('/questions');
});

// ====================================================================
// START SERVER
// ====================================================================
app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});