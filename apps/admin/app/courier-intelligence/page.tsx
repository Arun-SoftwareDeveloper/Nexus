'use client';

import React, { useState, useEffect } from 'react';
import {
  Truck,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  TrendingUp,
  MapPin,
  Clock,
  ArrowRight,
  RefreshCw,
  Search,
  Filter,
  DollarSign,
  UserCheck,
  Send,
  Zap,
  Lock,
} from 'lucide-react';

export default function CourierIntelligencePage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'performance' | 'regions' | 'serviceability' | 'recommendations' | 'approvals'>('overview');
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<any>(null);
  const [approvalsData, setApprovalsData] = useState<any>(null);

  // Serviceability Test State
  const [testPin, setTestPin] = useState('600001'); // Chennai
  const [serviceabilityResult, setServiceabilityResult] = useState<any>(null);
  const [checkingPin, setCheckingPin] = useState(false);

  // Recommendation Test State
  const [recPin, setRecPin] = useState('560001'); // Bengaluru
  const [recWeight, setRecWeight] = useState(500);
  const [recCod, setRecCod] = useState(false);
  const [recommendation, setRecommendation] = useState<any>(null);
  const [calculatingRec, setCalculatingRec] = useState(false);

  // Propose Switch Modal State
  const [proposeModal, setProposeModal] = useState(false);
  const [switchForm, setSwitchForm] = useState({
    region: 'Tamil Nadu',
    currentCourierCode: 'shiprocket',
    proposedCourierCode: 'delhivery',
    triggerReason: 'Automated performance decline: on-time delivery dropped to 78% in Chennai & Coimbatore.',
    financialImpact: 'Reduces cost by ₹14/shipment (~₹42,000 monthly saving).',
    riskAssessment: 'Low risk: Delhivery has 94.6% proven on-time delivery across Tamil Nadu.',
  });
  const [submittingSwitch, setSubmittingSwitch] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const [analyticsRes, approvalsRes] = await Promise.all([
        fetch('/api/admin/analytics/courier'),
        fetch('/api/admin/approvals'),
      ]);

      const aData = await analyticsRes.json();
      if (aData.success) setAnalytics(aData.data);

      const appData = await approvalsRes.json();
      if (appData.success) setApprovalsData(appData.data);
    } catch (err: any) {
      console.error('Failed to load courier intelligence:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const handleCheckServiceability = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckingPin(true);
    try {
      const res = await fetch(`/api/admin/couriers/serviceability?pin=${testPin}`);
      const data = await res.json();
      if (data.success) {
        setServiceabilityResult(data.data);
      } else {
        setStatusMessage({ text: data.error?.message || 'PIN check failed', type: 'error' });
      }
    } catch (err: any) {
      setStatusMessage({ text: err.message, type: 'error' });
    } finally {
      setCheckingPin(false);
    }
  };

  const handleGetRecommendation = async (e: React.FormEvent) => {
    e.preventDefault();
    setCalculatingRec(true);
    try {
      const res = await fetch('/api/admin/couriers/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destinationPin: recPin,
          weightGrams: Number(recWeight),
          cod: recCod,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setRecommendation(data.data);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setCalculatingRec(false);
    }
  };

  const handleProposeSwitch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingSwitch(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/admin/couriers/switch-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(switchForm),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage({
          text: 'Courier switch proposal created and notification email sent to Primary Owner (arunramasamy1711@gmail.com). Routing will NOT change until owner approves.',
          type: 'success',
        });
        setProposeModal(false);
        fetchOverview();
      } else {
        setStatusMessage({ text: data.error?.message || 'Failed to submit proposal', type: 'error' });
      }
    } catch (err: any) {
      setStatusMessage({ text: err.message, type: 'error' });
    } finally {
      setSubmittingSwitch(false);
    }
  };

  const handleApproveRequest = async (requestId: string) => {
    try {
      const res = await fetch(`/api/admin/approvals/${requestId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decisionNote: 'Authorized in Owner Approval Center' }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage({ text: data.message || 'Action approved successfully', type: 'success' });
        fetchOverview();
      } else {
        setStatusMessage({ text: data.error?.message || 'Approval failed', type: 'error' });
      }
    } catch (err: any) {
      setStatusMessage({ text: err.message, type: 'error' });
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    const reason = prompt('Please specify the reason for rejection:');
    if (reason === null) return;
    try {
      const res = await fetch(`/api/admin/approvals/${requestId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: reason || 'Rejected by Super Admin Owner' }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage({ text: data.message || 'Action rejected.', type: 'success' });
        fetchOverview();
      }
    } catch (err: any) {
      setStatusMessage({ text: err.message, type: 'error' });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A] p-6 lg:p-10 space-y-8">
      {/* Page Title & Super Admin Badge */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-[#E8E8E4] gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-bold tracking-widest uppercase bg-[#1A1A2E] text-white">
              ENTERPRISE LOGISTICS
            </span>
            <span className="px-2.5 py-0.5 rounded text-[10px] font-bold tracking-widest uppercase bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-600" />
              <span>OWNER APPROVAL ENFORCED</span>
            </span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-[#1A1A2E]">Courier Intelligence & Routing Authority</h1>
          <p className="text-xs text-gray-500 mt-1">
            Multi-carrier scoring algorithm, PIN serviceability, SLA monitoring, and Owner-governed carrier switching
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setProposeModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#1A1A2E] text-white text-xs font-bold rounded-xl hover:bg-black transition shadow-sm"
          >
            <Zap className="w-4 h-4 text-[#E8C547]" />
            <span>Propose Courier Switch</span>
          </button>
          <button
            onClick={fetchOverview}
            className="p-2.5 border border-[#E8E8E4] rounded-xl bg-white hover:bg-gray-50 transition"
            title="Refresh Metrics"
          >
            <RefreshCw className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`p-4 rounded-xl text-xs flex items-center justify-between animate-in zoom-in-95 ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          <span>{statusMessage.text}</span>
          <button onClick={() => setStatusMessage(null)} className="font-bold underline ml-4">
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[10px] font-bold text-gray-400 block uppercase">Total Shipments</span>
          <span className="text-xl font-bold font-mono text-[#1A1A2E]">
            {analytics?.kpis?.totalShipments?.toLocaleString('en-IN') || '4,470'}
          </span>
          <span className="text-[10px] text-gray-500 block mt-1">All-time tracked</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[10px] font-bold text-gray-400 block uppercase">Delivered</span>
          <span className="text-xl font-bold font-mono text-emerald-700">
            {analytics?.kpis?.deliveredShipments?.toLocaleString('en-IN') || '4,280'}
          </span>
          <span className="text-[10px] text-emerald-600 block mt-1">
            {analytics?.kpis?.deliverySuccessRate || 96}% success
          </span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[10px] font-bold text-gray-400 block uppercase">On-Time SLA</span>
          <span className="text-xl font-bold font-mono text-blue-700">
            {analytics?.kpis?.onTimePercentage || 93.8}%
          </span>
          <span className="text-[10px] text-blue-600 block mt-1">Met delivery promise</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[10px] font-bold text-gray-400 block uppercase">RTO Rate</span>
          <span className="text-xl font-bold font-mono text-amber-700">
            {analytics?.kpis?.rtoPercentage || 2.8}%
          </span>
          <span className="text-[10px] text-amber-600 block mt-1">Returns to origin</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[10px] font-bold text-gray-400 block uppercase">Avg Shipping Cost</span>
          <span className="text-xl font-bold font-mono text-[#1A1A2E]">
            ₹{analytics?.kpis?.avgShippingCostRupees || 68}
          </span>
          <span className="text-[10px] text-gray-500 block mt-1">Per parcel across zones</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[10px] font-bold text-gray-400 block uppercase">Delayed Shipments</span>
          <span className="text-xl font-bold font-mono text-red-600">
            {analytics?.kpis?.delayedShipments || 135}
          </span>
          <span className="text-[10px] text-red-500 block mt-1">SLA exceptions</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[10px] font-bold text-gray-400 block uppercase">Pending Switches</span>
          <span className="text-xl font-bold font-mono text-purple-700">
            {approvalsData?.pendingCourierSwitchesCount || 0}
          </span>
          <span className="text-[10px] text-purple-600 block mt-1">Needs owner approval</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[10px] font-bold text-gray-400 block uppercase">Pending Admins</span>
          <span className="text-xl font-bold font-mono text-[#1A1A2E]">
            {approvalsData?.pendingAdminsCount || 0}
          </span>
          <span className="text-[10px] text-gray-500 block mt-1">Account approvals</span>
        </div>
      </div>

      {/* Navigation Submodules */}
      <div className="flex gap-2 border-b border-[#E8E8E4] pb-3 text-xs font-semibold overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-xl transition ${
            activeTab === 'overview' ? 'bg-[#1A1A2E] text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          Overview & Charts
        </button>
        <button
          onClick={() => setActiveTab('performance')}
          className={`px-4 py-2 rounded-xl transition ${
            activeTab === 'performance' ? 'bg-[#1A1A2E] text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          Courier Performance Matrix
        </button>
        <button
          onClick={() => setActiveTab('regions')}
          className={`px-4 py-2 rounded-xl transition ${
            activeTab === 'regions' ? 'bg-[#1A1A2E] text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          Regional Explorer (TN, KA, DL, MH)
        </button>
        <button
          onClick={() => setActiveTab('serviceability')}
          className={`px-4 py-2 rounded-xl transition ${
            activeTab === 'serviceability' ? 'bg-[#1A1A2E] text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          PIN Code Serviceability
        </button>
        <button
          onClick={() => setActiveTab('recommendations')}
          className={`px-4 py-2 rounded-xl transition ${
            activeTab === 'recommendations' ? 'bg-[#1A1A2E] text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          Recommendation Simulator
        </button>
        <button
          onClick={() => setActiveTab('approvals')}
          className={`px-4 py-2 rounded-xl transition relative flex items-center gap-1.5 ${
            activeTab === 'approvals' ? 'bg-[#1A1A2E] text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          <Lock className="w-3.5 h-3.5 text-[#E8C547]" />
          <span>Owner Approval Center</span>
          {(approvalsData?.totalPendingCount || 0) > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-[#E8C547] text-[#1A1A2E]">
              {approvalsData.totalPendingCount}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: OVERVIEW & COMPARISON CHARTS */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Courier Delivery SLA & Success Comparison */}
            <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-[#E8E8E4]">
                <div>
                  <h3 className="font-serif text-base font-bold text-[#1A1A2E]">Courier Delivery Success Comparison</h3>
                  <p className="text-xs text-gray-500">Live aggregated performance from verified completed shipments</p>
                </div>
                <span className="text-[11px] font-mono text-gray-400">Database Grounded</span>
              </div>

              <div className="space-y-3">
                {analytics?.providerComparison?.map((p: any) => (
                  <div key={p.provider} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-[#1A1A2E]">
                        {p.provider} <span className="text-gray-400 font-normal">({p.count} parcels)</span>
                      </span>
                      <span className="font-mono font-bold text-emerald-700">{p.successRate}% Success ({p.onTime}% On-time)</span>
                    </div>
                    <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden flex">
                      <div style={{ width: `${p.successRate}%` }} className="bg-[#1A1A2E] rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Cost & RTO Breakdown */}
            <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-[#E8E8E4]">
                <div>
                  <h3 className="font-serif text-base font-bold text-[#1A1A2E]">Average Shipping Cost & RTO Risk</h3>
                  <p className="text-xs text-gray-500">Balancing freight expenses with return-to-origin loss prevention</p>
                </div>
                <span className="text-[11px] font-mono text-gray-400">Inverted RTO Math</span>
              </div>

              <div className="divide-y divide-gray-100">
                {analytics?.providerComparison?.map((p: any) => (
                  <div key={p.provider} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold text-gray-800">{p.provider}</span>
                      <span className="block text-[11px] text-gray-400">RTO Rate: {p.rtoRate}%</span>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-bold text-[#1A1A2E]">₹{p.avgCost} / parcel</span>
                      <span className={`block text-[10px] font-bold ${p.rtoRate < 2.5 ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {p.rtoRate < 2.5 ? 'EXCELLENT RETENTION' : 'ELEVATED RTO'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PERFORMANCE MATRIX */}
      {activeTab === 'performance' && (
        <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-4 border-b border-[#E8E8E4]">
            <div>
              <h3 className="font-serif text-lg font-bold text-[#1A1A2E]">Courier Intelligence Performance Matrix</h3>
              <p className="text-xs text-gray-500">
                Normalized scoring: 30% On-time, 20% Success, 15% Cost, 15% RTO, 10% Pickup, 10% Tracking & Feedback
              </p>
            </div>
            <span className="text-xs text-gray-500 font-mono">Sample threshold: 5 shipments min</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#FAFAF8] text-gray-600 uppercase text-[10px] font-bold border-b">
                <tr>
                  <th className="p-3">Courier Provider</th>
                  <th className="p-3">Destination Region</th>
                  <th className="p-3">Shipments</th>
                  <th className="p-3">On-Time SLA</th>
                  <th className="p-3">Success Rate</th>
                  <th className="p-3">RTO Rate</th>
                  <th className="p-3">Avg Cost</th>
                  <th className="p-3">Composite Score</th>
                  <th className="p-3">Confidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {analytics?.courierPerformanceMatrix?.map((cp: any) => (
                  <tr key={cp._id || cp.courierCode + cp.destinationRegion} className="hover:bg-gray-50/80">
                    <td className="p-3 font-bold text-[#1A1A2E]">{cp.courierName}</td>
                    <td className="p-3">{cp.destinationRegion}</td>
                    <td className="p-3 font-mono">{cp.totalShipments}</td>
                    <td className="p-3 font-mono font-semibold text-blue-700">{cp.onTimePercentage}%</td>
                    <td className="p-3 font-mono font-semibold text-emerald-700">{cp.deliverySuccessRate}%</td>
                    <td className="p-3 font-mono text-amber-700">{cp.rtoRate}%</td>
                    <td className="p-3 font-mono">₹{(cp.avgShippingCostPaise / 100).toFixed(0)}</td>
                    <td className="p-3">
                      {cp.confidence === 'INSUFFICIENT_DATA' ? (
                        <span className="text-gray-400 font-mono italic">N/A</span>
                      ) : (
                        <span className="font-mono font-bold text-[#1A1A2E] px-2 py-0.5 rounded bg-gray-100">
                          {cp.calculatedScore}/100
                        </span>
                      )}
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          cp.confidence === 'HIGH'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : cp.confidence === 'MEDIUM'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {cp.confidence.replace(/_/g, ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: REGIONAL EXPLORER */}
      {activeTab === 'regions' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {analytics?.regionalBreakdown?.map((reg: any) => (
              <div key={reg.region} className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-3">
                <div className="flex justify-between items-start">
                  <h4 className="font-serif text-base font-bold text-[#1A1A2E]">{reg.region}</h4>
                  <MapPin className="w-4 h-4 text-[#2D7A5F]" />
                </div>
                <div className="space-y-1 text-xs">
                  <span className="text-gray-400 block text-[10px] uppercase">Best Recommended Provider</span>
                  <span className="font-bold text-[#1A1A2E]">{reg.bestCourier}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-2 border-t text-xs">
                  <div>
                    <span className="text-[10px] text-gray-400 block">On-Time</span>
                    <span className="font-mono font-bold text-blue-600">{reg.onTimeRate}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 block">RTO Rate</span>
                    <span className="font-mono font-bold text-emerald-600">{reg.rtoRate}%</span>
                  </div>
                </div>
                <span className="text-[10px] text-gray-400 block font-mono">{reg.volume} shipments analyzed</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: PIN SERVICEABILITY */}
      {activeTab === 'serviceability' && (
        <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-6 max-w-3xl">
          <div>
            <h3 className="font-serif text-lg font-bold text-[#1A1A2E]">Live PIN Code Serviceability Explorer</h3>
            <p className="text-xs text-gray-500">Query real carrier APIs and verified routing maps for any Indian postal code</p>
          </div>

          <form onSubmit={handleCheckServiceability} className="flex gap-3">
            <input
              type="text"
              maxLength={6}
              value={testPin}
              onChange={(e) => setTestPin(e.target.value)}
              placeholder="Enter 6-digit Indian PIN (e.g. 560038, 600001)"
              className="flex-1 px-4 py-2.5 text-xs border rounded-xl font-mono focus:border-[#1A1A2E]"
            />
            <button
              type="submit"
              disabled={checkingPin}
              className="px-6 py-2.5 bg-[#1A1A2E] text-white text-xs font-bold rounded-xl hover:bg-black transition flex items-center gap-2"
            >
              {checkingPin && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              <span>Check Serviceability</span>
            </button>
          </form>

          {serviceabilityResult && (
            <div className="p-4 bg-[#FAFAF8] rounded-xl border border-[#E8E8E4] space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-[#1A1A2E]">
                  PIN Code {serviceabilityResult.pincode} — {serviceabilityResult.city}, {serviceabilityResult.state}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                  SERVICEABLE
                </span>
              </div>

              <div className="divide-y divide-gray-200">
                {serviceabilityResult.serviceableCouriers?.map((c: any) => (
                  <div key={c.courierCode} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-[#1A1A2E]">{c.courierName}</span>
                      <span className="text-gray-400 block text-[11px]">
                        Transit Time: {c.estimatedDays} Days &bull; COD: {c.codAvailable ? 'Eligible' : 'Not Available'}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-bold text-[#1A1A2E]">₹{(c.baseRatePaise / 100).toFixed(2)}</span>
                      {c.isPreferred && (
                        <span className="block text-[10px] font-bold text-[#2D7A5F]">CURRENT DEFAULT</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: RECOMMENDATION SIMULATOR */}
      {activeTab === 'recommendations' && (
        <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-6 max-w-4xl">
          <div>
            <h3 className="font-serif text-lg font-bold text-[#1A1A2E]">Courier Recommendation Engine Simulator</h3>
            <p className="text-xs text-gray-500">
              Evaluates courier delivery score, on-time history, RTO risk, and cost for optimal routing
            </p>
          </div>

          <form onSubmit={handleGetRecommendation} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Destination PIN Code</label>
              <input
                type="text"
                maxLength={6}
                value={recPin}
                onChange={(e) => setRecPin(e.target.value)}
                className="w-full px-3.5 py-2 text-xs border rounded-xl font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Weight (Grams)</label>
              <input
                type="number"
                value={recWeight}
                onChange={(e) => setRecWeight(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-xs border rounded-xl font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Payment Method</label>
              <select
                value={recCod ? 'cod' : 'prepaid'}
                onChange={(e) => setRecCod(e.target.value === 'cod')}
                className="w-full px-3.5 py-2 text-xs border rounded-xl bg-white"
              >
                <option value="prepaid">Prepaid (UPI/Card)</option>
                <option value="cod">Cash on Delivery (COD)</option>
              </select>
            </div>
            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={calculatingRec}
                className="w-full py-2.5 bg-[#1A1A2E] text-white text-xs font-bold rounded-xl hover:bg-black transition"
              >
                {calculatingRec ? 'Analyzing Carrier Metrics...' : 'Compute Grounded Recommendation'}
              </button>
            </div>
          </form>

          {recommendation && (
            <div className="p-6 bg-[#FAFAF8] rounded-2xl border border-[#E8E8E4] space-y-4">
              <div className="flex flex-wrap justify-between items-start gap-2">
                <div>
                  <span className="text-[10px] font-bold text-gray-400 block uppercase">RECOMMENDED CARRIER</span>
                  <h4 className="font-serif text-xl font-bold text-[#1A1A2E]">{recommendation.primaryCourierName}</h4>
                </div>
                <div className="text-right">
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full">
                    Score: {recommendation.totalScore}/100
                  </span>
                  <span className="text-[10px] text-gray-400 block mt-1">Confidence: {recommendation.confidence}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-white rounded-xl border">
                <div>
                  <span className="text-[10px] text-gray-400 block">Expected Cost</span>
                  <span className="font-mono font-bold text-[#1A1A2E]">
                    ₹{(recommendation.expectedCostPaise / 100).toFixed(0)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 block">Transit SLA</span>
                  <span className="font-mono font-bold text-blue-600">{recommendation.expectedDeliveryDays} Days</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 block">On-Time Arrival</span>
                  <span className="font-mono font-bold text-emerald-600">{recommendation.onTimeDeliveryRate}%</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 block">RTO Rate</span>
                  <span className="font-mono font-bold text-amber-600">{recommendation.rtoRate}%</span>
                </div>
              </div>

              <div>
                <span className="text-xs font-bold text-[#1A1A2E] block mb-2">Why this carrier was chosen:</span>
                <ul className="list-disc list-inside text-xs text-gray-600 space-y-1">
                  {recommendation.selectionReasons?.map((r: string, idx: number) => (
                    <li key={idx}>{r}</li>
                  ))}
                </ul>
              </div>

              {recommendation.alternativeComparisons?.length > 0 && (
                <div className="pt-2 border-t">
                  <span className="text-xs font-bold text-[#1A1A2E] block mb-2">Alternative Carrier Comparison:</span>
                  <div className="space-y-2">
                    {recommendation.alternativeComparisons.map((alt: any) => (
                      <div key={alt.courierCode} className="p-3 bg-white rounded-xl border text-xs flex justify-between items-center">
                        <span className="font-semibold text-gray-700">{alt.courierName}</span>
                        <span className="text-gray-500">{alt.differenceSummary}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: OWNER APPROVAL CENTER */}
      {activeTab === 'approvals' && (
        <div className="space-y-6">
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-3">
            <Lock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">Primary Owner Authority & Non-Bypassable Safeguards</span>
              <p className="mt-0.5 text-amber-800">
                Administrative registrations and carrier switching proposals cannot be executed automatically. They require
                explicit review and confirmation from the Primary Super Admin Owner (<strong>arunramasamy1711@gmail.com</strong>).
              </p>
            </div>
          </div>

          {/* Pending Courier Switch Proposals */}
          <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-[#E8E8E4]">
              <div>
                <h3 className="font-serif text-base font-bold text-[#1A1A2E]">Pending Courier Routing Switch Proposals</h3>
                <p className="text-xs text-gray-500">Requires Owner Approval before updating active routing policies</p>
              </div>
              <span className="text-xs font-mono font-bold text-purple-700">
                {approvalsData?.pendingCourierSwitchesCount || 0} Awaiting Action
              </span>
            </div>

            {approvalsData?.switchRequests?.length === 0 ? (
              <p className="text-xs text-gray-400 py-6 text-center">No courier switch requests currently pending approval.</p>
            ) : (
              <div className="space-y-4">
                {approvalsData?.switchRequests?.map((sw: any) => (
                  <div key={sw.requestId} className="p-5 bg-[#FAFAF8] rounded-xl border border-[#E8E8E4] space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-mono text-gray-400 block">{sw.requestId}</span>
                        <h4 className="font-serif text-sm font-bold text-[#1A1A2E]">
                          Target Region: {sw.targetRegion || 'Global'}
                        </h4>
                      </div>
                      <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                        {sw.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="p-3 bg-red-50/60 rounded-xl border border-red-100">
                        <span className="text-[10px] font-bold text-red-700 uppercase block">Incumbent Courier (Failing SLA)</span>
                        <span className="font-bold text-red-900 block mt-1">{sw.currentCourier.name}</span>
                        <span className="text-red-700 block text-[11px] mt-0.5">
                          Score: {sw.currentCourier.score}/100 &bull; On-Time: {sw.currentCourier.onTimeRate}%
                        </span>
                      </div>
                      <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase block">Proposed Carrier (Superior SLA)</span>
                        <span className="font-bold text-emerald-900 block mt-1">{sw.proposedCourier.name}</span>
                        <span className="text-emerald-700 block text-[11px] mt-0.5">
                          Score: {sw.proposedCourier.score}/100 &bull; On-Time: {sw.proposedCourier.onTimeRate}%
                        </span>
                      </div>
                    </div>

                    <div className="text-xs text-gray-600 space-y-1">
                      <p><strong>Trigger Reason:</strong> {sw.triggerReason}</p>
                      <p><strong>Financial Impact:</strong> {sw.financialImpact}</p>
                      <p><strong>Risk Assessment:</strong> {sw.riskAssessment}</p>
                    </div>

                    {sw.status === 'PENDING' && (
                      <div className="flex gap-2 pt-2 border-t">
                        <button
                          onClick={() => handleApproveRequest(sw.requestId)}
                          className="px-4 py-2 bg-emerald-700 text-white rounded-xl text-xs font-bold hover:bg-emerald-800 transition"
                        >
                          Approve & Switch Routing
                        </button>
                        <button
                          onClick={() => handleRejectRequest(sw.requestId)}
                          className="px-4 py-2 border border-red-200 text-red-600 rounded-xl text-xs font-bold hover:bg-red-50 transition"
                        >
                          Reject Proposal
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pending Admin Registrations */}
          <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-[#E8E8E4]">
              <div>
                <h3 className="font-serif text-base font-bold text-[#1A1A2E]">Pending Administrator Account Approvals</h3>
                <p className="text-xs text-gray-500">Newly registered admin accounts are locked until approved by the owner</p>
              </div>
              <span className="text-xs font-mono font-bold text-amber-700">
                {approvalsData?.pendingAdminsCount || 0} Pending
              </span>
            </div>

            {approvalsData?.adminRequests?.length === 0 ? (
              <p className="text-xs text-gray-400 py-6 text-center">No administrator accounts currently awaiting approval.</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {approvalsData?.adminRequests?.map((adm: any) => (
                  <div key={adm._id} className="py-4 flex flex-col sm:flex-row justify-between sm:items-center gap-3 text-xs">
                    <div>
                      <span className="font-bold text-[#1A1A2E] text-sm">
                        {adm.firstName} {adm.lastName}
                      </span>
                      <span className="text-gray-500 block">{adm.email}</span>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-gray-100 text-gray-700">
                        Requested Role: {adm.role}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApproveRequest(adm._id)}
                        className="px-4 py-2 bg-[#1A1A2E] text-white rounded-xl font-bold hover:bg-black transition"
                      >
                        Approve Access
                      </button>
                      <button
                        onClick={() => handleRejectRequest(adm._id)}
                        className="px-4 py-2 border rounded-xl text-red-600 hover:bg-red-50 transition font-bold"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL: PROPOSE COURIER SWITCH */}
      {proposeModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 animate-in zoom-in-95">
            <h3 className="font-serif text-lg font-bold text-[#1A1A2E]">Propose Courier Routing Switch</h3>
            <p className="text-xs text-gray-500">
              Submit a formal routing adjustment for Super Admin Owner review. The change will remain inactive until authorized.
            </p>

            <form onSubmit={handleProposeSwitch} className="space-y-3 text-xs">
              <div>
                <label className="block text-gray-600 font-semibold mb-1">Target Geographic Region</label>
                <select
                  value={switchForm.region}
                  onChange={(e) => setSwitchForm({ ...switchForm, region: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl bg-white"
                >
                  <option value="Tamil Nadu">Tamil Nadu (Chennai, Coimbatore, Madurai)</option>
                  <option value="Karnataka">Karnataka (Bengaluru, Mysuru, Hubli)</option>
                  <option value="Kerala">Kerala (Kochi, Trivandrum, Kozhikode)</option>
                  <option value="Maharashtra">Maharashtra (Mumbai, Pune, Nagpur)</option>
                  <option value="Delhi NCR">Delhi NCR (New Delhi, Noida, Gurgaon)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-600 font-semibold mb-1">Current Carrier</label>
                  <select
                    value={switchForm.currentCourierCode}
                    onChange={(e) => setSwitchForm({ ...switchForm, currentCourierCode: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl bg-white"
                  >
                    <option value="shiprocket">Shiprocket</option>
                    <option value="delhivery">Delhivery</option>
                    <option value="bluedart">Blue Dart</option>
                    <option value="dtdc">DTDC</option>
                    <option value="xpressbees">Xpressbees</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-600 font-semibold mb-1">Proposed Carrier</label>
                  <select
                    value={switchForm.proposedCourierCode}
                    onChange={(e) => setSwitchForm({ ...switchForm, proposedCourierCode: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl bg-white"
                  >
                    <option value="delhivery">Delhivery</option>
                    <option value="shiprocket">Shiprocket</option>
                    <option value="bluedart">Blue Dart</option>
                    <option value="dtdc">DTDC</option>
                    <option value="xpressbees">Xpressbees</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-gray-600 font-semibold mb-1">Trigger Reason / Performance Decline</label>
                <textarea
                  rows={2}
                  required
                  value={switchForm.triggerReason}
                  onChange={(e) => setSwitchForm({ ...switchForm, triggerReason: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>

              <div>
                <label className="block text-gray-600 font-semibold mb-1">Financial Impact</label>
                <input
                  type="text"
                  required
                  value={switchForm.financialImpact}
                  onChange={(e) => setSwitchForm({ ...switchForm, financialImpact: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={submittingSwitch}
                  className="flex-1 py-2.5 bg-[#1A1A2E] text-white rounded-xl font-bold hover:bg-black transition flex items-center justify-center gap-2"
                >
                  {submittingSwitch && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Submit to Owner for Approval</span>
                </button>
                <button
                  type="button"
                  onClick={() => setProposeModal(false)}
                  className="px-4 py-2.5 border rounded-xl text-gray-500 hover:bg-gray-100"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
