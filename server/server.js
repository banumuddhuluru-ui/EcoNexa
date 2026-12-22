import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import reportRoutes from './routes/reports.js';
import Report from './models/Report.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/reports', reportRoutes);

// Public numbers for the home page and awards (last 6 months, first names only)
app.get('/api/public', async (req, res) => {
  const since = new Date(Date.now() - 182 * 864e5);
  const list = await Report.find({ date: { $gte: since } }).populate('reportedBy', 'name');
  const people = {}, areas = {};
  for (const r of list) {
    areas[r.area] ??= { name: r.area, total: 0, done: 0 };
    areas[r.area].total++;
    if (r.status !== 'Collected') continue;
    areas[r.area].done++;
    if (r.reportedBy) {
      people[r.reportedBy._id] ??= { name: r.reportedBy.name.split(' ')[0], done: 0 };
      people[r.reportedBy._id].done++;
    }
  }
  res.json({
    total: list.length,
    collected: list.filter(r => r.status === 'Collected').length,
    heroes: Object.values(people).sort((a, b) => b.done - a.done).slice(0, 3),
    areas: Object.values(areas).map(a => ({ name: a.name, score: Math.round(a.done * 100 / a.total) }))
      .sort((a, b) => b.score - a.score).slice(0, 5)
  });
});

app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(400).json({ message: 'Email already registered' });
  if (err.name === 'ValidationError' || err.name === 'CastError') return res.status(400).json({ message: err.message });
  console.error(err);
  res.status(err.status || 500).json({ message: 'Something went wrong' });
});

await mongoose.connect(process.env.MONGO_URI);

console.log('MongoDB Connected!');
console.log('Connection state:', mongoose.connection.readyState);

app.listen(process.env.PORT || 5000, () => {
  console.log('Server running');
});