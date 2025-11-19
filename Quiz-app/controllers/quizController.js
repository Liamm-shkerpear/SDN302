const Question = require('../models/question'); 
const Quiz = require('../models/quiz');


exports.getAllQuizzes = async (req, res) => {
    try {
        const quizzes = await Quiz.find().populate('questions');
        res.json(quizzes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createQuiz = async (req, res) => {
  try {
    const { title, description } = req.body;
    const quiz = await Quiz.create({ title, description });
    res.status(201).json({ message: "Quiz created", quiz });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Lỗi tạo quiz" });
  }
};

exports.getQuizById = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.quizId).populate('questions');
        res.json(quiz);
    } catch (error) {
        res.status(404).json({ message: error.message });
    }
};

// exports.editQuiz = async (req, res) => {
//   try {
//     const quiz = await Quiz.findById(req.params.quizId);
//     if (!quiz) {
//       return res.status(404).json({ error: "Quiz không tồn tại" });
//     }
//     res.json({ quiz });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Lỗi khi lấy dữ liệu quiz" });
//   }
// };

// // Xử lý cập nhật quiz (PUT request)
// exports.updateQuiz = async (req, res) => {
//   try {
//     const quiz = await Quiz.findByIdAndUpdate(
//       req.params.id,
//       { title: req.body.title, description: req.body.description },
//       { new: true }
//     );
//     if (!quiz) {
//       return res.status(404).json({ error: "Quiz không tồn tại" });
//     }
//     res.json({ message: "Quiz updated", quiz });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Lỗi khi cập nhật quiz" });
//   }
// };


exports.deleteQuiz = async (req, res) => {
    try {
        await Quiz.findByIdAndDelete(req.params.quizId);
        res.json({ message: 'Đã xoá quiz' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.getQuizWithFilteredQuestions = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.quizId).populate({
            path: 'questions',
            match: { keywords: 'capital' }
        });
        res.json(quiz);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.addSingleQuestionToQuiz = async (req, res) => {
    try {
        const question = await Question.create(req.body);
        const quiz = await Quiz.findById(req.params.quizId);
        quiz.questions.push(question._id);
        await quiz.save();
        res.json(question);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.addMultipleQuestionsToQuiz = async (req, res) => {
    try {
        const questions = await Question.insertMany(req.body);
        const quiz = await Quiz.findById(req.params.quizId);
        questions.forEach(q => quiz.questions.push(q._id));
        await quiz.save();
        res.json(questions);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.addExistingQuestionToQuiz = async (req, res) => {
    try {
        const { questionId } = req.body;
        const quiz = await Quiz.findById(req.params.quizId);

        if (!quiz) {
            return res.status(404).json({ message: 'Quiz không tồn tại' });
        }

        const question = await Question.findById(questionId);
        if (!question) {
            return res.status(404).json({ message: 'Question không tồn tại' });
        }

        if (quiz.questions.includes(questionId)) {
            return res.status(400).json({ message: 'Question đã có trong quiz' });
        }

        quiz.questions.push(questionId);
        await quiz.save();

        res.json({ message: 'Đã thêm question vào quiz thành công', question });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.createOrAddQuestion = async (req, res) => {
  try {
      const quizId = req.params.quizId;
      const quiz = await Quiz.findById(quizId);

      if (!quiz) {
          return res.status(404).json({ error: "Quiz not found" });
      }

      if (req.method === "GET") {
          return res.json({ quiz });
      } 
      
      if (req.method === "POST") {
          const { text, options, correctAnswerIndex, keywords } = req.body;

          if (!text || !options || correctAnswerIndex === undefined) {
        return res.status(400).json({ error: "Missing required fields!" });
      }

      // Xử lý options: nhận cả mảng hoặc chuỗi
      if (typeof options === 'string') {
        options = options.split(',').map(opt => opt.trim());
      }

      // Xử lý correctAnswerIndex: nhận số, mảng số, hoặc chuỗi
      if (typeof correctAnswerIndex === 'string') {
        correctAnswerIndex = correctAnswerIndex.split(',').map(num => parseInt(num.trim()));
      } else if (!Array.isArray(correctAnswerIndex)) {
        correctAnswerIndex = [Number(correctAnswerIndex)];
      }

      // Xử lý keywords: nhận cả mảng hoặc chuỗi
      if (typeof keywords === 'string') {
        keywords = keywords.split(',').map(kw => kw.trim());
      }

      const newQuestion = new Question({
        text,
        options,
        correctAnswerIndex,
        keywords: keywords || []
      });

      await newQuestion.save();

      quiz.questions.push(newQuestion._id);
      await quiz.save();

      return res.status(201).json({ message: "Question added to quiz", quiz });
    }

    res.status(405).json({ error: "Method Not Allowed" });

  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};