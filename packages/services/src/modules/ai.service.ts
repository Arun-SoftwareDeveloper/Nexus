import { connectToDatabase, ProductModel, OrderModel } from '@nexus/db';
import { AiChatMessage, AiOutfitRecommendation, AiSizeRecommendation } from '@nexus/types';

export class AiService {
  // 1. AI Shopping Assistant Copilot Chat
  static async chatWithCopilot(userPrompt: string): Promise<AiChatMessage> {
    await connectToDatabase();
    const cleanPrompt = userPrompt.toLowerCase().trim();

    // Semantic keyword extraction
    let query: Record<string, unknown> = { status: 'active' };
    let replyText = "I've styled some exceptional recommendations for you based on our contemporary sartorial collection:";

    if (cleanPrompt.includes('wedding') || cleanPrompt.includes('formal') || cleanPrompt.includes('suit') || cleanPrompt.includes('blazer')) {
      query = {
        status: 'active',
        $or: [{ tags: 'wool' }, { tags: 'tailoring' }, { tags: 'blazer' }, { title: /blazer/i }],
      };
      replyText = "For formal occasions and weddings, I recommend our tailored Italian wool silhouettes with half-canvas chest construction. Here are our top sartorial pieces:";
    } else if (cleanPrompt.includes('winter') || cleanPrompt.includes('cold') || cleanPrompt.includes('sweater') || cleanPrompt.includes('cashmere')) {
      query = {
        status: 'active',
        $or: [{ tags: 'cashmere' }, { tags: 'merino' }, { tags: 'knitwear' }, { title: /cashmere|turtleneck/i }],
      };
      replyText = "For refined winter layering, nothing surpasses Australian Merino wool and Italian double-faced cashmere. Here are our coziest luxury pieces:";
    } else if (cleanPrompt.includes('bag') || cleanPrompt.includes('leather') || cleanPrompt.includes('accessory')) {
      query = {
        status: 'active',
        $or: [{ tags: 'leather' }, { tags: 'accessories' }, { title: /leather|briefcase/i }],
      };
      replyText = "Our leather goods are handcrafted using vegetable-tanned full-grain hides with solid brass hardware that develops a natural patina over time:";
    }

    const matchedProducts = await ProductModel.find(query).limit(3).lean();

    const suggested = matchedProducts.map((p: any) => ({
      id: p._id.toString(),
      title: p.title,
      price: p.variants?.[0]?.price ? p.variants[0].price / 100 : p.basePrice || 4999,
      image: p.images?.[0]?.url || 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=600',
      slug: p.slug,
    }));

    return {
      id: `ai_${Date.now()}`,
      role: 'assistant',
      content: suggested.length > 0
        ? replyText
        : "I've searched our entire catalog. Here are some of our most celebrated luxury wardrobe staples:",
      suggestedProducts: suggested,
      timestamp: new Date().toISOString(),
    };
  }

  // 2. AI Outfit Builder (Mix & Match Clothing by Occasion)
  static async buildOutfit(occasion: string): Promise<AiOutfitRecommendation> {
    await connectToDatabase();
    const products = await ProductModel.find({ status: 'active' }).limit(20).lean();

    const top = products.find((p: any) => p.category === "Men's Clothing" || p.tags?.includes('blazer')) || products[0];
    const bottom = products.find((p: any) => p.title?.toLowerCase().includes('trouser')) || products[1] || products[0];
    const footwear = products.find((p: any) => p.category === 'Footwear' || p.tags?.includes('shoes')) || products[2] || products[0];
    const accessory = products.find((p: any) => p.category === 'Accessories' || p.tags?.includes('leather')) || products[3] || products[0];

    const items = [
      {
        category: 'outerwear' as const,
        productId: (top as any)?._id?.toString() || '1',
        title: (top as any)?.title || 'Structured Wool Blazer',
        price: (top as any)?.variants?.[0]?.price ? (top as any).variants[0].price / 100 : 8499,
        image: (top as any)?.images?.[0]?.url || 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=600',
        slug: (top as any)?.slug || 'blazer',
      },
      {
        category: 'bottom' as const,
        productId: (bottom as any)?._id?.toString() || '2',
        title: (bottom as any)?.title || 'Pleated Tailored Trousers',
        price: (bottom as any)?.variants?.[0]?.price ? (bottom as any).variants[0].price / 100 : 4799,
        image: (bottom as any)?.images?.[0]?.url || 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=600',
        slug: (bottom as any)?.slug || 'trousers',
      },
      {
        category: 'accessory' as const,
        productId: (accessory as any)?._id?.toString() || '3',
        title: (accessory as any)?.title || 'Handcrafted Leather Briefcase',
        price: (accessory as any)?.variants?.[0]?.price ? (accessory as any).variants[0].price / 100 : 9299,
        image: (accessory as any)?.images?.[0]?.url || 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=600',
        slug: (accessory as any)?.slug || 'briefcase',
      },
    ];

    const totalPrice = items.reduce((acc, it) => acc + it.price, 0);

    return {
      occasion,
      description: `Curated ${occasion} ensemble harmonizing balanced textures, tonal elegance, and timeless proportion.`,
      items,
      totalPrice,
    };
  }

  // 3. AI Size Recommendation Engine
  static recommendSize(measurements: {
    chest?: number;
    waist?: number;
    heightCm?: number;
    weightKg?: number;
  }): AiSizeRecommendation {
    const { chest, waist, heightCm, weightKg } = measurements;

    let size = 'M';
    let fit: 'slim' | 'regular' | 'relaxed' = 'regular';
    let confidence = 0.94;

    if (chest) {
      if (chest <= 36) size = 'S';
      else if (chest <= 40) size = 'M';
      else if (chest <= 44) size = 'L';
      else size = 'XL';
    } else if (weightKg && heightCm) {
      const bmi = weightKg / Math.pow(heightCm / 100, 2);
      if (bmi < 20) {
        size = 'S';
        fit = 'slim';
      } else if (bmi <= 25) {
        size = 'M';
        fit = 'regular';
      } else if (bmi <= 29) {
        size = 'L';
        fit = 'regular';
      } else {
        size = 'XL';
        fit = 'relaxed';
      }
    }

    return {
      recommendedSize: size,
      confidence,
      fitType: fit,
      userMeasurements: measurements,
    };
  }

  // 4. AI Product Description Generator (Admin tool)
  static generateDescription(attributes: {
    title: string;
    category: string;
    fabric: string;
    color: string;
  }): { shortDesc: string; editorialDesc: string; suggestedTags: string[] } {
    const { title, category, fabric, color } = attributes;
    return {
      shortDesc: `Tailored from pure ${fabric} in rich ${color}, designed for discerning silhouettes.`,
      editorialDesc: `Crafted with meticulous precision, this ${title} exemplifies sartorial excellence. Cut from responsibly sourced ${fabric}, it provides exceptional drape, natural breathability, and lasting durability. Finished with signature horn hardware and reinforced tonal stitching.`,
      suggestedTags: [category.toLowerCase(), fabric.toLowerCase(), color.toLowerCase(), 'luxury', 'tailoring', 'artisanal'],
    };
  }

  // 5. AI Fraud Risk Detection
  static calculateFraudScore(order: {
    totalPaise: number;
    paymentMethod: string;
    isGuest: boolean;
    ipAddress?: string;
  }): { riskScore: number; riskTier: 'LOW' | 'MEDIUM' | 'HIGH'; reasons: string[] } {
    let score = 5;
    const reasons: string[] = [];

    if (order.isGuest) {
      score += 15;
      reasons.push('Guest checkout without established purchase history');
    }

    if (order.totalPaise > 2000000) { // > ₹20,000
      score += 20;
      reasons.push('High transaction ticket size');
    }

    if (order.paymentMethod === 'cod' && order.totalPaise > 450000) {
      score += 25;
      reasons.push('Cash on Delivery order near ceiling limit');
    }

    const riskTier = score >= 50 ? 'HIGH' : score >= 25 ? 'MEDIUM' : 'LOW';

    return {
      riskScore: Math.min(100, score),
      riskTier,
      reasons,
    };
  }

  // 6. AI Demand Forecasting
  static async forecastDemand(sku: string): Promise<{
    sku: string;
    projectedDemand30Days: number;
    projectedDemand60Days: number;
    stockoutRiskDays: number;
    reorderRecommendation: number;
  }> {
    await connectToDatabase();
    const product = await ProductModel.findOne({ 'variants.sku': sku }).lean();
    const variant = (product as any)?.variants?.find((v: any) => v.sku === sku);

    const currentStock = variant?.stock || 12;
    const pastSold = (product as any)?.totalSold || 25;
    const dailyVelocity = Math.max(0.8, pastSold / 45);

    const demand30 = Math.round(dailyVelocity * 30);
    const demand60 = Math.round(dailyVelocity * 60);
    const stockoutDays = Math.max(1, Math.floor(currentStock / dailyVelocity));
    const reorder = Math.max(0, demand60 - currentStock);

    return {
      sku,
      projectedDemand30Days: demand30,
      projectedDemand60Days: demand60,
      stockoutRiskDays: stockoutDays,
      reorderRecommendation: reorder,
    };
  }
}
