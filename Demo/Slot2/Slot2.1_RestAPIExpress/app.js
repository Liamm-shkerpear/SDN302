const express = require('express');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());

let items = [
    { id: 1, name: 'Item 1', description: 'Description of Item 1', prices: 1000 , quantity: 10 },
    { id: 2, name: 'Item 2', description: 'Description of Item 2', prices: 1000 , quantity: 10 },
    { id: 3, name: 'Item 3', description: 'Description of Item 3', prices: 1000 , quantity: 10 },
    { id: 4, name: 'Item 4', description: 'Description of Item 4', prices: 1000 , quantity: 10 }
];

// Lấy danh sách items (GET)
app.get('/api/items', (req, res) => {
    res.json(items);
});

// Lấy chi tiết một item (GET)
app.get('/api/items/:id', (req, res) => {
    const item = items.find(i => i.id === parseInt(req.params.id));
    if (item) {
        res.json(item);
    } else {
        res.status(404).json({ message: 'Item not found' });
    }
});

// Tạo mới item (POST)
app.post('/api/items', (req, res) => {
    const newItem = { id: items.length + 1, ...req.body }; //item.length + 1 để đảm bao id duy nhất
    items.push(newItem);
    res.status(201).json(newItem);
});

// Cập nhật item (PUT)
app.put('/api/items/:id', (req, res) => {
    const itemIndex = items.findIndex(i => i.id === parseInt(req.params.id));
    if (itemIndex !== -1) {
        items[itemIndex] = { id: parseInt(req.params.id), ...req.body };
        res.json(items[itemIndex]);
    } else {
        res.status(404).json({ message: 'Item not found' });
    }
});

// Xóa item (DELETE)
app.delete('/api/items/:id', (req, res) => {
    const itemIndex = items.findIndex(i => i.id === parseInt(req.params.id));
    if (itemIndex !== -1) {
        items.splice(itemIndex, 1); //xóa id
        res.status(204).send();
    } else {
        res.status(404).json({ message: 'Item not found' });
    }
});

// Tính tổng tiền (CALCULATE)
app.get('/api/calculate', (req, res) => {
    const results = items.map(item => {
    price = parseInt(item.prices);
    quantity = parseInt(item.quantity);
    totalPrice = price * quantity;
    
    return {
        ...item,
        totalPrice: totalPrice
    };   
    })
    res.json(results); 
});

const port = 3000;
app.listen(port, () => {
    console.log(`API server is running at http://localhost:${port}`);
});
