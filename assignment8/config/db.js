const { MongoClient } = require('mongodb');
require('dotenv').config();

let client;
let db;

async function connectDB() {
  if (!client) {
    client = new MongoClient(process.env.MONGO_URI);
    await client.connect();
    db = client.db(process.env.DB_NAME || 'assignment8');
    console.log(`Connected to MongoDB database: ${db.databaseName}`);
  }
  return db;
}

module.exports = { connectDB, getDB: () => db };