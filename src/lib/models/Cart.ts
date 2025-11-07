import mongoose, { Schema, Document } from 'mongoose';

export interface ICartItem extends Document {
  id: string;
  artworkId: string;
  quantity: number;
  addedAt: string;
}

export interface ICart extends Document {
  id: string;
  userId: string;
  items: ICartItem[];
  createdAt: string;
  updatedAt: string;
}

const CartItemSchema: Schema = new Schema({
  id: { type: String, required: true },
  artworkId: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  addedAt: { type: String, required: true },
});

const CartSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  items: [CartItemSchema],
  createdAt: { type: String, required: true },
  updatedAt: { type: String, required: true },
});

export default mongoose.models.Cart || mongoose.model<ICart>('Cart', CartSchema);
