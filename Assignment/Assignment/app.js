const express = require('express');
const connectDB = require('./config/db');
const quizRouter = require('./routes/quizRoutes');
const questionRouter = require('./routes/questionRoutes');

const app = express();
const port = 3000;

connectDB();

app.use(express.json());

app.use('/quizzes', quizRouter);
app.use('/questions', questionRouter);

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});