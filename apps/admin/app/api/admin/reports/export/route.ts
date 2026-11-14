import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, OrderModel, ProductModel, UserModel } from '@nexus/db';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || 'orders';

    let csvContent = '';
    let filename = `nexus_${type}_export_${Date.now()}.csv`;

    if (type === 'orders') {
      const orders = await OrderModel.find({})
        .sort({ createdAt: -1 })
        .limit(1000)
        .lean();

      const headers = ['Order Number', 'Date', 'Customer Name', 'City', 'State', 'Status', 'Payment Method', 'Payment Status', 'Items Count', 'Gross Total (INR)'];
      const rows = orders.map((o) => {
        const date = new Date(o.createdAt).toISOString().split('T')[0];
        const name = (o.shippingAddress?.fullName || 'Customer').replace(/,/g, '');
        const city = (o.shippingAddress?.city || '').replace(/,/g, '');
        const state = (o.shippingAddress?.state || '').replace(/,/g, '');
        const itemsCount = o.items?.length || 0;
        const total = (o.grandTotal / 100).toFixed(2);
        return [o.orderNumber, date, name, city, state, o.status, o.paymentMethod, o.paymentStatus, itemsCount, total].join(',');
      });

      csvContent = [headers.join(','), ...rows].join('\n');
    } else if (type === 'inventory') {
      const products = await ProductModel.find({ status: 'active' })
        .select('title brand variants')
        .limit(2000)
        .lean();

      const headers = ['SKU', 'Title', 'Brand', 'Size', 'Color', 'Selling Price (INR)', 'Cost Price (INR)', 'Stock', 'Asset Valuation (INR)'];
      const rows: string[] = [];

      for (const p of products) {
        if (Array.isArray(p.variants)) {
          for (const v of p.variants) {
            const title = (p.title || '').replace(/,/g, '');
            const brand = (p.brand || 'NEXUS').replace(/,/g, '');
            const size = (v.attributeCombination?.Size || '').replace(/,/g, '');
            const color = (v.attributeCombination?.Color || '').replace(/,/g, '');
            const price = ((v.price || 0) / 100).toFixed(2);
            const cost = ((v.costPrice || 0) / 100).toFixed(2);
            const stock = v.stock || 0;
            const valuation = (((v.costPrice || 0) * stock) / 100).toFixed(2);
            rows.push([v.sku, title, brand, size, color, price, cost, stock, valuation].join(','));
          }
        }
      }

      csvContent = [headers.join(','), ...rows].join('\n');
    } else if (type === 'customers') {
      const customers = await UserModel.find({ role: 'customer' })
        .sort({ createdAt: -1 })
        .limit(1000)
        .lean();

      const headers = ['Customer Name', 'Email', 'Phone', 'City', 'State', 'Verified', 'Created Date'];
      const rows = customers.map((c) => {
        const name = `${c.firstName || ''} ${c.lastName || ''}`.trim().replace(/,/g, '');
        const addr = c.addresses?.[0];
        const city = (addr?.city || '').replace(/,/g, '');
        const state = (addr?.state || '').replace(/,/g, '');
        const date = new Date(c.createdAt).toISOString().split('T')[0];
        return [name, c.email, c.phone || '', city, state, c.isEmailVerified ? 'Yes' : 'No', date].join(',');
      });

      csvContent = [headers.join(','), ...rows].join('\n');
    } else {
      return NextResponse.json({ success: false, error: 'Invalid report type' }, { status: 400 });
    }

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
