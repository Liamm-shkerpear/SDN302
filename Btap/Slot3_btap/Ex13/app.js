const express = require('express');
const app = express();
const path = require('path');
const cookieParser = require('cookie-parser');
var logger = require('morgan');

const MongoClient = require('mongodb').MongoClient;
const dboper = require('./operation'); // Gọi file operations.js

const url = 'mongodb://localhost:27017';
const dbname = 'newspapers'; // Tên database của bạn

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

async function main() {
    const client = await MongoClient.connect(url);
    console.log('Connected correctly to server');
    const db = client.db(dbname);

    try {
        // Insert
        const insertResult = await dboper.insertDocument(db, { title: "Exploring the Hidden Gems of Paris", author: "Jane Doe" }, "articles");

        // Find
        let docs = await dboper.findDocuments(db, "articles");
        console.log("Found Documents:\n", docs);

        // Update
        const updateResult = await dboper.updateDocument(db, { title: "Exploring the Hidden Gems of Paris" }, { content: "Paris is known for its ..." }, "articles");

        // Find Updated
        docs = await dboper.findDocuments(db, "articles");
        console.log("Found Updated Documents:\n", docs);

        // Delete
        const deleteResult = await dboper.removeDocument(db, { title: "Exploring the Hidden Gems of Paris" }, "articles");

        // Find After Delete
        docs = await dboper.findDocuments(db, "articles");
        console.log("Documents after delete:\n", docs);

    } catch (err) {
        console.error(err);
    } finally {
        client.close();
    }
}

main().catch(console.error);