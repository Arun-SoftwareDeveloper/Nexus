const sharp = require('sharp');
const fs = require('fs');

async function testFluxTryOn() {
  const width = 768;
  const height = 1024;
  
  // 1. Fetch AI garment texture from open-source Pollinations FLUX
  const prompt = `Studio photograph of luxury premium cotton black crewneck t-shirt, fitted tailored fit on torso, folded fabric ripples, fine cotton jersey weave, ghost mannequin, studio soft lighting, plain background, 8k resolution`;
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${width}&height=${height}&model=flux&nologo=true&seed=42`;
  
  console.log('Fetching open-source FLUX AI garment...');
  const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error('Pollinations response not ok: ' + res.status);
  const aiGarmentBuf = Buffer.from(await res.arrayBuffer());
  console.log('FLUX AI garment retrieved! Bytes:', aiGarmentBuf.length);

  // 2. Base person (neutral portrait placeholder)
  const person = await sharp({
    create: { width, height, channels: 4, background: { r: 242, g: 235, b: 228, alpha: 1 } }
  }).png().toBuffer();

  // 3. Size-adapted Silhouette Mask for T-shirt (Size M)
  const maskSvg = Buffer.from(`
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="softNeck">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <!-- Torso & Shoulders -->
      <path d="
        M 0 565
        C 110 515, 255 478, 305 470
        C 335 528, 433 528, 463 470
        C 513 478, 658 515, ${width} 565
        L ${width} ${height}
        L 0 ${height}
        Z
      " fill="white" />
    </svg>
  `);

  // 4. Resize and mask the AI garment texture
  const resizedAiGarment = await sharp(aiGarmentBuf)
    .resize(width, height, { fit: 'cover' })
    .png()
    .toBuffer();

  const maskedAiGarment = await sharp(resizedAiGarment)
    .composite([{ input: maskSvg, blend: 'dest-in' }])
    .png()
    .toBuffer();

  // 5. Collar Ribbing & Neckline Shadow Overlay (to blend seamlessly with customer neck)
  const collarDetailsSvg = Buffer.from(`
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="collarDropShadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity="0.4" />
        </filter>
        <linearGradient id="ribGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#111111" />
          <stop offset="100%" stop-color="#2a2a2a" />
        </linearGradient>
      </defs>
      <!-- Collar Rib Band -->
      <path d="
        M 305 470
        C 335 528, 433 528, 463 470
        C 438 544, 330 544, 305 470
        Z
      " fill="url(#ribGrad)" stroke="#111111" stroke-width="2" filter="url(#collarDropShadow)" />
      <!-- Subtle Neck Ambient Occlusion -->
      <path d="M 310 475 C 340 522, 428 522, 458 475" stroke="#000000" stroke-width="4" fill="none" opacity="0.3" />
    </svg>
  `);

  const collarBuffer = await sharp(collarDetailsSvg).png().toBuffer();

  // 6. Unified Composite
  const finalLook = await sharp(person)
    .composite([
      { input: maskedAiGarment, blend: 'over', top: 0, left: 0 },
      { input: collarBuffer, blend: 'over', top: 0, left: 0 }
    ])
    .jpeg({ quality: 92 })
    .toBuffer();

  console.log('Virtual try-on drape complete! Bytes:', finalLook.length);
  fs.writeFileSync('scripts/test-output.jpg', finalLook);
  console.log('Saved to scripts/test-output.jpg');
}

testFluxTryOn().catch(console.error);
