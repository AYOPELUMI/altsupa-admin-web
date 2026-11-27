const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function compressImage() {
  const inputPath = path.join(__dirname, 'public/logo/altbank.png');
  const outputDir = path.join(__dirname, 'public/logo');
  
  try {
    // Check if input file exists
    if (!fs.existsSync(inputPath)) {
      //console.log('❌ Input file not found:', inputPath);
      return;
    }

    //console.log('🖼️  Starting image compression...');
    
    // Get original file size
    const originalStats = fs.statSync(inputPath);
    const originalSize = (originalStats.size / 1024).toFixed(2);
    //console.log('📏 Original size:', originalSize + ' KB');

    // Compress and resize to different sizes
    const compressionTasks = [
      {
        name: 'altbank-optimized.png',
        width: null, // Keep original width
        quality: 80,
        description: 'Optimized original size'
      },
      {
        name: 'altbank-small.png',
        width: 64,
        quality: 85,
        description: 'Small size (64px width)'
      },
      {
        name: 'altbank-medium.png',
        width: 128,
        quality: 85,
        description: 'Medium size (128px width)'
      },
      {
        name: 'altbank-large.png',
        width: 256,
        quality: 90,
        description: 'Large size (256px width)'
      }
    ];

    for (const task of compressionTasks) {
      const outputPath = path.join(outputDir, task.name);
      
      let pipeline = sharp(inputPath);
      
      if (task.width) {
        pipeline = pipeline.resize(task.width, null, {
          withoutEnlargement: true
        });
      }
      
      await pipeline
        .png({ 
          quality: task.quality,
          compressionLevel: 9,
          palette: true
        })
        .toFile(outputPath);
      
      // Get compressed file size
      const compressedStats = fs.statSync(outputPath);
      const compressedSize = (compressedStats.size / 1024).toFixed(2);
      const savings = ((originalStats.size - compressedStats.size) / originalStats.size * 100).toFixed(1);
      
      //console.log(`✅ ${task.description}:`);
      //console.log(`   📁 File: ${task.name}`);
      //console.log(`   📏 Size: ${compressedSize} KB (${savings}% smaller)`);
      //console.log('');
    }

    // Also create WebP versions for better compression
    //console.log('🚀 Creating WebP versions...');
    
    const webpTasks = [
      {
        name: 'altbank-optimized.webp',
        width: null,
        quality: 80,
        description: 'WebP optimized original size'
      },
      {
        name: 'altbank-small.webp',
        width: 64,
        quality: 85,
        description: 'WebP small size (64px width)'
      },
      {
        name: 'altbank-medium.webp',
        width: 128,
        quality: 85,
        description: 'WebP medium size (128px width)'
      },
      {
        name: 'altbank-large.webp',
        width: 256,
        quality: 90,
        description: 'WebP large size (256px width)'
      }
    ];

    for (const task of webpTasks) {
      const outputPath = path.join(outputDir, task.name);
      
      let pipeline = sharp(inputPath);
      
      if (task.width) {
        pipeline = pipeline.resize(task.width, null, {
          withoutEnlargement: true
        });
      }
      
      await pipeline
        .webp({ 
          quality: task.quality,
          effort: 6
        })
        .toFile(outputPath);
      
      // Get compressed file size
      const compressedStats = fs.statSync(outputPath);
      const compressedSize = (compressedStats.size / 1024).toFixed(2);
      const savings = ((originalStats.size - compressedStats.size) / originalStats.size * 100).toFixed(1);
      
      //console.log(`✅ ${task.description}:`);
      //console.log(`   📁 File: ${task.name}`);
      //console.log(`   📏 Size: ${compressedSize} KB (${savings}% smaller)`);
      //console.log('');
    }

    //console.log('🎉 Image compression completed successfully!');
    //console.log('💡 Tip: Use WebP versions for better performance in modern browsers');
    
  } catch (error) {
    console.error('❌ Error during compression:', error.message);
  }
}

// Run the compression
compressImage();
