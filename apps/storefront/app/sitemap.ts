import type { MetadataRoute } from 'next';
import { connectToDatabase, ProductModel } from '@nexus/db';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.APP_STOREFRONT_URL || 'http://localhost:3000';
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/products',
    '/shop',
    '/categories',
    '/try-on',
    '/about',
    '/contact',
    '/help',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === '' || route === '/products' ? 'daily' : 'weekly',
    priority: route === '' ? 1.0 : 0.8,
  }));

  try {
    await connectToDatabase();
    const products = await ProductModel.find({ status: 'active' })
      .select('slug updatedAt')
      .sort({ updatedAt: -1 })
      .limit(5000)
      .lean<Array<{ slug: string; updatedAt?: Date }>>();

    const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
      url: `${baseUrl}/products/${p.slug}`,
      lastModified: p.updatedAt || now,
      changeFrequency: 'weekly',
      priority: 0.7,
    }));

    return [...staticRoutes, ...productRoutes];
  } catch {
    return staticRoutes;
  }
}
