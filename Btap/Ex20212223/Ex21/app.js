const express = require('express');
const app = express();
const path = require('path');
const cookieParser = require('cookie-parser');
const port = 3000;
var sessionConfig = require('./config/sessionConfig')
var session = require('express-session')


// // const MongoClient = require('mongodb').MongoClient;
// const doper = require('./operation'); // Gọi file operations.js

const url = 'mongodb://localhost:27017';
const dbname = 'newspapers'; // Tên database của bạn

const mongoose = require('mongoose');
const Article = require('./models/article')

app.use(cookieParser());
app.use(session(sessionConfig));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));


mongoose.connect(`${url}/${dbname}`, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  })
  app.use(cookieParser());
  const articleRouter = require('./routes/articleRouter');
  app.use('/articles',articleRouter);

  const commentRouter = require('./routes/commentRouter');
  app.use('/comments',commentRouter);

  const userRouter = require('./routes/userRouter');
app.use('/users', userRouter); 


app.use(express.static(path.join(__dirname, 'public')));


const newArticle = new Article(
    {
        title: 'Short News',
        text : 'Paris is known for its iconic landmarks like the Eiffel tower and lourve ...',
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


app.listen(port, ()=> {
    console.log('Server is running on port 3000');
})




// async function main() {
//     const client = await MongoClient.connect(url);
//     console.log('Connected correctly to server');
//     const db = client.db(dbname);

//     try {
//         // Insert
//         const insertResult = await doper.insertDocument(db, { title: "Exploring the Hidden Gems of Paris", author: "Jane Doe" }, "articles");

//         // Find
//         let docs = await doper.findDocuments(db, "articles");
//         console.log("Found Documents:\n", docs);

//         // Update
//         const updateResult = await doper.updateDocument(db, { title: "Exploring the Hidden Gems of Paris" }, { content: "Paris is known for its ..." }, "articles");

//         // Find Updated
//         docs = await doper.findDocuments(db, "articles");
//         console.log("Found Updated Documents:\n", docs);

//         // Delete
//         const deleteResult = await doper.removeDocument(db, { title: "Exploring the Hidden Gems of Paris" }, "articles");

//         // Find After Delete
//         docs = await doper.findDocuments(db, "articles");
//         console.log("Documents after delete:\n", docs);

//     } catch (err) {
//         console.error(err);
//     } finally {
//         client.close();
//     }
// }

// main().catch(console.error);