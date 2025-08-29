const express = require('express');
const { MongoClient } = require('mongodb');

const app = express();
const url = 'mongodb://localhost:27017/'; // Changed from 'localhost' to '127.0.0.1'
const dbName = 'url-shortener';

// CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

app.use(express.json());

function generateShortCode() {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let shortCode = '';
  for (let i = 0; i < 6; i++) {
    shortCode += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return shortCode;
}

async function startServer() {
  try {
    // Connect to MongoDB
    const client = await MongoClient.connect(url, { useUnifiedTopology: true });
    console.log('✅ Connected to MongoDB');

    const db = client.db(dbName);
    const collection = db.collection('urls');

    // POST /shorten - create short URL
    app.post('/shorten', async (req, res) => {
      const longUrl = req.body.longUrl;

      if (!longUrl) {
        return res.status(400).json({ message: 'longUrl is required' });
      }

      const shortCode = generateShortCode();

      try {
        await collection.insertOne({ shortCode, longUrl });
        res.json({ shortUrl: `http://localhost:3000/${shortCode}` });
      } catch (err) {
        console.error('❌ Error inserting URL:', err);
        res.status(500).json({ message: 'Internal server error' });
      }
    });

    // GET /:shortCode - redirect to original URL
    app.get('/:shortCode', async (req, res) => {
      const shortCode = req.params.shortCode;

      try {
        const result = await collection.findOne({ shortCode });

        if (!result) {
          return res.status(404).json({ message: 'Short URL not found' });
        }

        res.redirect(result.longUrl);
      } catch (err) {
        console.error('❌ Error retrieving short URL:', err);
        res.status(500).json({ message: 'Internal server error' });
      }
    });

    // Start the server after successful DB connection
    app.listen(3000, () => {
      console.log('🚀 Server is running on http://localhost:3000');
    });

  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
  }
}

// Start everything
startServer();
