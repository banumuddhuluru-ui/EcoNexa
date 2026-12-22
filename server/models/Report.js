import mongoose from 'mongoose';
const text = { type: String, required: true, trim: true };
export default mongoose.model('Report', new mongoose.Schema({
  area: text,
  landmark: text,
  description: { ...text, minlength: 10 },
  wasteType: { type: String, required: true, enum: ['Household', 'Plastic', 'Construction', 'Other'] },
  status: { type: String, enum: ['Reported', 'In Progress', 'Collected'], default: 'Reported' },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, default: Date.now },
  confirmed: { type: Boolean, default: false },
  reopened: { type: Number, default: 0 }
}));
