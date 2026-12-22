import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';

await mongoose.connect(process.env.MONGO_URI);
for (const [name, email, pass, role] of [
  ['Admin', process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD, 'admin'],
  ['Demo User', 'user@econexa.test', process.env.DEMO_PASSWORD, 'user']
]) {
  await User.findOneAndUpdate({ email }, { name, email, role, password: await bcrypt.hash(pass, 10) }, { upsert: true });
  console.log('Ready:', email);
}
await mongoose.disconnect();
