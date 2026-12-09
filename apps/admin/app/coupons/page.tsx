'use client';

import React, { useState, useEffect } from 'react';
import {
  Tag,
  Plus,
  Search,
  CheckCircle2,
  Calendar,
  Percent,
  Trash2,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { Input, Dropdown, Button, Badge, Card, Modal } from '@/components/ui';

interface CouponItem {
  id: string;
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  minOrderValue: number;
  maxDiscountCap?: number;
  usageCount: number;
  usageLimit: number;
  validUntil: string;
  isActive: boolean;
}

const INITIAL_COUPONS: CouponItem[] = [
  {
    id: 'cpn_1',
    code: 'SAVE10',
    discountType: 'PERCENTAGE',
    discountValue: 10,
    minOrderValue: 2000,
    maxDiscountCap: 1000,
    usageCount: 142,
    usageLimit: 500,
    validUntil: '2026-12-31',
    isActive: true,
  },
  {
    id: 'cpn_2',
    code: 'FIRST100',
    discountType: 'FIXED',
    discountValue: 500,
    minOrderValue: 2500,
    usageCount: 310,
    usageLimit: 1000,
    validUntil: '2026-12-31',
    isActive: true,
  },
  {
    id: 'cpn_3',
    code: 'FESTIVE25',
    discountType: 'PERCENTAGE',
    discountValue: 25,
    minOrderValue: 5000,
    maxDiscountCap: 2500,
    usageCount: 88,
    usageLimit: 200,
    validUntil: '2026-11-20',
    isActive: true,
  },
];

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<CouponItem[]>(INITIAL_COUPONS);
  const [showModal, setShowModal] = useState(false);

  // New coupon form state
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'PERCENTAGE' | 'FIXED'>('PERCENTAGE');
  const [discountValue, setDiscountValue] = useState('10');
  const [minOrderValue, setMinOrderValue] = useState('2000');
  const [maxDiscountCap, setMaxDiscountCap] = useState('1000');
  const [usageLimit, setUsageLimit] = useState('500');

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const newCoupon: CouponItem = {
      id: `cpn_${Date.now()}`,
      code: code.toUpperCase().trim(),
      discountType,
      discountValue: Number(discountValue),
      minOrderValue: Number(minOrderValue),
      maxDiscountCap: discountType === 'PERCENTAGE' ? Number(maxDiscountCap) : undefined,
      usageCount: 0,
      usageLimit: Number(usageLimit),
      validUntil: '2026-12-31',
      isActive: true,
    };
    setCoupons((prev) => [newCoupon, ...prev]);
    setShowModal(false);
    setCode('');
    alert(`Coupon ${newCoupon.code} created and live!`);
  };

  const handleDelete = (id: string) => {
    setCoupons((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <AdminShell
      title="Coupons & Promotional Rules"
      subtitle="Manage promotional discount codes, cart minimum order thresholds, and redemption quotas."
      actions={
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-[#1A1A2E] hover:bg-black text-white rounded-xl text-xs font-semibold inline-flex items-center gap-2 shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          <span>Create Coupon</span>
        </button>
      }
    >
      {/* Coupon List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {coupons.map((c) => (
          <div
            key={c.id}
            className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm relative overflow-hidden flex flex-col justify-between"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-100/30 rounded-bl-full pointer-events-none" />

            <div>
              <div className="flex justify-between items-start mb-3">
                <span className="px-3 py-1 bg-[#1A1A2E] text-[#E8C547] font-mono font-bold text-sm rounded-lg tracking-wider">
                  {c.code}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-50 text-[#2D7A5F] border border-emerald-200">
                  Active
                </span>
              </div>

              <div className="text-xl font-bold text-[#1A1A2E] mb-1">
                {c.discountType === 'PERCENTAGE'
                  ? `${c.discountValue}% OFF`
                  : `₹${c.discountValue} FLAT OFF`}
              </div>
              <p className="text-xs text-gray-500">
                Min Order: ₹{c.minOrderValue.toLocaleString('en-IN')}
                {c.maxDiscountCap && ` • Cap: ₹${c.maxDiscountCap.toLocaleString('en-IN')}`}
              </p>
            </div>

            <div className="border-t border-[#E8E8E4] pt-4 mt-4 text-xs text-gray-600 flex justify-between items-center">
              <div>
                <span className="text-[11px] text-gray-400 block">Redeemed</span>
                <span className="font-bold text-[#1A1A2E]">
                  {c.usageCount} / {c.usageLimit} uses
                </span>
              </div>
              <button
                onClick={() => handleDelete(c.id)}
                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                title="Delete Coupon"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modern Reusable Modal Dialog */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Create New Promotional Coupon"
        subtitle="Configure discount rules, threshold restrictions, and campaign limits"
        size="md"
      >
        <form onSubmit={handleCreateCoupon} className="space-y-4">
          <Input
            label="Coupon Code (Uppercase)"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="e.g. DIWALI20"
            helperText="Code customers will enter during checkout"
          />

          <div className="grid grid-cols-2 gap-3">
            <Dropdown
              label="Discount Type"
              required
              options={[
                { value: 'PERCENTAGE', label: 'Percentage (%)', badge: 'Popular' },
                { value: 'FIXED', label: 'Flat Amount (₹)' },
              ]}
              value={discountType}
              onChange={(val) => setDiscountType(val)}
            />

            <Input
              label="Discount Value"
              type="number"
              required
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              placeholder="10"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Min Order Cart (₹)"
              type="number"
              required
              value={minOrderValue}
              onChange={(e) => setMinOrderValue(e.target.value)}
              placeholder="2000"
            />

            <Input
              label="Max Cap (₹)"
              type="number"
              value={maxDiscountCap}
              onChange={(e) => setMaxDiscountCap(e.target.value)}
              placeholder="1000"
              helperText="Optional max cap"
            />
          </div>

          <Input
            label="Global Usage Limit"
            type="number"
            required
            value={usageLimit}
            onChange={(e) => setUsageLimit(e.target.value)}
            placeholder="500"
            helperText="Maximum allowed redeems across all customers"
          />

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#E8E8E4]">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
            >
              Save & Publish Coupon
            </Button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}
