
const express = require('express');
const multer = require('multer');
const axios = require('axios');
const fs = require('fs');

const app = express();
const upload = multer({ dest: 'uploads/' });

let accessToken = process.env.ACCESS_TOKEN; // use env var for security

app.post('/upload', upload.single('data'), async (req, res) => {
  try {
    const { caption, hashtag } = req.body;
    const videoPath = req.file.path;

    // Step 1: Init upload
    const initRes = await axios.post(
      'https://open.tiktokapis.com/v2/post/publish/video/init/',
      {},
      {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    const { upload_url, video_id } = initRes.data.data;

    // Step 2: Upload video file
    const videoData = fs.readFileSync(videoPath);
    await axios.put(upload_url, videoData, {
      headers: { 'Content-Type': 'application/octet-stream' }
    });

    // Step 3: Confirm publish (goes to inbox)
    await axios.post(
      'https://open.tiktokapis.com/v2/post/publish/video/complete/',
      {
        video_id,
        text: `${caption} ${hashtag}`
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    fs.unlinkSync(videoPath); // clean up
    res.status(200).json({ message: 'Upload complete' });
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: 'Upload failed' });
  }
});

app.listen(3000, () => {
  console.log('TikTok backend server running on http://localhost:3000');
});
