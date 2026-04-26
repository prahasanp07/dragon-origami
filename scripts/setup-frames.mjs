import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sourceDir = path.join(__dirname, '../../frames_temp');
const targetDir = path.join(__dirname, '../public/sequences/dragon');

async function processFrames() {
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  if (!fs.existsSync(sourceDir)) {
    console.error(`Source directory not found: ${sourceDir}`);
    return;
  }

  const files = fs.readdirSync(sourceDir).filter(f => f.endsWith('.jpg') || f.endsWith('.png'));
  
  // Sort naturally
  files.sort((a, b) => {
    const numA = parseInt(a.replace(/\D/g, ''), 10);
    const numB = parseInt(b.replace(/\D/g, ''), 10);
    return numA - numB;
  });

  console.log(`Found ${files.length} frames. Converting to WebP...`);

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const sourcePath = path.join(sourceDir, file);
    
    // Format frame index with 4 padding zeros (e.g. 0001)
    const frameIndex = String(i + 1).padStart(4, '0');
    const targetPath = path.join(targetDir, `frame_${frameIndex}.webp`);

    await sharp(sourcePath)
      .webp({ quality: 80, effort: 4 }) // WebP format for performance
      .toFile(targetPath);
      
    if ((i + 1) % 50 === 0) {
      console.log(`Processed ${i + 1}/${files.length} frames...`);
    }
  }

  console.log('Finished processing all frames!');
}

processFrames().catch(console.error);
