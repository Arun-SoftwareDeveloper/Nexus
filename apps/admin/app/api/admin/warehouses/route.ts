import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, WarehouseModel } from '@nexus/db';

const DEFAULT_WAREHOUSES = [
  {
    code: 'BOM-01',
    name: 'Mumbai Central Fulfillment Hub',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400001',
    capacityUnits: 75000,
    isActive: true,
  },
  {
    code: 'BLR-02',
    name: 'Bengaluru Tech Park Logistics Center',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
    capacityUnits: 60000,
    isActive: true,
  },
  {
    code: 'DEL-03',
    name: 'Delhi NCR Northern Gateway Hub',
    city: 'New Delhi',
    state: 'Delhi',
    pincode: '110001',
    capacityUnits: 50000,
    isActive: true,
  },
];

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    let warehouses = await WarehouseModel.find({}).lean();

    if (warehouses.length === 0) {
      await WarehouseModel.insertMany(DEFAULT_WAREHOUSES);
      warehouses = await WarehouseModel.find({}).lean();
    }

    return NextResponse.json({
      success: true,
      data: warehouses,
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: { code: 'WAREHOUSES_GET_FAILED', message: error.message },
    }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    await connectToDatabase();

    const warehouse = await WarehouseModel.create(body);

    return NextResponse.json({
      success: true,
      data: warehouse,
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: { code: 'WAREHOUSE_CREATE_FAILED', message: error.message },
    }, { status: 400 });
  }
}
