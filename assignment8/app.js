const express = require('express');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();

  const collectionRoutes = require('./routes/collectionRoutes');
  const bookRoutes       = require('./routes/bookRoutes');

  app.use('/collection', collectionRoutes);
  app.use('/books', require('./routes/bookRoutes'));
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);