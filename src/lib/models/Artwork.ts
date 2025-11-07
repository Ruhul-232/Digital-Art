import mongoose from 'mongoose';

const BidSchema = new mongoose.Schema({
  id: { type: String, required: true },
  artworkId: { type: String, required: true },
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  userAvatarId: { type: String, required: true },
  amount: { type: Number, required: true },
  timestamp: { type: String, required: true },
});

const ArtworkSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  artistId: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: {
    type: String,
    enum: ['Abstract', 'Portrait', 'Landscape', 'Digital', 'Surrealism'],
    required: true
  },
  imageId: { type: String, required: true },
  biddingEnabled: { type: Boolean, default: false },
  startPrice: { type: Number },
  currentBid: { type: Number },
  auctionEndDate: { type: String },
  bids: [BidSchema],
}, {
  timestamps: true,
});

export default mongoose.models.Artwork || mongoose.model('Artwork', ArtworkSchema);
