//Exercise 6
const express = require('express');
const app = express();
const port = 3000;

const fs = require('fs');
const path = require('path');
const dbPath = path.join(__dirname, 'db.json');

app.use(express.json());
app.use(express.urlencoded({extended:true}));

const articles = require('./articles');

//custom middleware

const validateArticle = require('./middlewares/validateArticle');
const validateDate = require('./middlewares/validateDate');
const validateTextLength = require('./middlewares/validateTextLength');

//Method with object

app.get('/articles', async(req, res) => {
    try{
        res.status(200).json(articles);
    }
    catch(err){
        res.status(500).json({message: err.message});
    }
});


app.post('/articles',validateArticle, validateDate, validateTextLength, async(req, res, next) => {
    try{
        const newArticle = {
            id : articles.length + 1,
            title : req.body.title,
            date : req.body.date,
            text : req.body.text
        };
        articles.push(newArticle)
        res.status(201).json(newArticle);
    }
    catch(err){
        res.status(400).json({message: err.message});
    }
});

app.put('/articles', async(req, res) => {
    try{
        res.status(203).end('PUT operation not supported on /articles');
    }
    catch(err){
        res.status(400).json({message: err.message});
    }
});

app.delete('/articles', async(req, res) => {
    try{
        res.status(200).end('Deleting all articles');
    }
    catch(err){
        res.status(400).json({message: err.message});
    }
});




app.get('/articles/:id', async(req, res) => {
    try{
        const id = parseInt(req.params.id);

        const article = articles.find(article => article.id === id);

        if(!article) {
            return res.status(400).send('articles not found')
            }
        res.status(200).json(article);
    }
    catch(err){
        res.status(500).json({message: err.message});
    }
});


app.post('/articles/:id', async(req, res) => {

    try{
        res.status(403).end('POST operation not supported on /articles/' + req.params.id );
    }
    catch(err){
        res.status(400).json({message: err.message});
    }
});

app.put('/articles/:id', async(req, res) => {
    try{
        const index = articles.findIndex(article => article.id === parseInt(req.params.id));

        if (index === -1) return res.status(404).send('Articles not found')
    
        articles[index] = {
            ...articles[index],
            ...req.body
        };
    
        res.json(article[index]);
    }
    catch(err){
        res.status(400).json({message: err.message});
    }
});


app.delete('/articles/:id', async(req, res) => {

    try{
        const index = articles.findIndex(article => article.id === parseInt(req.params.id));
        if(index === -1) return res.status(404).send('Articles not found');
    
        const deleteArticles = articles.splice(index , 1);
        res.status(200).json(deleteArticles);
    }
    catch(err){
        res.status(500).json({message: err.message});
    }
});

//Video exercise 3

// Hàm đọc DB
function readDB() {
    const data = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(data);
}

// Hàm ghi DB
function writeDB(data) {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}
// GET all videos
app.get('/videos', (req, res) => {
    const db = readDB();
    res.json(db.videos);
});

// GET video by id
app.get('/videos/:id', (req, res) => {
    const db = readDB();
    const video = db.videos.find(v => v.id === parseInt(req.params.id));
    if (!video) return res.status(404).send('Video not found');
    res.json(video);
});

// POST new video
app.post('/videos', (req, res) => {
    const db = readDB();
    const newVideo = {
        id: db.videos.length ? db.videos[db.videos.length - 1].id + 1 : 1,
        title: req.body.title,
        date: req.body.date,
        author: req.body.author,
        video: req.body.video,
        content: req.body.content,
        comments: []
    };
    db.videos.push(newVideo);
    writeDB(db);
    res.status(201).json(newVideo);
});

// PUT update video
app.put('/videos/:id', (req, res) => {
    const db = readDB();
    const index = db.videos.findIndex(v => v.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).send('Video not found');
    db.videos[index] = { ...db.videos[index], ...req.body };
    writeDB(db);
    res.json(db.videos[index]);
});

// DELETE video
app.delete('/videos/:id', (req, res) => {
    const db = readDB();
    const index = db.videos.findIndex(v => v.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).send('Video not found');
    const deleted = db.videos.splice(index, 1);
    writeDB(db);
    res.json(deleted);
});



app.listen(port, ()=> {
    console.log('Server is running on port 3000');
})