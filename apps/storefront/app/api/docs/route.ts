import { NextResponse } from 'next/server';

export async function GET() {
  const openApiSpec = {
    openapi: '3.0.3',
    info: {
      title: 'Project NEXUS Commerce API',
      version: '1.0.0',
      description: 'Enterprise REST API specification for NEXUS Contemporary Luxury Storefront and Operations Console.',
    },
    servers: [
      { url: 'http://localhost:3000', description: 'Storefront Local API Gateway' },
      { url: 'http://localhost:3001', description: 'Admin Operations Local Gateway' },
      { url: 'https://api.nexus-store.com', description: 'Production Gateway' },
    ],
    paths: {
      '/api/products': {
        get: {
          summary: 'Query faceted catalog with server-side pagination',
          parameters: [
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 16 } },
            { name: 'q', in: 'query', schema: { type: 'string' } },
            { name: 'category', in: 'query', schema: { type: 'string' } },
            { name: 'sort', in: 'query', schema: { type: 'string', enum: ['newest', 'price_asc', 'price_desc', 'rating'] } },
          ],
          responses: {
            200: { description: 'Catalog items with pagination metadata' },
          },
        },
      },
      '/api/ai/chat': {
        post: {
          summary: 'AI Shopping Assistant conversational styling inquiry',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', properties: { message: { type: 'string' } } } } },
          },
          responses: { 200: { description: 'Styling recommendation and suggested product matches' } },
        },
      },
      '/api/ai/outfit': {
        get: {
          summary: 'Algorithmic outfit builder by occasion',
          parameters: [{ name: 'occasion', in: 'query', schema: { type: 'string' } }],
          responses: { 200: { description: 'Synthesized outerwear, trousers, accessories ensemble' } },
        },
      },
      '/api/ai/size': {
        post: {
          summary: 'AI Size recommender from body measurements',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { chest: { type: 'number' }, waist: { type: 'number' }, heightCm: { type: 'number' }, weightKg: { type: 'number' } },
                },
              },
            },
          },
          responses: { 200: { description: 'Recommended size and fit profile' } },
        },
      },
      '/api/reviews': {
        get: { summary: 'Get verified product reviews by product ID' },
        post: { summary: 'Submit review with rating, photos, and verified purchase badge' },
      },
      '/api/loyalty': {
        get: { summary: 'Get user points balance and membership tier' },
        post: { summary: 'Redeem loyalty points for checkout discounts' },
      },
      '/api/currency': {
        get: { summary: 'Convert amount from INR to USD, EUR, GBP, or AED' },
      },
      '/api/checkout': {
        post: { summary: 'Initiate order, lock inventory, and create Razorpay order' },
      },
      '/api/checkout/verify': {
        post: { summary: 'Verify Razorpay HMAC-SHA256 signature and confirm order' },
      },
      '/api/webhooks/razorpay': {
        post: { summary: 'Razorpay webhook listener for asynchronous payment capture' },
      },
    },
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  };

  return NextResponse.json(openApiSpec);
}
