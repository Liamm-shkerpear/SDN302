const express = require('express');
const exphbs = require('express-handlebars');

const app = express();

// Cấu hình view engine
app.engine('handlebars', exphbs.engine());
app.set('view engine', 'handlebars');
app.set('views', './views');

// Route
app.get('/', (req, res) => {
  res.render('home', {
    layout: false,
    title: 'Hello, World!',
    body: 'This is handlebars'
  });
});

//server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
