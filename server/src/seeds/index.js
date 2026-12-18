import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { Template } from '../models/Template.js';
import { seedTemplates } from './templates.js';

export const seedTemplatesIfEmpty = async () => {
  try {
    const count = await Template.countDocuments();
    if (count === 0) {
      console.log(`[Seed] No templates found in database. Seeding ${seedTemplates.length} default templates...`);
      await Template.insertMany(seedTemplates);
      console.log(`[Seed] Templates successfully seeded!`);
    } else {
      console.log(`[Seed] Templates already initialized (${count} found).`);
    }
  } catch (err) {
    console.error(`[Seed Error] Failed to seed templates: ${err.message}`);
  }
};

const runStandaloneSeed = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pixelcraft';
  await mongoose.connect(uri);
  console.log(`[Seed Script] Connected to MongoDB: ${uri}`);

  console.log(`[Seed Script] Clearing old templates and re-seeding...`);
  await Template.deleteMany({});
  await Template.insertMany(seedTemplates);
  console.log(`[Seed Script] Seeding complete with ${seedTemplates.length} templates!`);

  await mongoose.disconnect();
  process.exit(0);
};

if (process.argv[1].endsWith('index.js')) {
  runStandaloneSeed();
}
