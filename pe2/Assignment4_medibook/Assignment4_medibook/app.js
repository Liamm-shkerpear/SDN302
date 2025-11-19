const express = require('express');
const bodyParser = require('body-parser');
const app = express();
const path = require('path');
require('dotenv').config();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
// app.use(session({
//   secret: 'your-secret-key', 
//   resave: false,
//   saveUninitialized: false
// }));
// Routes
const routes = require('./routes/routes');


app.use('/', routes);


// Kết nối DB
const connectDB = require('./config/database');
connectDB();

const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
