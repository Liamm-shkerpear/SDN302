var express = require('express');
const bodyParser = require('body-parser');
const connectDB = require('./config/db');
var quizRouter = require('./routes/quizRoutes');
var questionRouter = require('./routes/questionRoutes');
require('dotenv').config();

const app = express();
app.use(bodyParser.json());

// Kết nối MongoDB
connectDB();

// Routes
app.use('/quizzes', quizRouter);
app.use('/questions', questionRouter);


const port = process.env.PORT || 3000;
app.listen(port, ()=> {
    console.log(`Server is running on http://localhost:${port}`);
});