const express = require('express');
const app = express();
const port = 3000;

app.use(express.json());
app.use(express.urlencoded({extended:true}));


const fs = require('fs').promises;
dataPath = './data.json'

app.get('/data',  async(req, res) => {
  try {
    const data = await fs.readFile(dataPath, 'utf8');
    const jsonData = JSON.parse(data);
    res.json(jsonData);
  } catch (error) {
    res.status(500).json({ error: 'Lỗi đọc hoặc phân tích file JSON' });
  }
});
  
  // POST /update - cập nhật nội dung trong data.json
app.post('/update', async(req, res) => {
    const newData = JSON.stringify(req.body, null, 2);

    try {
        const data =  await fs.writeFile(dataPath, newData);
        res.json({ message: 'Cập nhật thành công!' });
      } catch (error) {
        res.status(500).json({ error: 'Lỗi update file JSON' });
      }
  });


app.listen(port, ()=> {
    console.log('Server is running on port 3000');
})