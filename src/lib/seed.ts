import fs from 'fs';
import path from 'path';
import { connectDB } from './mongodb';
import { User, Service, Gallery } from './models';
import { hashPassword } from './auth';

declare global {
  // eslint-disable-next-line no-var
  var seedPromise: Promise<void> | null | undefined;
}

const DEFAULT_SERVICES = [
  {
    name: 'Wedding Planning',
    description: 'Complete wedding decoration including floral arrangements, stage setup, and lighting.',
    price: 5000.0,
    category: 'Wedding',
    image_url: 'images/wedding/img4.jpeg',
  },
  {
    name: 'Corporate Events',
    description: 'Professional setup for corporate events, including podiums, backdrops, and seating.',
    price: 2500.0,
    category: 'Corporate',
    image_url: 'images/corporate/img35.jpeg',
  },
  {
    name: 'Birthday Decoration',
    description: 'Colorful and fun decorations for birthday parties of all ages.',
    price: 800.0,
    category: 'Birthday',
    image_url: 'images/birthday/img28.jpeg',
  },
  {
    name: 'Baby Shower',
    description: 'Celebrate the arrival of your little one with themed decorations and games.',
    price: 1200.0,
    category: 'Baby Shower',
    image_url: 'images/baby-shower/img20.jpeg',
  },
  {
    name: 'Anniversary',
    description: 'Timeless and romantic decorations for your special milestone.',
    price: 1500.0,
    category: 'Anniversary',
    image_url: 'images/anniversery/img27.jpeg',
  },
  {
    name: 'Home Decor',
    description: 'Add festive charm to your home for pujas, festivals, and gatherings.',
    price: 2000.0,
    category: 'Home Decor',
    image_url: 'images/home-decor-welcome/img78.jpeg',
  },
  {
    name: 'Kanku Pagla',
    description: 'Traditional Kanku Pagla setup and welcome decoration.',
    price: 1000.0,
    category: 'Welcome Home',
    image_url: 'images/kanku pagla/img06.jpeg',
  },
  {
    name: 'Engagement Ceremony',
    description: 'Beautiful engagement setups and ring ceremony decor.',
    price: 3000.0,
    category: 'Wedding',
    image_url: 'images/engegment ceremony/img1.jpeg',
  },
  {
    name: 'Chhatthi Pooja',
    description: 'Special Chhatthi Pooja decorations for newborns.',
    price: 900.0,
    category: 'Baby Shower',
    image_url: 'images/chhatthi pooja/img3.jpeg',
  },
];

const FOLDER_TITLE_MAP: Record<string, string> = {
  wedding: 'Wedding',
  corporate: 'Corporate',
  birthday: 'Birthday',
  'baby-shower': 'Baby Shower',
  anniversery: 'Anniversary',
  'home-decor-welcome': 'Home Decor',
  'kanku pagla': 'Kanku Pagla',
  'engegment ceremony': 'Engagement Ceremony',
  'chhatthi pooja': 'Chhatthi Pooja',
};

function scanGalleryImagesFromPublic(): Array<{ title: string; image_url: string }> {
  const imagesRoot = path.join(process.cwd(), 'public', 'images');
  if (!fs.existsSync(imagesRoot)) return [];

  const results: Array<{ title: string; image_url: string }> = [];
  for (const [folderName, title] of Object.entries(FOLDER_TITLE_MAP)) {
    const folderPath = path.join(imagesRoot, folderName);
    if (!fs.existsSync(folderPath)) continue;
    const files = fs.readdirSync(folderPath).sort();
    for (const file of files) {
      if (/\.(jpe?g|png|webp|gif)$/i.test(file)) {
        results.push({
          title,
          image_url: `images/${folderName}/${file}`,
        });
      }
    }
  }
  return results;
}

async function runSeed(): Promise<void> {
  await connectDB();

  const adminEmail = 'mahipatel2628@gmail.com';
  const [serviceCount, existingAdmin, galleryCount] = await Promise.all([
    Service.estimatedDocumentCount(),
    User.findOne({ email: adminEmail }).select('is_superuser username is_active'),
    Gallery.estimatedDocumentCount(),
  ]);

  const tasks: Promise<unknown>[] = [];

  if (serviceCount === 0) {
    tasks.push(Service.insertMany(DEFAULT_SERVICES));
  }

  if (!existingAdmin) {
    tasks.push(
      hashPassword('admin123').then((hashedAdminPw) =>
        User.create({
          email: adminEmail,
          username: 'mahi patel',
          hashed_password: hashedAdminPw,
          notification_email: true,
          notification_sms: false,
          is_active: true,
          is_superuser: true,
        })
      )
    );
  } else if (!existingAdmin.is_superuser || existingAdmin.username !== 'mahi patel') {
    existingAdmin.username = 'mahi patel';
    existingAdmin.is_superuser = true;
    existingAdmin.is_active = true;
    tasks.push(existingAdmin.save());
  }

  if (galleryCount === 0) {
    const galleryItems = scanGalleryImagesFromPublic();
    if (galleryItems.length > 0) {
      tasks.push(Gallery.insertMany(galleryItems));
    }
  }

  if (tasks.length > 0) {
    await Promise.all(tasks);
  }
}

export async function ensureSeeded(): Promise<void> {
  if (!global.seedPromise) {
    global.seedPromise = runSeed().catch((err) => {
      global.seedPromise = null;
      console.error('MongoDB auto-seed error:', err);
      throw err;
    });
  }
  await global.seedPromise;
}
