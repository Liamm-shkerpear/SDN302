const express = require('express');
const app = express();
const path = require('path');
const cookieParser = require('cookie-parser');
const port = 3000;

// // const MongoClient = require('mongodb').MongoClient;
// const doper = require('./operation'); // Gọi file operations.js

const url = 'mongodb://localhost:27017';
const dbname = 'newspapers'; // Tên database của bạn

const mongoose = require('mongoose');
const Article = require('./models/article');
const Comment = require('./models/comment');


mongoose.connect(`${url}/${dbname}`, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  })

  const articleRouter = require('./routes/articleRouter');
  const commentRouter = require('./routes/commentRouter');
  app.use('/articles',articleRouter);
  app.use('/comments', commentRouter);


app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));


const newArticle = new Article(
    {
        title: 'Short News',
        text : 'Paris is known for its iconic landmarks like the Eiffel tower and lourve ...',
        comments : [{body: 'Great Article!'}],
        tags : ['News']
    }
);

newArticle.save()
.then(doc => {
    console.log('Article saved:', doc);
})
.catch (err => {
    console.error('An error occurred: ',err);
    mongoose.connection.close();
});

const newComment = new Comment(
    {
        body: 'This is a comment on the article.',
        article: newArticle._id // Gán ID của bài viết vào trường article
    }
);
newComment.save()
.then(doc => {
    console.log('Comment saved:', doc);
})
.catch(err => {
    console.error('An error occurred while saving comment:', err);
    mongoose.connection.close();
});


app.listen(port, ()=> {
    console.log('Server is running on port 3000');
})




