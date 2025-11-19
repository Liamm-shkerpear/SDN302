const express = require('express');
const bodyParser = require('body-parser');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadRouter = express.Router();
uploadRouter.use(bodyParser.json());


const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/images'); 
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname); 
  }
});


const imageFileFilter = (req, file, cb) => {
  if (!file.originalname.match(/\.(jpg|jpeg|png|gif)$/)) {
    return cb(new Error('You can upload only image files!'), false);
  }
  cb(null, true);
};


const upload = multer({
  storage: storage,
  fileFilter: imageFileFilter
});



uploadRouter.route('/')
  .get((req, res) => {
    res.statusCode = 403;
    res.end('GET operation not supported on /imageUpload');
  })
  .post(upload.single('imageFile'), async (req, res) => {
    res.status(200).json(req.file);
  })
  .put((req, res) => {
    res.status(403).end('PUT operation not supported on /imageUpload');
  })
  .delete((req, res) => {
    res.status(403).end('DELETE operation not supported on /imageUpload');
  });



uploadRouter.get('/download', async (req, res) => {
  const filePath = req.query.filePath;

  if (!filePath) {
    return res.status(400).send({ message: 'Missing filePath parameter.' });
  }

  const safePath = path.resolve('./public/images', filePath);

  if (!safePath.startsWith(path.resolve('public/images'))) {
    return res.status(403).send({ message: 'Invalid file path.' });
  }

  fs.exists(safePath, (exists) => {
    if (!exists) {
      return res.status(404).send({ message: 'File does not exist.' });
    }

    res.download(safePath, (err) => {
      if (err) {
        console.error('Download error:', err);
        return res.status(500).send({ message: 'Could not download the file.' });
      }
    });
  });
});

module.exports = uploadRouter;
