const mongoose = require('mongoose');
const fs = require('fs');

// Read the full data from data.ts
const tsContent = fs.readFileSync('./src/lib/data.ts', 'utf8');

// Extract artworks array from data.ts using index-based approach
const start = tsContent.indexOf('export const artworks:');
const end = tsContent.indexOf('];', start) + 2;
const artworksSection = tsContent.substring(start, end);

let artworks = [];

if (artworksSection) {
  try {
    // Extract just the array part
    const arrayStart = artworksSection.indexOf('[');
    const arrayEnd = artworksSection.lastIndexOf(']') + 1;
    let artworksStr = artworksSection.substring(arrayStart, arrayEnd);

    // Replace Date constructors with strings
    artworksStr = artworksStr.replace(/new Date\([^)]+\)/g, '"2024-01-01T00:00:00Z"');

    // Remove trailing commas before closing brackets/braces
    artworksStr = artworksStr.replace(/,(\s*[}\]])/g, '$1');

    // Wrap in parentheses to make it a valid expression
    artworksStr = '(' + artworksStr + ')';

    // Evaluate the array
    artworks = eval(artworksStr);
    console.log(`Extracted ${artworks.length} artworks from data.ts`);
  } catch (e) {
    console.error('Failed to extract artworks:', e.message);
    console.error('Section preview:', artworksSection.slice(-200));
    process.exit(1);
  }
} else {
  console.error('Could not find artworks section in data.ts');
  process.exit(1);
}

// Import the Artwork model
async function updateArtworks() {
  try {
    const ArtworkModule = await import('./src/lib/models/Artwork.ts');
    const Artwork = ArtworkModule.default;

    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/artgallery');
    console.log('Connected to MongoDB');

    // Clear existing artworks
    await Artwork.deleteMany({});
    console.log('Cleared existing artworks');

    // Insert all artworks
    if (artworks.length > 0) {
      await Artwork.insertMany(artworks);
      console.log(`Inserted ${artworks.length} artworks`);
    }

    console.log('Artworks update completed successfully');
  } catch (error) {
    console.error('Update failed:', error);
  } finally {
    await mongoose.disconnect();
  }
}

updateArtworks();
