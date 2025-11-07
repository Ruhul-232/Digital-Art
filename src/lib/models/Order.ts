import mongoose from 'mongoose';

const OrderItemSchema = new mongoose.Schema({
  id: { type: String, required: true },
  artworkId: { type: String, required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  title: { type: String, required: true },
  artistId: { type: String, required: true },
});

const AddressSchema = new mongoose.Schema({
  id: { type: String, required: true },
  userId: { type: String, required: true },
  type: { type: String, enum: ['home', 'work', 'other'], required: true },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String },
  addressLine1: { type: String, required: true },
  addressLine2: { type: String },
  city: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  country: { type: String, required: true },
  isDefault: { type: Boolean, default: false },
  createdAt: { type: String, required: true },
  updatedAt: { type: String, required: true },
});

const OrderSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  items: [OrderItemSchema],
  subtotal: { type: Number, required: true },
  tax: { type: Number, required: true },
  shipping: { type: Number, required: true },
  discount: { type: Number, required: true },
  total: { type: Number, required: true },
  currency: { type: String, required: true },
  status: {
    type: String,
    enum: ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'],
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    required: true
  },
  paymentMethod: { type: String, required: true },
  shippingAddress: AddressSchema,
  billingAddress: AddressSchema,
  orderDate: { type: String, required: true },
  estimatedDelivery: { type: String },
  actualDelivery: { type: String },
  trackingNumber: { type: String },
  notes: { type: String },
  createdAt: { type: String, required: true },
  updatedAt: { type: String, required: true },
}, {
  timestamps: true,
});

export default mongoose.models.Order || mongoose.model('Order', OrderSchema);
