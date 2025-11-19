const express = require("express");
const exphbs = require("express-handlebars");
const fs = require("fs");
const path = require("path");

const app = express();

// Cấu hình Handlebars và helper
const hbs = exphbs.create({
  helpers: {
    formatPrice: (price) => {
      return `$${parseFloat(price).toFixed(2)}`; // Định dạng giá thành tiền tệ
    },
  },
});

app.engine("handlebars", hbs.engine);
app.set("view engine", "handlebars");
app.set("views", "./views");

// Route chính: Hiển thị danh sách sản phẩm
//Write a unit test for GET /users API using Mocha and Chai
//Write a unit test for GET /users API using Mocha and Chai

app.get("/", (req, res) => {
  fs.readFile(path.join(__dirname, "data.json"), "utf-8", (err, data) => {
    if (err) {
      console.error("Error reading data:", err);
      return res.status(500).send("Internal Server Error");
    }

    const products = JSON.parse(data);
    res.render("products", { title: "Product List", products });
  });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
