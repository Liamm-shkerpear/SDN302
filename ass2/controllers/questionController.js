const Question = require('../models/question');
const mongoose = require('mongoose');

exports.getAllQuestions = async (req, res) => {
  try {
    console.log('Fetching all questions...');
    const questions = await Question.find();
    console.log(`Found ${questions.length} questions`);
    res.json(questions);
  } catch (err) {
    console.error('Error fetching questions:', err);
    res.status(500).json({ error: 'Lỗi máy chủ: ' + err.message });
  }
};

exports.createQuestion = async (req, res) => {
  try {
    console.log('Creating new question with data:', req.body);
    
    // Validate required fields
    if (!req.body.text) {
      return res.status(400).json({ error: 'Nội dung câu hỏi là bắt buộc' });
    }
    if (!req.body.options || req.body.options.length < 2) {
      return res.status(400).json({ error: 'Câu hỏi phải có ít nhất 2 lựa chọn' });
    }

    // Xử lý correctAnswerIndices từ form
    let correctAnswerIndices = req.body.correctAnswerIndices;
    if (!correctAnswerIndices) {
      return res.status(400).json({ error: 'Phải chọn ít nhất một đáp án đúng' });
    }

    // Nếu correctAnswerIndices là string (từ form), chuyển thành mảng
    if (typeof correctAnswerIndices === 'string') {
      correctAnswerIndices = [correctAnswerIndices];
    }

    // Chuyển đổi các index thành số
    correctAnswerIndices = correctAnswerIndices.map(index => parseInt(index, 10));

    // Validate correctAnswerIndices
    if (!correctAnswerIndices.every(index => 
      !isNaN(index) && 
      index >= 0 && 
      index < req.body.options.length
    )) {
      return res.status(400).json({ error: 'Đáp án đúng không hợp lệ' });
    }

    // Validate quizId if provided
    if (req.body.quizId && !mongoose.Types.ObjectId.isValid(req.body.quizId)) {
      return res.status(400).json({ error: 'ID bài kiểm tra không hợp lệ' });
    }

    // Tạo object question với dữ liệu đã xử lý
    const questionData = {
      text: req.body.text,
      options: req.body.options,
      correctAnswerIndices: correctAnswerIndices,
      quizId: req.body.quizId || null,
      keywords: req.body.keywords ? req.body.keywords.split(',').map(k => k.trim()) : [],
      difficulty: req.body.difficulty || 'medium'
    };

    console.log('Processed question data:', questionData);

    const question = new Question(questionData);
    const savedQuestion = await question.save();
    console.log('Question created successfully:', savedQuestion._id);
    res.status(201).json(savedQuestion);
  } catch (err) {
    console.error('Error creating question:', err);
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Câu hỏi này đã tồn tại' });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Lỗi máy chủ: ' + err.message });
  }
};

exports.getQuestionById = async (req, res) => {
  try {
    console.log('Fetching question with ID:', req.params.questionId);
    
    if (!mongoose.Types.ObjectId.isValid(req.params.questionId)) {
      return res.status(400).json({ error: 'ID câu hỏi không hợp lệ' });
    }

    const question = await Question.findById(req.params.questionId).populate('quizId');
    
    if (!question) {
      console.log('Question not found');
      return res.status(404).json({ error: 'Không tìm thấy câu hỏi' });
    }
    
    console.log('Question found:', question._id);
    res.json(question);
  } catch (err) {
    console.error('Error fetching question:', err);
    res.status(500).json({ error: 'Lỗi máy chủ: ' + err.message });
  }
};

exports.updateQuestion = async (req, res) => {
  try {
    console.log('Updating question:', req.params.questionId);
    console.log('Update data:', req.body);

    if (!mongoose.Types.ObjectId.isValid(req.params.questionId)) {
      return res.status(400).json({ error: 'ID câu hỏi không hợp lệ' });
    }

    // Validate quizId if provided
    if (req.body.quizId === '') {
      req.body.quizId = null;
    } else if (req.body.quizId && !mongoose.Types.ObjectId.isValid(req.body.quizId)) {
      return res.status(400).json({ error: 'ID bài kiểm tra không hợp lệ' });
    }

    // Validate correctAnswerIndices if provided
    if (req.body.correctAnswerIndices !== undefined) {
      if (!Array.isArray(req.body.correctAnswerIndices) || req.body.correctAnswerIndices.length === 0) {
        return res.status(400).json({ error: 'Phải chọn ít nhất một đáp án đúng' });
      }
      
      // Convert string indices to numbers
      req.body.correctAnswerIndices = req.body.correctAnswerIndices.map(index => parseInt(index, 10));
      
      // Validate indices
      if (!req.body.correctAnswerIndices.every(index => 
        !isNaN(index) && 
        index >= 0 && 
        index < (req.body.options ? req.body.options.length : 4)
      )) {
        return res.status(400).json({ error: 'Đáp án đúng không hợp lệ' });
      }
    }

    // Validate options if provided
    if (req.body.options !== undefined) {
      if (!Array.isArray(req.body.options) || req.body.options.length < 2) {
        return res.status(400).json({ error: 'Câu hỏi phải có ít nhất 2 lựa chọn' });
      }
    }

    console.log('DEBUG: Final update data for Mongoose:', req.body);
    const question = await Question.findByIdAndUpdate(
      req.params.questionId,
      req.body,
      { new: true }
    );

    if (!question) {
      console.log('Question not found for update');
      return res.status(404).json({ error: 'Không tìm thấy câu hỏi' });
    }

    console.log('Question updated successfully:', question._id);
    res.json(question);
  } catch (err) {
    console.error('Error updating question:', err);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Lỗi máy chủ: ' + err.message });
  }
};

exports.deleteQuestion = async (req, res) => {
  try {
    console.log('Attempting to delete question:', req.params.questionId);
    
    if (!mongoose.Types.ObjectId.isValid(req.params.questionId)) {
      return res.status(400).json({ error: 'ID câu hỏi không hợp lệ' });
    }

    const question = await Question.findByIdAndDelete(req.params.questionId);
    console.log('Delete result:', question);

    if (!question) {
      console.log('No question found to delete');
      return res.status(404).json({ error: 'Không tìm thấy câu hỏi' });
    }

    console.log('Successfully deleted question:', question._id);
    res.sendStatus(204);
  } catch (err) {
    console.error('Error deleting question:', err);
    res.status(500).json({ error: 'Lỗi máy chủ: ' + err.message });
  }
};

exports.deleteAllQuestion = async (req, res) => {
  try {
    console.log('Attempting to delete all questions');
    const result = await Question.deleteMany({});
    console.log('Deleted questions count:', result.deletedCount);
    res.sendStatus(204);
  } catch (err) {
    console.error('Error deleting all questions:', err);
    res.status(500).json({ error: 'Lỗi máy chủ: ' + err.message });
  }
};

exports.getQuestionsByKeyword = async (req, res) => {
  try {
    console.log('Fetching questions with keyword:', req.query.keyword);
    const keyword = req.query.keyword;
    
    if (!keyword) {
      return res.status(400).json({ error: 'Từ khóa tìm kiếm là bắt buộc' });
    }

    // Search in both text and keywords array
    const questions = await Question.find({
      $or: [
        { text: { $regex: keyword, $options: 'i' } },
        { keywords: { $regex: keyword, $options: 'i' } }
      ]
    });
    
    console.log(`Found ${questions.length} questions with keyword "${keyword}"`);
    res.json(questions);
  } catch (err) {
    console.error('Error fetching questions by keyword:', err);
    res.status(500).json({ error: 'Lỗi máy chủ: ' + err.message });
  }
};

exports.createManyQuestions = async (req, res) => {
  try {
    console.log('Received data for creating multiple questions:', req.body);
    const questionsData = req.body;

    if (!Array.isArray(questionsData) || questionsData.length === 0) {
      return res.status(400).json({ error: 'Dữ liệu phải là một mảng các câu hỏi và không được trống' });
    }

    const createdQuestions = [];
    for (const questionData of questionsData) {
      console.log('DEBUG: Processing questionData:', questionData);
      // Basic validation for each question object
      if (!questionData.text || !Array.isArray(questionData.options) || questionData.options.length < 2 || typeof questionData.correctAnswerIndex !== 'number') {
        console.warn('Skipping invalid question data due to validation failure:', questionData);
        continue; // Skip invalid question objects
      }
      const question = new Question(questionData);
      createdQuestions.push(question);
    }

    if (createdQuestions.length === 0) {
      return res.status(400).json({ error: 'Không có câu hỏi hợp lệ nào được cung cấp để tạo' });
    }

    const savedQuestions = await Question.insertMany(createdQuestions, { ordered: false }); // ordered: false to continue if some fail
    console.log(`Successfully created ${savedQuestions.length} questions.`);
    res.status(201).json(savedQuestions);

  } catch (err) {
    console.error('Error creating multiple questions:', err);
    // Handle duplicate key errors or validation errors for individual documents
    if (err.name === 'MongoBulkWriteError' && err.code === 11000) {
      return res.status(400).json({ error: 'Một số câu hỏi đã tồn tại (trùng nội dung)', details: err.writeErrors });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Lỗi máy chủ: ' + err.message });
  }
};