require('dotenv').config();
const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
app.use(express.json());

const MONGO_URI = "mongodb+srv://vishnu:vishnu@cluster0.l09dhny.mongodb.net/?appName=Cluster0";
const DB_NAME = 'student_marks';

let db, students;

MongoClient.connect(MONGO_URI)
  .then((client) => {
    console.log('MongoDB connected');
    db = client.db(DB_NAME);
    students = db.collection('students');
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// CREATE student
app.post('/students', async (req, res) => {
  try {
    const result = await students.insertOne(req.body);
    return res.status(201).json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// READ all students
app.get('/students', async (req, res) => {
  try {
    const list = await students.find().toArray();
    return res.json(list);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// READ single student
app.get('/students/:id', async (req, res) => {
  try {
    const data = await students.findOne({ _id: new ObjectId(req.params.id) });
    if (!data) return res.status(404).json({ error: 'Student not found' });
    return res.json(data);
  } catch (err) {
    console.error(err);
    return res.status(400).json({ error: 'Invalid ID' });
  }
});

// UPDATE student
app.put('/students/:id', async (req, res) => {
  try {
    const result = await students.findOneAndUpdate(
      { _id: new ObjectId(req.params.id) },
      { $set: req.body },
      { returnDocument: 'after' }
    );
    if (!result.value) return res.status(404).json({ error: 'Student not found' });
    return res.json(result.value);
  } catch (err) {
    console.error(err);
    return res.status(400).json({ error: 'Invalid ID' });
  }
});

// DELETE student
app.delete('/students/:id', async (req, res) => {
  try {
    const result = await students.deleteOne({ _id: new ObjectId(req.params.id) });
    if (result.deletedCount === 0) return res.status(404).json({ error: 'Student not found' });
    return res.json({ message: 'Student deleted' });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ error: 'Invalid ID' });
  }
});

// Healthcheck
app.get('/', (req, res) => res.send('Student API running'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));