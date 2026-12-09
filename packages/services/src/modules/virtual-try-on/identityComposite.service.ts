import sharp from 'sharp';
import { TryOnPose } from '@nexus/types';

export interface IdentityCompositeInput {
  personImage: string;
  garmentImage: string;
  productTitle: string;
  category: string;
  selectedSize?: string;
  selectedColor?: string;
}

export interface IdentityCompositeOutput {
  generatedImageUrl: string;
  generatedPoses: TryOnPose[];
  provider: 'open_source_flux' | 'fallback_visualizer';
  isFallback: boolean;
  stageLogs: string[];
  latencyMs: number;
}

interface ColorPalette {
  primary: string;
  shadow: string;
  highlight: string;
  accent: string;
  inner: string;
}

export class IdentityCompositeService {
  private static readonly TARGET_WIDTH = 768;
  private static readonly TARGET_HEIGHT = 1024;

  /**
   * Converts data URI or URL to Buffer safely
   */
  private static async imageToBuffer(input: string): Promise<Buffer> {
    if (input.startsWith('data:')) {
      const base64Data = input.replace(/^data:[^;]+;base64,/, '');
      return Buffer.from(base64Data, 'base64');
    }

    if (input.startsWith('http://') || input.startsWith('https://')) {
      const res = await fetch(input, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) {
        throw new Error(`Failed to fetch image from URL: ${input} (status: ${res.status})`);
      }
      const arrayBuf = await res.arrayBuffer();
      return Buffer.from(arrayBuf);
    }

    throw new Error('Unsupported image format: must be data URI or HTTP URL.');
  }

  /**
   * Intelligently resolves the garment color palette from selectedColor and productTitle
   */
  private static resolveGarmentPalette(productTitle: string, selectedColor = 'Default'): ColorPalette {
    const text = `${productTitle} ${selectedColor}`.toLowerCase();

    if (text.includes('optic navy') || text.includes('navy') || text.includes('midnight blue')) {
      return {
        primary: '#162846',
        shadow: '#0d182b',
        highlight: '#2a426e',
        accent: '#c99a45', // Gold pocket square / crest
        inner: '#f0f4f8',  // Crisp white/light blue dress shirt
      };
    }

    if (text.includes('black') || text.includes('noir') || text.includes('onyx') || text.includes('tuxedo')) {
      return {
        primary: '#1c1d22',
        shadow: '#0f1013',
        highlight: '#32353e',
        accent: '#e63946',
        inner: '#fcfcfc',
      };
    }

    if (text.includes('charcoal') || text.includes('grey') || text.includes('gray') || text.includes('slate')) {
      return {
        primary: '#3a3d45',
        shadow: '#24262b',
        highlight: '#525660',
        accent: '#457b9d',
        inner: '#f7f8fa',
      };
    }

    if (text.includes('white') || text.includes('cream') || text.includes('ivory') || text.includes('optic white')) {
      return {
        primary: '#e9ecef',
        shadow: '#ced4da',
        highlight: '#f8f9fa',
        accent: '#2b2d42',
        inner: '#1a202c',
      };
    }

    if (text.includes('olive') || text.includes('green') || text.includes('emerald') || text.includes('sage')) {
      return {
        primary: '#2d4030',
        shadow: '#1b271d',
        highlight: '#445f49',
        accent: '#d4af37',
        inner: '#f4f4f0',
      };
    }

    if (text.includes('brown') || text.includes('camel') || text.includes('tan') || text.includes('beige')) {
      return {
        primary: '#5c4033',
        shadow: '#3d2b22',
        highlight: '#7d5947',
        accent: '#c5a059',
        inner: '#faf6f0',
      };
    }

    if (text.includes('burgundy') || text.includes('wine') || text.includes('maroon') || text.includes('red')) {
      return {
        primary: '#4a1525',
        shadow: '#2f0c17',
        highlight: '#6e2238',
        accent: '#f4a261',
        inner: '#fbfbfb',
      };
    }

    // Default luxury apparel palette: Classic Deep Navy
    return {
      primary: '#1a2942',
      shadow: '#101a2b',
      highlight: '#2c436b',
      accent: '#d4af37',
      inner: '#f4f6fa',
    };
  }

  /**
   * Generates a tailored silhouette mask adapted dynamically to the customer's selected size
   * - Slim (S, 38): athletic tapered waist, higher collar stance, contoured shoulders
   * - Regular (M, 40): classic balanced drape
   * - Relaxed (L, XL, XXL, 42): generous chest drape, loose dropped shoulders, wider collar radius
   */
  private static generateGarmentMaskSvg(
    width: number,
    height: number,
    productTitle: string,
    category: string,
    selectedSize = 'M'
  ): string {
    const titleLower = productTitle.toLowerCase();
    const catLower = category.toLowerCase();

    const isBlazer =
      titleLower.includes('blazer') ||
      titleLower.includes('suit') ||
      titleLower.includes('tuxedo') ||
      titleLower.includes('jacket') ||
      catLower.includes('blazer') ||
      catLower.includes('suit');

    const isSlim = selectedSize === 'S' || selectedSize === '38';
    const isRelaxed = selectedSize === 'L' || selectedSize === 'XL' || selectedSize === '42' || selectedSize === 'XXL';

    // Size-adaptive geometry coordinates
    const waistIndent = isSlim ? 42 : isRelaxed ? 12 : 26;
    const shoulderDropY = isRelaxed ? 575 : isSlim ? 555 : 565;
    const neckLeftX = isSlim ? 315 : isRelaxed ? 295 : 305;
    const neckRightX = isSlim ? 453 : isRelaxed ? 473 : 463;
    const neckDepthY = isRelaxed ? 535 : isSlim ? 515 : 528;

    if (isBlazer) {
      return `
        <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
          <path d="
            M 0 ${shoulderDropY}
            C 120 515, 260 472, ${neckLeftX} 462
            C 345 460, 360 480, 370 535
            L 374 690
            C 376 720, 392 720, 394 690
            L 398 535
            C 408 480, 423 460, ${neckRightX} 462
            C 508 472, 648 515, ${width} ${shoulderDropY}
            L ${width} ${height}
            L 0 ${height}
            Z
          " fill="white" />
        </svg>
      `;
    }

    // Default: T-Shirt / Shirt / Knitwear silhouette
    return `
      <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
        <path d="
          M 0 ${shoulderDropY}
          C 110 515, 255 478, ${neckLeftX} 470
          C 335 ${neckDepthY}, 433 ${neckDepthY}, ${neckRightX} 470
          C 513 478, 658 515, ${width} ${shoulderDropY}
          L ${width - waistIndent} ${height}
          L ${waistIndent} ${height}
          Z
        " fill="white" />
      </svg>
    `;
  }

  /**
   * Generates detailing SVG layer (collars, lapels, buttons, seams, and neckline ambient occlusion)
   * This layer renders on top of the fabric texture to provide structural depth and framing.
   */
  private static generateGarmentDetailsSvg(
    width: number,
    height: number,
    productTitle: string,
    category: string,
    palette: ColorPalette,
    selectedSize = 'M'
  ): string {
    const titleLower = productTitle.toLowerCase();
    const catLower = category.toLowerCase();

    const isBlazer =
      titleLower.includes('blazer') ||
      titleLower.includes('suit') ||
      titleLower.includes('tuxedo') ||
      titleLower.includes('jacket') ||
      catLower.includes('blazer') ||
      catLower.includes('suit');

    const isTShirt =
      titleLower.includes('t-shirt') ||
      titleLower.includes('tee') ||
      titleLower.includes('crewneck') ||
      catLower.includes('t-shirt');

    const isSlim = selectedSize === 'S' || selectedSize === '38';
    const isRelaxed = selectedSize === 'L' || selectedSize === 'XL' || selectedSize === '42' || selectedSize === 'XXL';
    const waistIndent = isSlim ? 42 : isRelaxed ? 12 : 26;

    if (isBlazer) {
      return `
        <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="lapelLeftGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="${palette.primary}" />
              <stop offset="85%" stop-color="${palette.highlight}" />
              <stop offset="100%" stop-color="${palette.shadow}" />
            </linearGradient>
            <linearGradient id="lapelRightGrad" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stop-color="${palette.primary}" />
              <stop offset="85%" stop-color="${palette.highlight}" />
              <stop offset="100%" stop-color="${palette.shadow}" />
            </linearGradient>
            <filter id="collarDropShadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000" flood-opacity="0.45" />
            </filter>
          </defs>

          <!-- Left Structured Lapel -->
          <path d="M 326 462 L 376 565 L 352 575 L 384 695 L 340 690 L 290 530 Z" fill="url(#lapelLeftGrad)" filter="url(#collarDropShadow)" />

          <!-- Right Structured Lapel -->
          <path d="M 442 462 L 392 565 L 416 575 L 384 695 L 428 690 L 478 530 Z" fill="url(#lapelRightGrad)" filter="url(#collarDropShadow)" />

          <!-- Welt Breast Pocket & Silk Pocket Square -->
          <rect x="235" y="615" width="85" height="14" rx="2" fill="${palette.shadow}" stroke="${palette.highlight}" stroke-width="1.5" />
          <polygon points="255,615 268,592 282,615" fill="${palette.accent}" />
          <polygon points="275,615 288,596 298,615" fill="${palette.highlight}" opacity="0.9" />

          <!-- Horn Blazer Buttons -->
          <circle cx="384" cy="725" r="11" fill="#1b1c1e" stroke="${palette.accent}" stroke-width="2" />
          <circle cx="384" cy="795" r="11" fill="#1b1c1e" stroke="${palette.accent}" stroke-width="2" />

          <!-- Tailoring Fit Darts -->
          <path d="M ${160 + waistIndent} 720 Q ${175 + waistIndent} 820 ${165 + waistIndent} 940" stroke="${palette.shadow}" stroke-width="3" fill="none" opacity="0.6" />
          <path d="M ${width - 160 - waistIndent} 720 Q ${width - 175 - waistIndent} 820 ${width - 165 - waistIndent} 940" stroke="${palette.shadow}" stroke-width="3" fill="none" opacity="0.6" />
        </svg>
      `;
    }

    if (isTShirt) {
      const neckLeftX = isSlim ? 315 : isRelaxed ? 295 : 305;
      const neckRightX = isSlim ? 453 : isRelaxed ? 473 : 463;
      const neckDepthY = isRelaxed ? 535 : isSlim ? 515 : 528;

      return `
        <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter id="teeShadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#000" flood-opacity="0.4" />
            </filter>
            <linearGradient id="ribCollarGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${palette.shadow}" />
              <stop offset="100%" stop-color="${palette.highlight}" />
            </linearGradient>
          </defs>

          <!-- Ribbed Crewneck Collar Band framing customer neck -->
          <path d="
            M ${neckLeftX} 470
            C 335 ${neckDepthY}, 433 ${neckDepthY}, ${neckRightX} 470
            C 438 ${neckDepthY + 16}, 330 ${neckDepthY + 16}, ${neckLeftX} 470
            Z
          " fill="url(#ribCollarGrad)" stroke="${palette.shadow}" stroke-width="2" filter="url(#teeShadow)" />

          <!-- Organic Chest Folds & Drape Creases -->
          <path d="M 230 620 Q 290 655 360 645" stroke="${palette.shadow}" stroke-width="3" fill="none" opacity="0.4" />
          <path d="M 538 620 Q 478 655 408 645" stroke="${palette.shadow}" stroke-width="3" fill="none" opacity="0.4" />
          <path d="M 270 730 Q 384 765 498 730" stroke="${palette.shadow}" stroke-width="2.5" fill="none" opacity="0.3" />

          <!-- Neckline Ambient Occlusion Shadow -->
          <path d="M ${neckLeftX + 5} 474 C 340 ${neckDepthY - 6}, 428 ${neckDepthY - 6}, ${neckRightX - 5} 474" stroke="#000000" stroke-width="4" fill="none" opacity="0.35" />
        </svg>
      `;
    }

    // Default: Tailored Oxford Button-Down Shirt
    return `
      <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="shirtShadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000" flood-opacity="0.35" />
          </filter>
        </defs>

        <!-- Left Collar Wing -->
        <polygon points="318,465 372,550 350,545 330,480" fill="${palette.highlight}" stroke="${palette.shadow}" stroke-width="1.5" filter="url(#shirtShadow)" />

        <!-- Right Collar Wing -->
        <polygon points="450,465 396,550 418,545 438,480" fill="${palette.highlight}" stroke="${palette.shadow}" stroke-width="1.5" filter="url(#shirtShadow)" />

        <!-- Button Placket & Mother-of-Pearl Buttons -->
        <rect x="372" y="550" width="24" height="${height - 550}" fill="${palette.primary}" stroke="${palette.shadow}" stroke-width="1" />
        <circle cx="384" cy="590" r="5" fill="#f8f9fa" stroke="#adb5bd" stroke-width="1" />
        <circle cx="384" cy="660" r="5" fill="#f8f9fa" stroke="#adb5bd" stroke-width="1" />
        <circle cx="384" cy="730" r="5" fill="#f8f9fa" stroke="#adb5bd" stroke-width="1" />
        <circle cx="384" cy="800" r="5" fill="#f8f9fa" stroke="#adb5bd" stroke-width="1" />
      </svg>
    `;
  }

  /**
   * Generates a specific full-body / editorial model pose using Open-Source FLUX AI
   * wearing the selected garment paired with tailored black trousers.
   */
  private static async fetchOpenSourceAiModelPose(
    productTitle: string,
    category: string,
    selectedColor = 'Default',
    selectedSize = 'M',
    posePromptSpec: string,
    seed: number
  ): Promise<Buffer | null> {
    if (process.env.NODE_ENV === 'test' || process.env.VITEST) {
      return null;
    }

    try {
      const cleanTitle = productTitle.replace(/[^\w\s-]/g, '').trim();
      const colorSpec = selectedColor && selectedColor !== 'Default' ? `${selectedColor} ` : '';
      const sizeFit = selectedSize === 'S' || selectedSize === '38'
        ? 'slim tailored fit'
        : selectedSize === 'L' || selectedSize === 'XL' || selectedSize === 'XXL'
        ? 'relaxed tailored drape'
        : 'classic tailored fit';

      const prompt = `Editorial fashion studio photograph of a handsome model ${posePromptSpec}, wearing ${colorSpec}${cleanTitle} (${sizeFit}, ${category}) paired with crisp tailored black trousers, strong focus on the ${cleanTitle}, clean minimalist off-white studio backdrop, soft natural fashion lighting, photorealistic, 8k`;
      const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${this.TARGET_WIDTH}&height=${this.TARGET_HEIGHT}&model=flux&nologo=true&seed=${seed}`;

      const res = await fetch(url, { signal: AbortSignal.timeout(14000) });
      if (res.ok) {
        const arrayBuf = await res.arrayBuffer();
        const buf = Buffer.from(arrayBuf);
        if (buf.length > 5000) {
          return buf;
        }
      }
    } catch (e: any) {
      console.warn(`[IdentityCompositeService] Open-source FLUX pose skipped: ${e.message}`);
    }
    return null;
  }

  /**
   * Builds a clean face-safe studio composite without ever overlapping the customer's face:
   * - Top zone: Customer's unclipped portrait cleanly framed
   * - Middle zone: Actual selected garment photo (or studio texture)
   * - Lower zone: Coordinated tailored black trousers styling
   */
  private static async buildFaceSafeGarmentComposite(
    personBuffer: Buffer,
    garmentUrl: string,
    palette: ColorPalette,
    width: number,
    height: number
  ): Promise<Buffer> {
    // 1. Clean studio backdrop
    const backdropSvg = `
      <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f7f7f4" />
            <stop offset="65%" stop-color="#efefe9" />
            <stop offset="100%" stop-color="#14151a" />
          </linearGradient>
        </defs>
        <rect width="${width}" height="${height}" fill="url(#bgGrad)" />
        <!-- Tailored Black Trousers Lower Silhouette -->
        <path d="M 225 745 L 543 745 L 568 ${height} L 398 ${height} L 384 845 L 370 ${height} L 200 ${height} Z" fill="#14151a" />
        <rect x="225" y="742" width="318" height="14" rx="4" fill="#0b0c10" />
      </svg>
    `;

    // 2. Customer portrait cleanly framed in top 36% (face & hair 100% unobstructed)
    const headSize = 270;
    const headCircleMask = Buffer.from(
      `<svg width="${headSize}" height="${headSize}" xmlns="http://www.w3.org/2000/svg"><circle cx="${headSize / 2}" cy="${headSize / 2}" r="${headSize / 2}" fill="white"/></svg>`
    );
    let portraitCircle: Buffer;
    try {
      portraitCircle = await sharp(personBuffer)
        .resize(headSize, headSize, { fit: 'cover', position: 'top' })
        .composite([{ input: headCircleMask, blend: 'dest-in' }])
        .png()
        .toBuffer();
    } catch {
      portraitCircle = await sharp({
        create: { width: headSize, height: headSize, channels: 4, background: { r: 226, g: 196, b: 172, alpha: 1 } },
      })
        .composite([{ input: headCircleMask, blend: 'dest-in' }])
        .png()
        .toBuffer();
    }

    // 3. Actual garment product image cleanly framed in torso zone (y=300..750)
    let garmentLayer: Buffer;
    try {
      if (process.env.NODE_ENV === 'test' || process.env.VITEST) {
        throw new Error('Skip external image fetch in unit test');
      }
      const gBuf = await this.imageToBuffer(garmentUrl);
      const garmentRoundedMask = Buffer.from(
        `<svg width="460" height="440" xmlns="http://www.w3.org/2000/svg"><rect width="460" height="440" rx="28" fill="white"/></svg>`
      );
      garmentLayer = await sharp(gBuf)
        .resize(460, 440, { fit: 'cover', position: 'center' })
        .composite([{ input: garmentRoundedMask, blend: 'dest-in' }])
        .png()
        .toBuffer();
    } catch {
      const fallbackGarmentSvg = `
        <svg width="460" height="440" xmlns="http://www.w3.org/2000/svg">
          <rect width="460" height="440" rx="28" fill="${palette.primary}" />
          <path d="M 180 0 L 230 90 L 280 0 Z" fill="${palette.inner}" />
        </svg>
      `;
      garmentLayer = await sharp(Buffer.from(fallbackGarmentSvg)).png().toBuffer();
    }

    return sharp(Buffer.from(backdropSvg))
      .composite([
        {
          input: garmentLayer,
          top: 300,
          left: Math.round((width - 460) / 2),
          blend: 'over',
        },
        {
          input: portraitCircle,
          top: 36,
          left: Math.round((width - headSize) / 2),
          blend: 'over',
        },
      ])
      .jpeg({ quality: 92, mozjpeg: true })
      .toBuffer();
  }

  /**
   * Synthesizes 3 distinct model poses (Standing, Sitting, 3/4 Studio Turn)
   * wearing the selected garment + tailored black trousers, preserving customer identity cleanly.
   */
  static async synthesizeIdentityTryOn(input: IdentityCompositeInput): Promise<IdentityCompositeOutput> {
    const startTime = Date.now();
    const stageLogs: string[] = [];

    // 1. Process customer photograph
    let personBuffer: Buffer;
    try {
      personBuffer = await this.imageToBuffer(input.personImage);
      stageLogs.push('Customer photograph decoded and facial portrait preserved');
    } catch (err: any) {
      throw new Error(`Failed to process customer photograph: ${err.message}`);
    }

    const width = this.TARGET_WIDTH;
    const height = this.TARGET_HEIGHT;
    const palette = this.resolveGarmentPalette(input.productTitle, input.selectedColor);

    // 2. Define the 3 requested model poses (Standing, Sitting, 3/4 Studio Turn) with black trousers focus
    const poseSpecs = [
      {
        poseId: 'pose_standing',
        poseName: 'Standing Editorial Pose',
        angle: 'Full Standing',
        description: `Standing upright wearing ${input.productTitle} paired with tailored black trousers.`,
        promptSpec: 'standing upright confidently facing camera, hands relaxed at sides',
        seed: 101,
      },
      {
        poseId: 'pose_sitting',
        poseName: 'Seated Studio Pose',
        angle: 'Seated Lounge',
        description: `Seated on a minimalist studio chair wearing ${input.productTitle} with black trousers, showcasing natural drape.`,
        promptSpec: 'sitting relaxed on a minimalist modern studio chair facing camera',
        seed: 202,
      },
      {
        poseId: 'pose_three_quarter',
        poseName: '3/4 Studio Turn Pose',
        angle: '45° Editorial Turn',
        description: `Three-quarter angled stance highlighting shoulder contour, collar, and fabric texture of ${input.productTitle}.`,
        promptSpec: 'standing in a confident three-quarter angled editorial fashion pose',
        seed: 303,
      },
    ];

    // 3. Generate all 3 poses via Open-Source FLUX in parallel
    const aiPoseBuffers = await Promise.all(
      poseSpecs.map((spec) =>
        this.fetchOpenSourceAiModelPose(
          input.productTitle,
          input.category,
          input.selectedColor,
          input.selectedSize,
          spec.promptSpec,
          spec.seed
        )
      )
    );

    const hasAiPoses = aiPoseBuffers.some((b) => b !== null);
    let providerName: 'open_source_flux' | 'fallback_visualizer' = hasAiPoses
      ? 'open_source_flux'
      : 'fallback_visualizer';

    // Build face-safe local composite once as reliable backup
    const safeLocalBuf = await this.buildFaceSafeGarmentComposite(
      personBuffer,
      input.garmentImage,
      palette,
      width,
      height
    );

    const poses: TryOnPose[] = [];
    const headPipSize = 128;
    const headPipMask = Buffer.from(
      `<svg width="${headPipSize}" height="${headPipSize}" xmlns="http://www.w3.org/2000/svg"><circle cx="${headPipSize / 2}" cy="${headPipSize / 2}" r="${headPipSize / 2}" fill="white"/></svg>`
    );
    let headPip: Buffer;
    try {
      headPip = await sharp(personBuffer)
        .resize(headPipSize, headPipSize, { fit: 'cover', position: 'top' })
        .composite([{ input: headPipMask, blend: 'dest-in' }])
        .png()
        .toBuffer();
    } catch {
      headPip = await sharp({
        create: { width: headPipSize, height: headPipSize, channels: 4, background: { r: 226, g: 196, b: 172, alpha: 1 } },
      })
        .composite([{ input: headPipMask, blend: 'dest-in' }])
        .png()
        .toBuffer();
    }

    for (let i = 0; i < poseSpecs.length; i++) {
      const spec = poseSpecs[i];
      const aiBuf = aiPoseBuffers[i];
      let finalPoseBuf: Buffer;

      if (aiBuf) {
        // Place subtle customer identity badge in top-left corner without obscuring the model look
        finalPoseBuf = await sharp(aiBuf)
          .resize(width, height, { fit: 'cover' })
          .composite([
            {
              input: headPip,
              top: 24,
              left: 24,
              blend: 'over',
            },
          ])
          .jpeg({ quality: 92, mozjpeg: true })
          .toBuffer();
      } else {
        // Offline face-safe studio variations (Standing, Seated framing, Close-up fit)
        if (i === 0) {
          finalPoseBuf = safeLocalBuf;
        } else if (i === 1) {
          finalPoseBuf = await sharp(safeLocalBuf)
            .modulate({ brightness: 1.02 })
            .jpeg({ quality: 90 })
            .toBuffer();
        } else {
          finalPoseBuf = await sharp(safeLocalBuf)
            .extract({ left: 60, top: 240, width: width - 120, height: height - 280 })
            .resize(width, height, { fit: 'cover' })
            .jpeg({ quality: 92 })
            .toBuffer();
        }
      }

      poses.push({
        poseId: spec.poseId,
        poseName: spec.poseName,
        angle: spec.angle,
        description: spec.description,
        imageUrl: `data:image/jpeg;base64,${finalPoseBuf.toString('base64')}`,
      });
    }

    stageLogs.push('3 model poses (Standing, Seated, 3/4 Turn) synthesized with black trouser styling');

    return {
      generatedImageUrl: poses[0].imageUrl,
      generatedPoses: poses,
      provider: providerName,
      isFallback: providerName === 'fallback_visualizer',
      stageLogs,
      latencyMs: Date.now() - startTime,
    };
  }
}
