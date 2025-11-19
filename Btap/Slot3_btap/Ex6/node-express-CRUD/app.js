var express = require('express');
const app = express();
const port = 3000;

//Process data here

app.listen(port, () => {
    console.log(`Example app listening at http://localhost:${port}`);
});
module.exports = app;

//Import data from articles.js
const articles = require('./articles.js');

//For parsing application/json
app.use(express.json());
//For parsing application/x-www-form-urlencoded
app.use(express.urlencoded({ extended: true}));

//Get all articles
app.get('/articles', (req, res) => {
    try {
        res.status(200).json(articles);
    } catch (err) {
        res.status(404).json({ message: err.message });
    }
});

//Get a specific article
app.get('/articles/:id', (req, res) => {
    try {
        //Get id from URL
    const id  = parseInt(req.params.id);
    //Find article with ID
    const article = articles.find(article => article.id === id);
    //If article not found, return 404
    if (!article) {
        return res.status(404).send('Article not found');
    }
    //If article found, return article
    res.status(200).json(article);
    } catch (err) {
        res.status(404).json({ message: err.message });
    }
 
//Post a new article
app.post('/articles', (req,res) => {
    //Create a new post from the data in req.body
    const newArticle = {
        id : articles.length + 1, //This is simply an example and is not safe in a production environment
        title : req.body.title,
        date : req.body.date,
        text : req.body.text
    };
    articles.push(newArticle);
    res.status(201).json(newArticle);
});    

//Update an article
app.put('/articles/:id', (req, res) => {
    //Finnd the article to update
    const index = articles.findIndex(article => article.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).send('Article not found');
    //Update the article with new data from req.body
    articles[index] = {
        ...articles[index],
        ...req.body
    };
    res.json(articles[index]);
});

//Delete an article
app.delete('/articles/:id', (req, res) => {
    const index = articles.findIndex(article => article.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).send('Article not found');
   
    //Remove the article from the array
    const deletedArticle = articles.splice(index, 1);
    res.status(204).json(deletedArticle);
});

});
