// Server-only functions using MongoDB
import connectToDatabase from './mongodb';
import UserModel from './models/User';
import ArtistModel from './models/Artist';
import ArtworkModel from './models/Artwork';
import BoardModel from './models/Board';
import PinModel from './models/Pin';
import CartModel from './models/Cart';

export async function getAllArtists(): Promise<Artist[]> {
  await connectToDatabase();
  const artists = await ArtistModel.find({});
  return artists.map(artist => ({
    id: artist.id,
    name: artist.name,
    bio: artist.bio,
    avatarId: artist.avatarId,
  }));
}

export async function getArtistById(id: string): Promise<Artist | null> {
  await connectToDatabase();
  const artist = await ArtistModel.findOne({ id });
  return artist ? {
    id: artist.id,
    name: artist.name,
    bio: artist.bio,
    avatarId: artist.avatarId,
  } : null;
}

export async function getArtworkById(id: string): Promise<Artwork | null> {
  await connectToDatabase();
  const artwork = await ArtworkModel.findOne({ id });
  return artwork ? {
    id: artwork.id,
    title: artwork.title,
    artistId: artwork.artistId,
    description: artwork.description,
    price: artwork.price,
    category: artwork.category,
    imageId: artwork.imageId,
    biddingEnabled: artwork.biddingEnabled,
    startPrice: artwork.startPrice,
    currentBid: artwork.currentBid,
    auctionEndDate: artwork.auctionEndDate,
    bids: artwork.bids,
  } : null;
}

export async function getArtworksByArtist(artistId: string): Promise<Artwork[]> {
  await connectToDatabase();
  const artworks = await ArtworkModel.find({ artistId });
  return artworks.map(artwork => ({
    id: artwork._id.toString(),
    title: artwork.title,
    artistId: artwork.artistId,
    description: artwork.description,
    price: artwork.price,
    category: artwork.category,
    imageId: artwork.imageId,
    biddingEnabled: artwork.biddingEnabled,
    startPrice: artwork.startPrice,
    currentBid: artwork.currentBid,
    auctionEndDate: artwork.auctionEndDate,
    bids: artwork.bids,
  }));
}

export async function getUserById(id: string): Promise<User | null> {
  await connectToDatabase();
  const user = await UserModel.findOne({ id });
  return user ? {
    id: user.id,
    name: user.name,
    email: user.email,
    password: user.password,
    role: user.role,
    avatarId: user.avatarId,
    bio: user.bio,
    joinedDate: user.joinedDate,
  } : null;
}

export async function getBoardsByUser(userId: string): Promise<Board[]> {
  await connectToDatabase();
  const boards = await BoardModel.find({ userId });
  return boards.map(board => ({
    id: board._id.toString(),
    userId: board.userId,
    name: board.name,
    description: board.description,
    coverImageId: board.coverImageId,
    isPublic: board.isPublic,
    createdAt: board.createdAt.toISOString(),
    updatedAt: board.updatedAt.toISOString(),
  }));
}

export async function getBoardById(id: string): Promise<Board | null> {
  await connectToDatabase();
  const board = await BoardModel.findById(id);
  return board ? {
    id: board._id.toString(),
    userId: board.userId,
    name: board.name,
    description: board.description,
    coverImageId: board.coverImageId,
    isPublic: board.isPublic,
    createdAt: board.createdAt.toISOString(),
    updatedAt: board.updatedAt.toISOString(),
  } : null;
}

export async function getPinsByBoard(boardId: string): Promise<Pin[]> {
  await connectToDatabase();
  const pins = await PinModel.find({ boardId });
  return pins.map(pin => ({
    id: pin._id.toString(),
    userId: pin.userId,
    artworkId: pin.artworkId,
    boardId: pin.boardId,
    note: pin.note,
    pinnedAt: pin.pinnedAt.toISOString(),
  }));
}

export async function getPinsByUser(userId: string): Promise<Pin[]> {
  await connectToDatabase();
  const pins = await PinModel.find({ userId });
  return pins.map(pin => ({
    id: pin._id.toString(),
    userId: pin.userId,
    artworkId: pin.artworkId,
    boardId: pin.boardId,
    note: pin.note,
    pinnedAt: pin.pinnedAt.toISOString(),
  }));
}

export async function getPublicBoards(): Promise<Board[]> {
  await connectToDatabase();
  const boards = await BoardModel.find({ isPublic: true });
  return boards.map(board => ({
    id: board._id.toString(),
    userId: board.userId,
    name: board.name,
    description: board.description,
    coverImageId: board.coverImageId,
    isPublic: board.isPublic,
    createdAt: board.createdAt.toISOString(),
    updatedAt: board.updatedAt.toISOString(),
  }));
}

export async function getCartByUserId(userId: string): Promise<Cart | null> {
  await connectToDatabase();
  const cart = await CartModel.findOne({ userId });
  return cart ? {
    id: cart._id.toString(),
    userId: cart.userId,
    items: cart.items.map(item => ({
      id: item._id.toString(),
      artworkId: item.artworkId,
      quantity: item.quantity,
      addedAt: item.addedAt.toISOString(),
    })),
    createdAt: cart.createdAt.toISOString(),
    updatedAt: cart.updatedAt.toISOString(),
  } : null;
}

export async function addItemToCart(userId: string, artworkId: string, quantity: number = 1): Promise<Cart> {
  await connectToDatabase();
  let cart = await CartModel.findOne({ userId });

  if (!cart) {
    cart = new CartModel({
      userId,
      items: [],
    });
  }

  const existingItem = cart.items.find(item => item.artworkId === artworkId);
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.items.push({
      artworkId,
      quantity,
      addedAt: new Date(),
    });
  }

  cart.updatedAt = new Date();
  await cart.save();

  return {
    id: cart._id.toString(),
    userId: cart.userId,
    items: cart.items.map(item => ({
      id: item._id.toString(),
      artworkId: item.artworkId,
      quantity: item.quantity,
      addedAt: item.addedAt.toISOString(),
    })),
    createdAt: cart.createdAt.toISOString(),
    updatedAt: cart.updatedAt.toISOString(),
  };
}

export async function removeItemFromCart(userId: string, cartItemId: string): Promise<Cart | null> {
  await connectToDatabase();
  const cart = await CartModel.findOne({ userId });
  if (!cart) return null;

  cart.items = cart.items.filter(item => item._id.toString() !== cartItemId);
  cart.updatedAt = new Date();
  await cart.save();

  return {
    id: cart._id.toString(),
    userId: cart.userId,
    items: cart.items.map(item => ({
      id: item._id.toString(),
      artworkId: item.artworkId,
      quantity: item.quantity,
      addedAt: item.addedAt.toISOString(),
    })),
    createdAt: cart.createdAt.toISOString(),
    updatedAt: cart.updatedAt.toISOString(),
  };
}

export async function updateCartItemQuantity(userId: string, cartItemId: string, quantity: number): Promise<Cart | null> {
  await connectToDatabase();
  const cart = await CartModel.findOne({ userId });
  if (!cart) return null;

  const item = cart.items.id(cartItemId);
  if (item) {
    item.quantity = quantity;
    cart.updatedAt = new Date();
    await cart.save();
  }

  return {
    id: cart._id.toString(),
    userId: cart.userId,
    items: cart.items.map(item => ({
      id: item._id.toString(),
      artworkId: item.artworkId,
      quantity: item.quantity,
      addedAt: item.addedAt.toISOString(),
    })),
    createdAt: cart.createdAt.toISOString(),
    updatedAt: cart.updatedAt.toISOString(),
  };
}

export async function clearCart(userId: string): Promise<Cart | null> {
  await connectToDatabase();
  const cart = await CartModel.findOne({ userId });
  if (!cart) return null;

  cart.items = [];
  cart.updatedAt = new Date();
  await cart.save();

  return {
    id: cart._id.toString(),
    userId: cart.userId,
    items: cart.items.map(item => ({
      id: item._id.toString(),
      artworkId: item.artworkId,
      quantity: item.quantity,
      addedAt: item.addedAt.toISOString(),
    })),
    createdAt: cart.createdAt.toISOString(),
    updatedAt: cart.updatedAt.toISOString(),
  };
}

// Import interfaces from data.ts
import type { Artist, Artwork, User, Board, Pin, Cart, CartItem } from './data';
