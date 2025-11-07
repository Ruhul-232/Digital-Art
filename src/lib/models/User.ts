import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['artist', 'buyer'], required: true },
  avatarId: { type: String, required: true },
  bio: { type: String },
  joinedDate: { type: String, required: true },
}, {
  timestamps: true,
});

export default mongoose.models.User || mongoose.model('User', UserSchema);
