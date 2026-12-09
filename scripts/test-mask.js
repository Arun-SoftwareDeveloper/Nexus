const sharp = require('sharp');

async function testMask() {
  const width = 768;
  const height = 1024;
  
  // Base person image
  const person = await sharp({
    create: { width, height, channels: 4, background: { r: 240, g: 220, b: 200, alpha: 1 } }
  }).png().toBuffer();
  
  // Mask for t-shirt
  const maskSvg = Buffer.from(`
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <path d="M 0 565 C 110 515, 255 478, 305 470 C 335 528, 433 528, 463 470 C 513 478, 658 515, ${width} 565 L ${width} ${height} L 0 ${height} Z" fill="white" />
    </svg>
  `);
  
  // AI texture
  const texture = await sharp({
    create: { width, height, channels: 4, background: { r: 25, g: 35, b: 65, alpha: 1 } }
  }).png().toBuffer();
  
  // Mask texture to silhouette
  const maskedGarment = await sharp(texture)
    .composite([{ input: maskSvg, blend: 'dest-in' }])
    .png()
    .toBuffer();
    
  // Composite onto person
  const finalImg = await sharp(person)
    .composite([{ input: maskedGarment, blend: 'over' }])
    .jpeg()
    .toBuffer();
    
  console.log('Success! Final image bytes:', finalImg.length);
}

testMask().catch(console.error);
