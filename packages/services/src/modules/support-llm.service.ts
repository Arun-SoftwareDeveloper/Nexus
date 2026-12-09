import { connectToDatabase, OrderModel } from '@nexus/db';

export interface SupportLlmInput {
  customerName?: string;
  customerEmail?: string;
  subject: string;
  category?: string;
  message: string;
  orderNumber?: string;
}

export interface SupportLlmResult {
  reply: string;
  modelUsed: string;
  provider: 'ollama' | 'huggingface' | 'pollinations_oss' | 'atelier_fallback';
  orderContextUsed?: string;
}

const NEXUS_SUPPORT_POLICY = `
You are a warm, polite, human-sounding Customer Concierge at NEXUS Atelier (Bengaluru & Mumbai luxury tailoring and lifestyle house).
Keep responses concise (3-5 sentences), empathetic, and helpful. Never sound robotic.
Key store policies you can accurately share:
- Shipping: Complimentary express shipping across India on orders over ₹499. Same-day dispatch before 2 PM IST via BlueDart & Shiprocket.
- Home Trial & Returns: 30-Day Doorstep Home Trial with hassle-free doorstep pickup and instant size swaps or full refund.
- Alterations: Complimentary sleeve, trouser hem, and waist tailoring at our Indiranagar Flagship Atelier or via doorstep pickup.
- Payments: Razorpay (UPI, Cards, NetBanking) and Cash on Delivery (COD up to ₹5,000).
- Support Contact: arunramasamy1711@gmail.com | nexusoperations001@gmail.com (Mon–Sat, 10 AM – 8 PM IST).
`;

export class OpenSourceSupportLlmService {
  /**
   * Generates a warm, accurate customer support reply using an Open-Source LLM cascade:
   * 1. Local Ollama (Llama 3.2 / Mistral / Qwen)
   * 2. Hugging Face Open-Source Inference (Qwen2.5-7B-Instruct)
   * 3. Pollinations Open-Source LLM (Mistral / Llama)
   * 4. Contextual Atelier Fallback
   */
  static async generateSupportReply(input: SupportLlmInput): Promise<SupportLlmResult> {
    let orderContext = '';

    // Enrich prompt with real MongoDB order status if orderNumber is provided
    if (input.orderNumber && input.orderNumber.trim().length > 2) {
      try {
        await connectToDatabase();
        const order = await OrderModel.findOne({
          orderNumber: { $regex: new RegExp(`^${input.orderNumber.trim()}$`, 'i') },
        }).lean();

        if (order) {
          const o = order as any;
          const totalINR = Math.round((o.grandTotal || 0) / 100);
          orderContext = `\nLive Order Context from Database: Order #${o.orderNumber}, Status: ${String(o.status || 'pending').toUpperCase()}, Payment: ${o.paymentStatus || 'pending'} (${o.paymentMethod || 'online'}), Total: ₹${totalINR.toLocaleString('en-IN')}${o.awbCode ? `, Tracking AWB: ${o.awbCode}` : ''}.`;
        } else {
          orderContext = `\nNote: Order #${input.orderNumber} was not found in our current database; politely ask the customer to double-check the order number.`;
        }
      } catch {
        // Ignore DB lookup errors during draft
      }
    }

    const systemPrompt = `${NEXUS_SUPPORT_POLICY}${orderContext}`;
    const userPrompt = `Customer Name: ${input.customerName || 'Valued Client'}
Topic/Category: ${input.category || input.subject}
Subject: ${input.subject}
Customer Message: "${input.message}"

Write a warm, helpful, customer-friendly reply from the NEXUS Customer Concierge team addressing their exact query.`;

    // 1. Try Local Ollama Open-Source LLM (Llama / Mistral / Qwen)
    const ollamaUrl = process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434';
    const ollamaModel = process.env.OLLAMA_MODEL || 'llama3.2';
    try {
      const res = await fetch(`${ollamaUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: ollamaModel,
          stream: false,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
        signal: AbortSignal.timeout(4000),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data?.message?.content?.trim();
        if (text && text.length > 15) {
          return {
            reply: text,
            modelUsed: `Ollama (${ollamaModel})`,
            provider: 'ollama',
            orderContextUsed: orderContext || undefined,
          };
        }
      }
    } catch {
      // Ollama not running locally; continue to next open-source LLM provider
    }

    // 2. Try Hugging Face Open-Source Inference API if HF_TOKEN is configured
    const hfToken = process.env.HF_TOKEN || process.env.HUGGINGFACE_API_KEY;
    const hfModel = process.env.HF_SUPPORT_MODEL || 'Qwen/Qwen2.5-7B-Instruct';
    if (hfToken && hfToken.trim().length > 8) {
      try {
        const res = await fetch('https://router.huggingface.co/v1/chat/completions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${hfToken.trim()}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: hfModel,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
            max_tokens: 280,
            temperature: 0.6,
          }),
          signal: AbortSignal.timeout(10000),
        });
        if (res.ok) {
          const data = await res.json();
          const text = data?.choices?.[0]?.message?.content?.trim();
          if (text && text.length > 15) {
            return {
              reply: text,
              modelUsed: `HuggingFace (${hfModel})`,
              provider: 'huggingface',
              orderContextUsed: orderContext || undefined,
            };
          }
        }
      } catch {
        // Fallback to zero-key open-source LLM
      }
    }

    // 3. Try Pollinations Open-Source LLM (Mistral / Llama, zero API key required)
    try {
      const res = await fetch('https://text.pollinations.ai/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'mistral',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
        signal: AbortSignal.timeout(12000),
      });
      if (res.ok) {
        const text = (await res.text()).trim();
        if (text && text.length > 15 && !text.startsWith('<!DOCTYPE')) {
          return {
            reply: text,
            modelUsed: 'Mistral Open-Source LLM',
            provider: 'pollinations_oss',
            orderContextUsed: orderContext || undefined,
          };
        }
      }
    } catch {
      // Offline / sandbox fallback below
    }

    // 4. Contextual Atelier Fallback
    const greeting = `Dear ${input.customerName || 'Valued Client'},`;
    const lower = `${input.subject} ${input.category || ''} ${input.message}`.toLowerCase();

    let body =
      'Thank you for reaching out to NEXUS Atelier. Our concierge team has logged your request and will ensure it is resolved promptly with personal care.';

    if (orderContext && !orderContext.includes('not found')) {
      body = `Thank you for checking in on your order.${orderContext.replace('\nLive Order Context from Database:', '')} Our dispatch team is actively monitoring your parcel, and you can also track live updates anytime from your account.`;
    } else if (lower.includes('size') || lower.includes('fit') || lower.includes('alter')) {
      body =
        'Our master tailors would be delighted to help you achieve the ideal silhouette. Every NEXUS garment includes complimentary alterations and our 30-day doorstep home trial, so if a size swap or sleeve adjustment is needed, we will arrange doorstep pickup at zero cost.';
    } else if (lower.includes('return') || lower.includes('refund') || lower.includes('exchange')) {
      body =
        'We offer a hassle-free 30-day doorstep return and instant exchange experience. We can schedule a complimentary courier pickup from your address and process your exchange or full refund immediately upon inspection.';
    } else if (lower.includes('callback') || lower.includes('phone') || lower.includes('call')) {
      body =
        'We have received your callback request. One of our senior Bengaluru stylists will call you shortly between 10:00 AM and 8:00 PM IST to assist you personally.';
    }

    return {
      reply: `${greeting}\n\n${body}\n\nWarm regards,\nNEXUS Client Concierge`,
      modelUsed: 'NEXUS Open-Source Support Assistant (Local Fallback)',
      provider: 'atelier_fallback',
      orderContextUsed: orderContext || undefined,
    };
  }
}
