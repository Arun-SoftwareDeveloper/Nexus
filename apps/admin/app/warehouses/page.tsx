'use client';

import React, { useState, useEffect } from 'react';
import {
  Boxes,
  Plus,
  MapPin,
  CheckCircle2,
  TrendingUp,
  Warehouse as WarehouseIcon,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';

export default function WarehousesAdminPage() {
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');

  useEffect(() => {
    fetch('/api/admin/warehouses')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setWarehouses(data.data);
        }
      })
      .catch(() => {});
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const newWh = {
      code: code.toUpperCase().trim(),
      name,
      city,
      state,
      pincode,
      capacityUnits: 50000,
      isActive: true,
    };

    const res = await fetch('/api/admin/warehouses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newWh),
    });
    const data = await res.json();
    if (data.success) {
      setWarehouses((prev) => [...prev, data.data]);
      setShowModal(false);
      setCode('');
      setName('');
      setCity('');
      setState('');
      setPincode('');
    }
  };

  return (
    <AdminShell
      title="Multi-Warehouse & Fulfillment Hub Network"
      subtitle="Decentralized warehouse node management, intelligent bin routing, and state-level inventory allocation."
      actions={
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-[#1A1A2E] hover:bg-black text-white rounded-xl text-xs font-semibold inline-flex items-center gap-2 shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add Warehouse Hub</span>
        </button>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {warehouses.map((wh) => (
          <div
            key={wh.code}
            className="bg-white p-6 rounded-3xl border border-[#E8E8E4] shadow-sm flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex justify-between items-start mb-2">
                <span className="px-2.5 py-1 bg-[#1A1A2E] text-[#E8C547] font-mono font-bold text-xs rounded-lg">
                  {wh.code}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-[#2D7A5F] border border-emerald-200">
                  Operational
                </span>
              </div>
              <h3 className="font-bold text-base text-[#1A1A2E] mt-2">{wh.name}</h3>
              <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                <MapPin className="w-3.5 h-3.5 text-gray-400" />
                <span>{wh.city}, {wh.state} &bull; {wh.pincode}</span>
              </p>
            </div>

            <div className="border-t border-[#E8E8E4] pt-4 space-y-2 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Storage Utilization</span>
                <span className="font-bold text-[#1A1A2E]">68% Capacity</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                <div className="bg-[#1A1A2E] h-full rounded-full w-[68%]" />
              </div>
              <span className="text-[10px] text-gray-400 block pt-1">
                Serving express 24h dispatch for PIN codes starting {wh.pincode.slice(0, 2)}xxx
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-[#1A1A2E] border-b border-[#E8E8E4] pb-3">
              Register New Fulfillment Hub
            </h3>
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1">Hub Identifier Code (e.g. HYD-04)</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl font-mono uppercase font-bold"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Facility Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold mb-1">Hub PIN Code</label>
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl font-mono font-bold"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#1A1A2E] text-white font-bold rounded-xl"
                >
                  Save Hub
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
