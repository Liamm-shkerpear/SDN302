const Quiz = require('../models/quiz');
const Question = require('../models/question');
const mongoose = require('mongoose');

exports.getAllQuizzes = async (req, res) => {
  try {
    console.log('Fetching all quizzes with potential filters...');
    const { quizTitle, questionText, questionKeyword } = req.query;
    let quizQuery = {};
    let questionFilterIds = [];

    // 1. Filter by Quiz Title
    if (quizTitle) {
      quizQuery.title = { $regex: quizTitle, $options: 'i' };
      console.log(`Filtering by Quiz Title: "${quizTitle}"`);
    }

    // 2. Filter by Question Text or Question Keyword
    if (questionText || questionKeyword) {
      let questionSearchConditions = [];
      if (questionText) {
        questionSearchConditions.push({ text: { $regex: questionText, $options: 'i' } });
        console.log(`Filtering by Question Text: "${questionText}"`);
      }
      if (questionKeyword) {
        questionSearchConditions.push({ keywords: { $regex: questionKeyword, $options: 'i' } });
        console.log(`Filtering by Question Keyword: "${questionKeyword}"`);
      }
      
      const matchingQuestions = await Question.find({ $or: questionSearchConditions }).select('_id');
      questionFilterIds = matchingQuestions.map(q => q._id);

      // If no questions match the criteria, no quizzes will match either
      if (questionFilterIds.length === 0) {
        console.log('No questions matched the search criteria, returning empty quiz list.');
        return res.json([]); // Return empty array if no questions match
      }
      
      // Add to quizQuery if there are question filters
      quizQuery.questions = { $in: questionFilterIds };
    }

    const quizzes = await Quiz.find(quizQuery).populate('questions');
    console.log(`Found ${quizzes.length} quizzes.`);
    res.json(quizzes);
  } catch (err) {
    console.error('Error fetching quizzes:', err);
    res.status(500).json({ error: 'Lỗi máy chủ: ' + err.message });
  }
};

exports.getQuizById = async (req, res) => {
  try {
    console.log('Fetching quiz with ID:', req.params.quizId);
    if (!mongoose.Types.ObjectId.isValid(req.params.quizId)) {
      return res.status(400).json({ error: 'ID Quiz không hợp lệ' });
    }

    const quiz = await Quiz.findById(req.params.quizId).populate('questions');
    if (!quiz) {
      console.log('Quiz not found');
      return res.status(404).json({ error: 'Không tìm thấy Quiz' });
    }
    console.log('Quiz found:', quiz._id);
    res.json(quiz);
  } catch (err) {
    console.error('Error fetching quiz by ID:', err);
    res.status(500).json({ error: 'Lỗi máy chủ: ' + err.message });
  }
};

exports.createQuiz = async (req, res) => {
  try {
    console.log('Received data for creating quiz:', req.body);
    const { title, description, questions } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Tiêu đề Quiz là bắt buộc' });
    }

    // Create the quiz without questions initially
    const quiz = new Quiz({ title, description });
    const savedQuiz = await quiz.save();
    console.log('Quiz created:', savedQuiz._id);

    // Handle selected questions
    if (questions && questions.length > 0) {
      console.log('Linking questions to new quiz:', questions);
      const validQuestionIds = questions.filter(id => mongoose.Types.ObjectId.isValid(id));
      if (validQuestionIds.length !== questions.length) {
        console.warn('Some invalid question IDs were provided:', questions.filter(id => !mongoose.Types.ObjectId.isValid(id)));
      }

      await Question.updateMany(
        { _id: { $in: validQuestionIds } },
        { $set: { quizId: savedQuiz._id } }
      );
      // Update the quiz's questions array
      savedQuiz.questions = validQuestionIds;
      await savedQuiz.save();
      console.log('Questions linked to quiz successfully.');
    }

    res.status(201).json(savedQuiz);
  } catch (err) {
    console.error('Error creating quiz:', err);
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Tiêu đề Quiz đã tồn tại' });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Lỗi máy chủ: ' + err.message });
  }
};

exports.deleteQuiz = async (req, res) => {
  try {
    console.log('Attempting to delete quiz with ID:', req.params.quizId);
    if (!mongoose.Types.ObjectId.isValid(req.params.quizId)) {
      return res.status(400).json({ error: 'ID Quiz không hợp lệ' });
    }

    const quiz = await Quiz.findByIdAndDelete(req.params.quizId);
    if (!quiz) {
      console.log('No quiz found to delete for ID:', req.params.quizId);
      return res.status(404).json({ error: 'Không tìm thấy Quiz' });
    }

    // Unlink questions associated with this quiz
    console.log('DEBUG: Unlinking questions from deleted quiz ID:', quiz._id, 'Questions found:', quiz.questions);
    await Question.updateMany(
      { quizId: quiz._id },
      { $set: { quizId: null } }
    );
    
    console.log('Quiz and associated questions unlinked successfully:', quiz._id);
    res.sendStatus(204);
  } catch (err) {
    console.error('ERROR during quiz deletion:', err);
    res.status(500).json({ error: 'Lỗi máy chủ: ' + err.message });
  }
};

exports.updateQuiz = async (req, res) => {
  try {
    console.log('Received data for updating quiz:', req.params.quizId, req.body);
    const { title, description, questions: newQuestionIds } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.quizId)) {
      return res.status(400).json({ error: 'ID Quiz không hợp lệ' });
    }

    const existingQuiz = await Quiz.findById(req.params.quizId).populate('questions');
    if (!existingQuiz) {
      return res.status(404).json({ error: 'Không tìm thấy Quiz để cập nhật' });
    }

    // Update basic quiz fields
    existingQuiz.title = title || existingQuiz.title;
    existingQuiz.description = description || existingQuiz.description;

    // Handle question associations
    const oldQuestionIds = existingQuiz.questions.map(q => q._id.toString());
    const currentNewQuestionIds = newQuestionIds ? (Array.isArray(newQuestionIds) ? newQuestionIds : [newQuestionIds]) : [];
    
    const validNewQuestionIds = currentNewQuestionIds.filter(id => mongoose.Types.ObjectId.isValid(id));
    if (validNewQuestionIds.length !== currentNewQuestionIds.length) {
      console.warn('Some invalid new question IDs were provided:', currentNewQuestionIds.filter(id => !mongoose.Types.ObjectId.isValid(id)));
    }

    // Questions to unlink (old questions not in new list)
    const questionsToUnlink = oldQuestionIds.filter(id => !validNewQuestionIds.includes(id));
    if (questionsToUnlink.length > 0) {
      console.log('Unlinking questions:', questionsToUnlink);
      await Question.updateMany(
        { _id: { $in: questionsToUnlink } },
        { $set: { quizId: null } }
      );
    }

    // Questions to link (new questions not in old list)
    const questionsToLink = validNewQuestionIds.filter(id => !oldQuestionIds.includes(id));
    if (questionsToLink.length > 0) {
      console.log('Linking new questions:', questionsToLink);
      await Question.updateMany(
        { _id: { $in: questionsToLink } },
        { $set: { quizId: existingQuiz._id } }
      );
    }

    // Update the quiz's questions array
    existingQuiz.questions = validNewQuestionIds;
    await existingQuiz.save();

    console.log('Quiz updated successfully:', existingQuiz._id);
    res.json(existingQuiz);
  } catch (err) {
    console.error('Error updating quiz:', err);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Lỗi máy chủ: ' + err.message });
  }
};

exports.deleteAllQuizzes = async (req, res) => {
  try {
    console.log('Attempting to delete all quizzes');
    const result = await Quiz.deleteMany({});
    // Also unlink all questions from any quiz
    await Question.updateMany(
      { quizId: { $ne: null } },
      { $set: { quizId: null } }
    );
    console.log('Deleted quizzes count:', result.deletedCount);
    console.log('All questions unlinked from quizzes.');
    res.sendStatus(204);
  } catch (err) {
    console.error('Error deleting all quizzes:', err);
    res.status(500).json({ error: 'Lỗi máy chủ: ' + err.message });
  }
};

// These might be redundant or handled differently now
exports.addQuestionToQuiz = async (req, res) => {
  console.warn('addQuestionToQuiz called: This function might be redundant or need re-evaluation.');
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.quizId)) {
      return res.status(400).json({ error: 'ID Quiz không hợp lệ' });
    }
    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz) {
      return res.status(404).json({ error: 'Không tìm thấy Quiz' });
    }

    const question = new Question(req.body);
    await question.save();

    quiz.questions.push(question._id);
    await quiz.save();

    res.status(201).json(question);
  } catch (err) {
    console.error('Error in addQuestionToQuiz:', err);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Lỗi máy chủ: ' + err.message });
  }
};

exports.addManyQuestionsToQuiz = async (req, res) => {
  console.warn('addManyQuestionsToQuiz called: This function might be redundant or need re-evaluation.');
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.quizId)) {
      return res.status(400).json({ error: 'ID Quiz không hợp lệ' });
    }
    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz) {
      return res.status(404).json({ error: 'Không tìm thấy Quiz' });
    }

    const questions = await Question.insertMany(req.body);

    questions.forEach(q => quiz.questions.push(q._id));
    await quiz.save();

    res.status(201).json(questions);
  } catch (err) {
    console.error('Error in addManyQuestionsToQuiz:', err);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Lỗi máy chủ: ' + err.message });
  }
};

