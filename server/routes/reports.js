import { Router } from 'express';
import Report from '../models/Report.js';
import { auth, only } from '../auth.js';
const router = Router();
router.use(auth);
const pick = b => Object.fromEntries(['area', 'landmark', 'description', 'wasteType']
  .filter(k => b?.[k] !== undefined).map(k => [k, b[k]]));
const gone = res => res.status(404).json({ message: 'Report not found or cannot be changed' });

router.post('/', only('user'), async (req, res) =>
  res.status(201).json(await Report.create({ ...pick(req.body), reportedBy: req.user._id })));

router.get('/', async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { reportedBy: req.user._id };
  res.json(await Report.find(filter).populate('reportedBy', 'name').sort('-date'));
});

// Places reported 2 or more times in the last 30 days
router.get('/repeats', only('admin'), async (req, res) => {
  res.json(await Report.aggregate([
    { $match: { date: { $gte: new Date(Date.now() - 30 * 864e5) } } },
    { $group: { _id: { area: '$area', landmark: { $toLower: '$landmark' } }, count: { $sum: 1 } } },
    { $match: { count: { $gte: 2 } } },
    { $sort: { count: -1 } }
  ]));
});

router.put('/:id', only('user'), async (req, res) => {
  const r = await Report.findOneAndUpdate(
    { _id: req.params.id, reportedBy: req.user._id, status: 'Reported' },
    pick(req.body), { new: true, runValidators: true });
  r ? res.json(r) : gone(res);
});

router.patch('/:id/status', only('admin'), async (req, res) => {
  const previous = { 'In Progress': 'Reported', Collected: 'In Progress' }[req.body?.status];
  const r = previous && await Report.findOneAndUpdate(
    { _id: req.params.id, status: previous }, { status: req.body.status }, { new: true });
  r ? res.json(r) : res.status(400).json({ message: 'Invalid status change' });
});

router.patch('/:id/verify', only('user'), async (req, res) => {
  const update = req.body?.clean === true ? { confirmed: true } : { status: 'Reported', $inc: { reopened: 1 } };
  const r = await Report.findOneAndUpdate(
    { _id: req.params.id, reportedBy: req.user._id, status: 'Collected', confirmed: false }, update, { new: true });
  r ? res.json(r) : gone(res);
});

router.delete('/:id', async (req, res) => {
  const filter = { _id: req.params.id };
  if (req.user.role !== 'admin') Object.assign(filter, { reportedBy: req.user._id, status: 'Reported' });
  (await Report.findOneAndDelete(filter)) ? res.json({ message: 'Deleted' }) : gone(res);
});
export default router;
