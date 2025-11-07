const mongoose = require('mongoose');
const fs = require('fs');

// Read data from JSON files instead of importing TS
const data = JSON.parse(fs.readFileSync('./src/lib/data-backup.json', 'utf8'));

// Also read the full data from data.ts by extracting the exported arrays
const tsContent = fs.readFileSync('./src/lib/data.ts', 'utf8');

// Extract artworks array from data.ts
const artworksMatch = tsContent.match(/export const artworks: Artwork\[\] = (\[[\s\S]*?\]);/);
if (artworksMatch) {
  try {
    // Simple extraction - replace the export and evaluate
    const artworksStr = artworksMatch[1].replace(/new Date\([^)]+\)/g, '"2024-01-01T00:00:00Z"');
    data.artworks = eval(artworksStr);
    console.log(`Loaded ${data.artworks.length} artworks from data.ts`);
  } catch (e) {
    console.log('Failed to extract artworks from data.ts, using backup data');
  }
}

// Import models using dynamic import for TS
async function importModels() {
  const UserModule = await import('./src/lib/models/User.ts');
  const ArtistModule = await import('./src/lib/models/Artist.ts');
  const ArtworkModule = await import('./src/lib/models/Artwork.ts');
  const BoardModule = await import('./src/lib/models/Board.ts');
  const PinModule = await import('./src/lib/models/Pin.ts');

  return {
    User: UserModule.default,
    Artist: ArtistModule.default,
    Artwork: ArtworkModule.default,
    Board: BoardModule.default,
    Pin: PinModule.default,
  };
}

async function migrateData() {
  try {
    const models = await importModels();
    const { User, Artist, Artwork, Board, Pin } = models;

    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/artgallery');
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Artist.deleteMany({});
    await Artwork.deleteMany({});
    await Board.deleteMany({});
    await Pin.deleteMany({});

    // Insert mock data
    if (data.users && data.users.length > 0) {
      await User.insertMany(data.users);
      console.log('Users migrated');
    }

    if (data.artists && data.artists.length > 0) {
      await Artist.insertMany(data.artists);
      console.log('Artists migrated');
    }

    if (data.artworks && data.artworks.length > 0) {
      await Artwork.insertMany(data.artworks);
      console.log('Artworks migrated');
    }

    if (data.boards && data.boards.length > 0) {
      await Board.insertMany(data.boards);
      console.log('Boards migrated');
    }

    if (data.pins && data.pins.length > 0) {
      await Pin.insertMany(data.pins);
      console.log('Pins migrated');
    }

    console.log('Data migration completed successfully');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await mongoose.disconnect();
  }
}

migrateData();
