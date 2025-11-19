const { error } = require('console');
const express = require('express');
const app = express();
const fs = require('fs');


app.use(express.json()); // Middleware to parse JSON request bodies

app.get('/data', (req, res) => {
        fs.readFile('data.json', 'utf8', (err, data) => {
            if (err) {
                return res.status(500).send('Error reading data file');
            }
             res.send(JSON.parse(data));
        });
    });

app.post('/update',  (req, res) => {
    const newData = req.body;

    // Validate the incoming data
    if (!newData.message || typeof newData.message !== 'string') {
        return res.status(400).json({ error: 'Invalid data'});
    }

    // Write the new data to the file

    fs.writeFile('data.json', JSON.stringify(newData, null, 2), (err) => {
        if (err) {
            return res.status(500).json({ error: 'Error writing data file'});
        }
        res.status(200).json({ message: 'Updating with a new message!' });
    });
});

app.listen(3000, () => {
    console.log('Server is running on http://localhost:3000');
});
    