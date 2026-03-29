const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Setup folders
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)){
    fs.mkdirSync(uploadDir);
}
app.use('/uploads', express.static(uploadDir));

// Setup SQLite
const db = new Database('database.db');
db.exec(`
  CREATE TABLE IF NOT EXISTS songs (
    id TEXT PRIMARY KEY,
    title TEXT,
    artist TEXT,
    url TEXT,
    cover TEXT
  )
`);

// Setup Multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + ext)
  }
});

const upload = multer({ storage: storage });

// API Routes

app.get('/api/songs', (req, res) => {
  const songs = db.prepare('SELECT * FROM songs').all();
  res.json(songs);
});

// We accept two files: 'audio' and 'cover'
app.post('/api/songs', upload.fields([{ name: 'audio', maxCount: 1 }, { name: 'cover', maxCount: 1 }]), (req, res) => {
  try {
    const { title, artist } = req.body;
    
    if (!title || !req.files['audio']) {
      return res.status(400).json({ error: 'Title and audio file are required' });
    }

    const audioFile = req.files['audio'][0];
    const url = '/uploads/' + audioFile.filename;

    let cover = null;
    if (req.files['cover']) {
      cover = '/uploads/' + req.files['cover'][0].filename;
    } else {
      cover = 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60';
    }

    const song = {
      id: Date.now().toString(),
      title,
      artist: artist || 'Unknown Artist',
      url,
      cover
    };

    const stmt = db.prepare('INSERT INTO songs (id, title, artist, url, cover) VALUES (@id, @title, @artist, @url, @cover)');
    stmt.run(song);

    res.json(song);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.delete('/api/songs/:id', (req, res) => {
  const { id } = req.params;
  
  // 1. Find the song to get the file URLs
  const song = db.prepare('SELECT url, cover FROM songs WHERE id = ?').get(id);
  
  if (song) {
    // Helper to delete locally hosted files
    const deleteLocalFile = (fileUrl) => {
      if (fileUrl && fileUrl.includes('/uploads/')) {
        const filename = fileUrl.split('/uploads/')[1];
        const filePath = path.join(__dirname, 'uploads', filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
    };

    deleteLocalFile(song.url);
    deleteLocalFile(song.cover);
  }

  // 2. Delete from DB
  const stmt = db.prepare('DELETE FROM songs WHERE id = ?');
  stmt.run(id);
  
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
