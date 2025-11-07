import mongoose, { Schema, Document } from 'mongoose';

export interface IPin extends Document {
  id: string;
  userId: string;
  artworkId: string;
  boardId: string;
  note?: string;
  pinnedAt: string;
}

const PinSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  artworkId: { type: String, required: true },
  boardId: { type: String, required: true },
  note: { type: String },
  pinnedAt: { type: String, required: true },
});

export default mongoose.models.Pin || mongoose.model<IPin>('Pin', PinSchema);
