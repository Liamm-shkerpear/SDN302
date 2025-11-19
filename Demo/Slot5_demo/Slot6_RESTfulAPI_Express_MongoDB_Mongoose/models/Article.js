const mongoose = require('mongoose');
const { Schema } = mongoose;

const articleSchema = new Schema({
    title: { type: String, required: true },
    content: { type: String, required: true },
    author: [{
        type: mongoose.Schema.Types.ObjectId, ref : 'User' //lưu giá trị objectId trong mongoDB và tham chiếu tới collection 'User'
    }],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Article', articleSchema);
