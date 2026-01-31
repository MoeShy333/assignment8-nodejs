const express = require('express');
const router = express.Router();
const { getDB } = require('../config/db');
const { ObjectId } = require('mongodb');

router.post('/', async (req, res) => {
  try {
    const db = getDB();
    const book = {
      title: 'Book1',
      author: 'Ali',
      year: 1997,
      genres: ['Fantasy', 'Adventure']
    };
    const result = await db.collection('books').insertOne(book);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/batch', async (req, res) => {
  try {
    const db = getDB();
    const books = [
      { title: 'Future', author: 'George Orwell', year: 2020, genres: ['Science Fiction'] },
      { title: 'To Kill a Mockingbird', author: 'Harper Lee', year: 1960, genres: ['Classic', 'Fiction'] },
      { title: 'Brave New World', author: 'Aldous Huxley', year: 2006, genres: ['Dystopian', 'Science Fiction'] }
    ];
    const result = await db.collection('books').insertMany(books);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/logs', async (req, res) => {
  try {
    const db = getDB();
    
    const book = await db.collection('books').findOne({ title: 'Future' });
    if (!book) return res.status(400).json({ error: 'Book Future not found' });

    const result = await db.collection('logs').insertMany([
      { action: 'borrowed', book_id: book._id },
      { action: 'returned', book_id: book._id }
    ]);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch('/:title', async (req, res) => {
  try {
    const db = getDB();
    const result = await db.collection('books').updateOne(
      { title: req.params.title },
      { $set: { year: 2022 } }
    );
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/title', async (req, res) => {
  try {
    const db = getDB();
    const book = await db.collection('books').findOne({ title: req.query.title });
    res.json(book);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/year', async (req, res) => {
  try {
    const db = getDB();
    const from = parseInt(req.query.from);
    const to = parseInt(req.query.to);
    const books = await db.collection('books')
      .find({ year: { $gte: from, $lte: to } })
      .toArray();
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/genre', async (req, res) => {
  try {
    const db = getDB();
    const books = await db.collection('books')
      .find({ genres: req.query.genre })
      .toArray();
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/skip-limit', async (req, res) => {
  try {
    const db = getDB();
    const books = await db.collection('books')
      .find({})
      .sort({ year: -1 })
      .skip(2)
      .limit(3)
      .toArray();
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/year-integer', async (req, res) => {
  try {
    const db = getDB();
    const books = await db.collection('books')
      .find({ year: { $type: 'number' } })
      .toArray();
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/exclude-genres', async (req, res) => {
  try {
    const db = getDB();
    const books = await db.collection('books')
      .find({ genres: { $nin: ['Horror', 'Science Fiction'] } })
      .toArray();
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/before-year', async (req, res) => {
  try {
    const db = getDB();
    const year = parseInt(req.query.year);
    const result = await db.collection('books')
      .deleteMany({ year: { $lt: year } });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/aggregate1', async (req, res) => {
  try {
    const db = getDB();
    const result = await db.collection('books').aggregate([
      { $match: { year: { $gt: 2000 } } },
      { $sort: { year: -1 } }
    ]).toArray();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/aggregate2', async (req, res) => {
  try {
    const db = getDB();
    const result = await db.collection('books').aggregate([
      { $match: { year: { $gt: 2000 } } },
      { $project: { title: 1, author: 1, year: 1, _id: 0 } }
    ]).toArray();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/aggregate3', async (req, res) => {
  try {
    const db = getDB();
    const result = await db.collection('books').aggregate([
      { $unwind: '$genres' }
    ]).toArray();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/aggregate4', async (req, res) => {
  try {
    const db = getDB();
    const result = await db.collection('logs').aggregate([
      {
        $lookup: {
          from: 'books',
          localField: 'book_id',
          foreignField: '_id',
          as: 'book_details'
        }
      }
    ]).toArray();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;