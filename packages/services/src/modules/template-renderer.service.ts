export interface TemplateVariables {
  customer_name?: string;
  product_name?: string;
  product_image?: string;
  product_price?: string;
  cart_items?: string;
  cart_value?: string;
  coupon_code?: string;
  coupon_discount?: string;
  order_number?: string;
  loyalty_points?: string;
  membership_tier?: string;
  shop_url?: string;
  [key: string]: string | undefined;
}

export class TemplateRendererService {
  /**
   * Safely render a template string with variable interpolation.
   * Prevents XSS by escaping HTML special characters in variable values.
   */
  static render(template: string, variables: TemplateVariables): string {
    if (!template) return '';

    return template.replace(/{{\s*([\w.]+)\s*}}/g, (_, key) => {
      const val = variables[key];
      if (val === undefined || val === null) {
        return '';
      }
      return this.escapeHtml(String(val));
    });
  }

  /**
   * Escape HTML special characters for email/push body safety.
   */
  static escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Generates a sample preview of a template with standard luxury e-commerce test variables.
   */
  static generatePreview(template: string, customVars?: Partial<TemplateVariables>): string {
    const defaultSampleVars: TemplateVariables = {
      customer_name: 'Vikramaditya',
      product_name: 'Italian Wool Double-Breasted Blazer',
      product_image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=600',
      product_price: '₹8,499',
      cart_items: 'Double-Breasted Blazer, Pleated Charcoal Trousers',
      cart_value: '₹12,298',
      coupon_code: 'ATELIER10',
      coupon_discount: '10%',
      order_number: 'NX-8921-26',
      loyalty_points: '1,250',
      membership_tier: 'Gold',
      shop_url: 'https://nexus-store.com',
      ...customVars,
    };

    return this.render(template, defaultSampleVars);
  }

  /**
   * Extract list of variables required by a template string.
   */
  static extractVariables(template: string): string[] {
    const matches = template.matchAll(/{{\s*([\w.]+)\s*}}/g);
    const set = new Set<string>();
    for (const m of matches) {
      if (m[1]) set.add(m[1]);
    }
    return Array.from(set);
  }
}
