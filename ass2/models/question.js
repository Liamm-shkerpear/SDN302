const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  text: {
    type: String,
    required: [true, 'Nội dung câu hỏi là bắt buộc']
  },
  options: {
    type: [String],
    required: [true, 'Câu hỏi phải có ít nhất 2 lựa chọn'],
    validate: {
      validator: function(v) {
        return v.length >= 2;
      },
      message: 'Câu hỏi phải có ít nhất 2 lựa chọn'
    }
  },
  correctAnswerIndices: {
    type: [Number],
    required: [true, 'Phải chọn ít nhất một đáp án đúng'],
    validate: {
      validator: function(v) {
        return v.length > 0 && v.every(index => index >= 0 && index < this.options.length);
      },
      message: 'Đáp án đúng không hợp lệ'
    }
  },
  quizId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz'
  },
  keywords: [String],
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  }
}, { timestamps: true });

// Middleware để log khi tạo question mới
questionSchema.pre('save', function(next) {
  console.log('Creating new question:', this);
  next();
});

// Log khi xóa câu hỏi
questionSchema.pre('remove', function(next) {
  console.log('Deleting question:', this);
  next();
});

const Question = mongoose.model('Question', questionSchema);

module.exports = Question;
