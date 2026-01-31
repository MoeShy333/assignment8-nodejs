const express = require('express');
const router = express.Router();
const { getDB } = require('../config/db');
const { ObjectId } = require('mongodb');

router.post('/books', async (req, res) => {
  try {
    const db = getDB();
    await db.createCollection('books', {
      validator: {
        $jsonSchema: {
          bsonType: 'object',
          required: ['title'],
          properties: {
            title: {
              bsonType: 'string',
              minLength: 1,
              description: 'Title must be a non-empty string'
            }
          }
        }
      }
    });
    res.json({ ok: 1 });
  } catch (error) {
    if (error.codeName === 'NamespaceExists') {
      res.json({ ok: 1, message: 'Collection already exists' });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

router.post('/authors', async (req, res) => {
  try {
    const db = getDB();
    const result = await db.collection('authors').insertOne({
      name: 'Author1',
      nationality: 'British'
    });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/logs/capped', async (req, res) => {
  try {
    const db = getDB();
    await db.createCollection('logs', {
      capped: true,
      size: 1024 * 1024 
    });
    res.json({ ok: 1 });
  } catch (error) {
    if (error.codeName === 'NamespaceExists') res.json({ ok: 1 });
    else res.status(500).json({ error: error.message });
  }
});

router.post('/books/index', async (req, res) => {
  try {
    const db = getDB();
    const indexName = await db.collection('books').createIndex({ title: 1 });
    res.json({ [indexName]: 1 });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;