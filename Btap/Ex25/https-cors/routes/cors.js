const express = require('express');
const cors = require('cors');
const app = express();

const whitelist = ['http://localhost:3000', 'https://localhost:3443', 'http://localhost:4200']; // Thêm các domain được phép
var corsOptionsDelegate = (req, callback) => {
    var corsOptions;
    console.log(req.header('Origin'));
    if (whitelist.indexOf(req.header('Origin')) !== -1) {
        corsOptions = { origin: true};
    } 
    else {
        corsOptions = { origin: false}; // Không cho phép truy cập từ domain khác
    }
    callback(null, corsOptions); // callback expects two parameters: error and options
};

exports.cors = cors();
exports.corsWithOptions = cors(corsOptionsDelegate);