import jwt from 'jsonwebtoken';
import User from './models/User.js';
export async function auth(req, res, next) {
  try {
    const { id } = jwt.verify((req.headers.authorization || '').split(' ')[1], process.env.JWT_SECRET);
    req.user = await User.findById(id).select('-password');
    if (!req.user) throw new Error();
    next();
  } catch {
    res.status(401).json({ message: 'Please log in again' });
  }
}
export const only = role => (req, res, next) =>
  req.user.role === role ? next() : res.status(403).json({ message: 'Not allowed' });
