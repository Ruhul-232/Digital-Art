import mongoose, { Schema, Document } from 'mongoose';

export interface IBoard extends Document {
  id: string;
  userId: string;
  name: string;
  description?: string;
  coverImageId?: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

const BoardSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  name: { type: String, required: true },
  description: { type: String },
  coverImageId: { type: String },
  isPublic: { type: Boolean, default: false },
  createdAt: { type: String, required: true },
  updatedAt: { type: String, required: true },
});

export default mongoose.models.Board || mongoose.model<IBoard>('Board', BoardSchema);
