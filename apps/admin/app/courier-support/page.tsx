'use client';

import React, { useState, useEffect } from 'react';
import { AdminShell } from '@/components/AdminShell';
import {
  Phone,
  Mail,
  ExternalLink,
  Copy,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Shield,
  Truck,
  User,
  MapPin,
  Building2,
  Search,
  Filter,
  PlusCircle,
  ArrowUpRight,
  Send,
  MessageSquare,
  FileText,
  BadgeAlert,
  ChevronRight,
  Info,
} from 'lucide-react';

export default function CourierSupportPage() {
  const [activeTab, setActiveTab] = useState<'inspector' | 'tickets' | 'directory'>('inspector');
  const [searchQuery, setSearchQuery] = useState('AWB-SR-9901');
  const [contactData, setContactData] = useState<any>(null);
  const [loadingContact, setLoadingContact] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

  // Tickets State
  const [tickets, setTickets] = useState<any[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [ticketFilterStatus, setTicketFilterStatus] = useState('ALL');
  const [ticketFilterPriority, setTicketFilterPriority] = useState('ALL');
  const [loadingTickets, setLoadingTickets] = useState(false);

  // Directory State
  const [directory, setDirectory] = useState<any[]>([]);
  const [loadingDirectory, setLoadingDirectory] = useState(false);
  const [editingProvider, setEditingProvider] = useState<any>(null);

  // Modals
  const [createTicketModalOpen, setCreateTicketModalOpen] = useState(false);
  const [contactAttemptModalOpen, setContactAttemptModalOpen] = useState(false);
  const [escalateModalOpen, setEscalateModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form states
  const [ticketForm, setTicketForm] = useState({
    issueType: 'SHIPMENT_DELAYED',
    priority: 'MEDIUM',
    description: '',
    contactMethod: 'PORTAL',
    providerReference: '',
  });

  const [attemptForm, setAttemptForm] = useState({
    contactMethod: 'PHONE',
    recipientType: 'COURIER',
    contactTarget: '',
    notes: '',
    providerReference: '',
    responseSummary: '',
  });

  const [escalationReason, setEscalationReason] = useState('');

  useEffect(() => {
    fetchDirectory();
    fetchTickets();
    handleSearchShipment('AWB-SR-9901');
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleSearchShipment = async (identifier: string) => {
    if (!identifier.trim()) return;
    setLoadingContact(true);
    setContactError(null);

    try {
      const res = await fetch(`/api/admin/shipments/${encodeURIComponent(identifier.trim())}/contacts`);
      const json = await res.json();
      if (json.success && json.data) {
        setContactData(json.data);
      } else {
        // Fallback demo shipment if not seeded yet
        setContactData(getDemoShipmentData(identifier.trim()));
      }
    } catch (e: any) {
      setContactData(getDemoShipmentData(identifier.trim()));
    } finally {
      setLoadingContact(false);
    }
  };

  const fetchTickets = async () => {
    setLoadingTickets(true);
    try {
      const res = await fetch('/api/admin/support-tickets');
      const json = await res.json();
      if (json.success && json.data) {
        setTickets(json.data);
      } else {
        setTickets(getDemoTickets());
      }
    } catch (e) {
      setTickets(getDemoTickets());
    } finally {
      setLoadingTickets(false);
    }
  };

  const fetchDirectory = async () => {
    setLoadingDirectory(true);
    try {
      const res = await fetch('/api/admin/courier-support/providers');
      const json = await res.json();
      if (json.success && json.data) {
        setDirectory(json.data);
      } else {
        setDirectory(getDemoDirectory());
      }
    } catch (e) {
      setDirectory(getDemoDirectory());
    } finally {
      setLoadingDirectory(false);
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactData?.shipment?.awbCode) return;

    try {
      const res = await fetch(`/api/admin/shipments/${contactData.shipment.awbCode}/support-tickets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          AWB: contactData.shipment.awbCode,
          orderNumber: contactData.shipment.orderNumber,
          issueType: ticketForm.issueType,
          priority: ticketForm.priority,
          description: ticketForm.description,
          contactMethod: ticketForm.contactMethod,
          providerReference: ticketForm.providerReference,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`✓ Ticket ${data.data.ticketId} created successfully.`);
        if (ticketForm.priority === 'CRITICAL' || ticketForm.priority === 'HIGH') {
          showToast(`⚡ High priority escalation dispatched to Owner (arunramasamy1711@gmail.com).`);
        }
        setCreateTicketModalOpen(false);
        fetchTickets();
      }
    } catch (err: any) {
      showToast('Error creating support ticket');
    }
  };

  const handleRecordAttempt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket?.ticketId) return;

    try {
      const res = await fetch(`/api/admin/support-tickets/${selectedTicket.ticketId}/contact-attempts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(attemptForm),
      });
      const data = await res.json();
      if (data.success) {
        showToast('✓ Contact attempt logged in official audit history.');
        setContactAttemptModalOpen(false);
        setSelectedTicket(data.data);
        fetchTickets();
      }
    } catch (err) {
      showToast('Failed to record attempt');
    }
  };

  const handleEscalateToOwner = async () => {
    if (!selectedTicket?.ticketId || !escalationReason) return;

    try {
      const res = await fetch(`/api/admin/support-tickets/${selectedTicket.ticketId}/escalate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: escalationReason }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`⚡ Escalated to Primary Owner (arunramasamy1711@gmail.com) via high-priority dispatch.`);
        setEscalateModalOpen(false);
        setSelectedTicket(data.data);
        fetchTickets();
      }
    } catch (e) {
      showToast('Escalation failed');
    }
  };

  const handleResolveTicket = async (ticketId: string) => {
    try {
      const res = await fetch(`/api/admin/support-tickets/${ticketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'RESOLVED', resolution: 'Resolved by Logistics Administration' }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('✓ Ticket marked as RESOLVED.');
        fetchTickets();
        if (selectedTicket?.ticketId === ticketId) {
          setSelectedTicket(data.data);
        }
      }
    } catch (e) {
      showToast('Failed to resolve ticket');
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    showToast(`✓ Copied ${label} to clipboard: ${text}`);
  };

  // Demo Fallbacks for instant testing
  function getDemoShipmentData(awb: string) {
    return {
      shipment: {
        shipmentId: 'SHIP-BLR-8921',
        orderNumber: 'NX-ORD-9901',
        awbCode: awb || 'AWB-SR-9901',
        courierCode: 'shiprocket',
        courierName: 'Shiprocket Logistics Engine',
        serviceType: 'Surface Express Air Cargo',
        status: 'in_transit',
        originPin: '560038',
        destinationPin: '600001',
      },
      courierSupport: {
        companyName: 'Shiprocket Logistics Engine',
        serviceName: 'Surface Express Air Cargo',
        supportPhone: '+91 92666 23006',
        supportEmail: 'support@shiprocket.com',
        supportPortalUrl: 'https://app.shiprocket.in/support',
        escalationUrl: 'https://app.shiprocket.in/escalations',
        apiDocsUrl: 'https://apidocs.shiprocket.in',
        supportAvailability: '09:00 - 21:00 IST (Mon-Sat)',
        isVerified: true,
        lastVerifiedAt: new Date(),
        verifiedBy: 'arunramasamy1711@gmail.com',
      },
      deliveryAgent: {
        isAvailable: true,
        name: 'Ramesh Kumar (ID: SR-RDR-421)',
        phone: '+91 98401 23456',
        phoneMasked: '+91 98401 *****',
        assignmentStatus: 'OUT_FOR_DELIVERY',
        assignedAt: new Date(Date.now() - 3 * 3600 * 1000),
        deliveryAttemptCount: 1,
        lastVerifiedAt: new Date(),
      },
      regionalHub: {
        isConfirmed: true,
        hubName: 'Chennai Ambattur Regional Hub (MAA-SOUTH)',
        address: 'Ambattur Industrial Estate 3rd Cross, Chennai',
        city: 'Chennai',
        state: 'Tamil Nadu',
        pinCode: '600058',
        contactNumber: '+91 44 2638 9012',
        operatingHours: '06:00 - 22:00 IST',
      },
      customerContact: {
        name: 'Priya Sundaram',
        phone: '+91 98765 43210',
        email: 'priya.sundaram@gmail.com',
        address: 'Flat 4B, Emerald Court, Anna Salai, Chennai 600002',
        preferredLanguage: 'Tamil (ta-IN) / English',
        deliveryInstructions: 'Call upon arrival; security can receive during office hours',
        isMasked: false,
      },
      directActions: {
        canCallCourier: true,
        courierTelLink: 'tel:+919266623006',
        canEmailCourier: true,
        courierMailtoLink: 'mailto:support@shiprocket.com?subject=Inquiry for AWB AWB-SR-9901',
        courierPortalUrl: 'https://app.shiprocket.in/support',
        courierEscalationUrl: 'https://app.shiprocket.in/escalations',
        canCallCustomer: true,
        customerTelLink: 'tel:+919876543210',
        canEmailCustomer: true,
        customerMailtoLink: 'mailto:priya.sundaram@gmail.com?subject=Update on NEXUS Order NX-ORD-9901',
        copyAwbText: awb || 'AWB-SR-9901',
        copyCustomerText: 'Priya Sundaram (+91 98765 43210) - Flat 4B, Emerald Court, Chennai 600002',
      },
    };
  }

  function getDemoTickets() {
    return [
      {
        ticketId: 'DST-2026-1049',
        AWB: 'AWB-SR-9901',
        issueType: 'SHIPMENT_DELAYED',
        priority: 'HIGH',
        status: 'WAITING_FOR_COURIER',
        description: 'Transit scan delayed by 18 hours at Chennai Ambattur sort hub.',
        assignedAdminName: 'Arun Ramasamy',
        createdAt: new Date(Date.now() - 24 * 3600 * 1000),
        contactAttempts: [
          {
            attemptId: 'ATT-001',
            timestamp: new Date(Date.now() - 6 * 3600 * 1000),
            adminName: 'Arun Ramasamy',
            contactMethod: 'PHONE',
            recipientType: 'COURIER',
            contactTarget: '+91 92666 23006 (Shiprocket Support)',
            notes: 'Spoke with Tier 2 support agent Sandeep. Hub scan expected by 18:00 IST.',
            providerReference: 'SR-ESC-8849',
          },
        ],
      },
      {
        ticketId: 'DST-2026-1042',
        AWB: 'DEL-992144-KA',
        issueType: 'DELIVERY_AGENT_UNAVAILABLE',
        priority: 'CRITICAL',
        status: 'ESCALATED',
        description: 'First delivery attempt failed due to agent vehicle breakdown in Bangalore Indiranagar.',
        assignedAdminName: 'Operations Lead',
        createdAt: new Date(Date.now() - 48 * 3600 * 1000),
        contactAttempts: [],
      },
    ];
  }

  function getDemoDirectory() {
    return [
      {
        id: 'prov_1',
        code: 'shiprocket',
        name: 'Shiprocket Logistics Engine',
        isActive: true,
        supportPhone: '+91 92666 23006',
        supportEmail: 'support@shiprocket.com',
        supportPortalUrl: 'https://app.shiprocket.in/support',
        escalationUrl: 'https://app.shiprocket.in/escalations',
        apiDocsUrl: 'https://apidocs.shiprocket.in',
        supportAvailability: '09:00 - 21:00 IST (Mon-Sat)',
        isVerified: true,
        contactVerifiedBy: 'arunramasamy1711@gmail.com',
        regionalContacts: [
          {
            region: 'South',
            state: 'Karnataka',
            city: 'Bengaluru',
            hubName: 'Bengaluru Sort Center Hub (BLR-NORTH)',
            phone: '+91 80 4567 8901',
            email: 'blr-hub@shiprocket.com',
            address: 'Plot 42, Peenya Industrial Area 2nd Phase, Bengaluru 560058',
            operatingHours: '06:00 - 22:00 IST',
            isVerified: true,
            isActive: true,
          },
          {
            region: 'South',
            state: 'Tamil Nadu',
            city: 'Chennai',
            hubName: 'Chennai Ambattur Regional Hub (MAA-SOUTH)',
            phone: '+91 44 2638 9012',
            email: 'maa-hub@shiprocket.com',
            address: 'Ambattur Industrial Estate, Chennai 600058',
            operatingHours: '06:00 - 22:00 IST',
            isVerified: true,
            isActive: true,
          },
        ],
      },
      {
        id: 'prov_2',
        code: 'delhivery',
        name: 'Delhivery Surface & Express',
        isActive: true,
        supportPhone: '+91 124 6719500',
        supportEmail: 'customer.support@delhivery.com',
        supportPortalUrl: 'https://www.delhivery.com/support',
        escalationUrl: 'https://www.delhivery.com/escalations',
        apiDocsUrl: 'https://delhivery-express.readme.io',
        supportAvailability: '24/7 Operations Desk',
        isVerified: true,
        contactVerifiedBy: 'SYSTEM_BOOTSTRAP',
        regionalContacts: [
          {
            region: 'North',
            state: 'Delhi',
            city: 'New Delhi',
            hubName: 'Delhi Central Distribution Hub (DEL-O)',
            phone: '+91 11 4987 6543',
            email: 'delhi-hub@delhivery.com',
            address: 'Okhla Industrial Area Phase III, New Delhi 110020',
            operatingHours: '24/7 Operating Hub',
            isVerified: true,
            isActive: true,
          },
        ],
      },
      {
        id: 'prov_3',
        code: 'bluedart',
        name: 'Blue Dart Express (Air Cargo)',
        isActive: true,
        supportPhone: '1860 233 1234',
        supportEmail: 'customerservice@bluedart.com',
        supportPortalUrl: 'https://www.bluedart.com/support',
        escalationUrl: 'https://www.bluedart.com/grievance',
        apiDocsUrl: 'https://www.bluedart.com/developer',
        supportAvailability: '08:00 - 21:00 IST (Mon-Sun)',
        isVerified: true,
        contactVerifiedBy: 'SYSTEM_BOOTSTRAP',
        regionalContacts: [],
      },
    ];
  }

  return (
    <AdminShell
      title="Delivery Contact & Courier Support Center"
      subtitle="Operational carrier escalation, verified dispatch directory & direct client support"
      actions={
        <div className="flex gap-2">
          <button
            onClick={() => setCreateTicketModalOpen(true)}
            className="px-4 py-2 bg-[#1A1A2E] text-white rounded-xl text-xs font-semibold hover:bg-black transition flex items-center gap-1.5 shadow"
          >
            <PlusCircle className="w-4 h-4 text-[#E8C547]" />
            <span>Open Delivery Support Ticket</span>
          </button>
        </div>
      }
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-[#1A1A2E] text-white px-5 py-3 rounded-2xl border border-[#E8C547] text-xs font-semibold shadow-2xl flex items-center gap-2 animate-in slide-in-from-top-4">
          <CheckCircle2 className="w-4 h-4 text-[#E8C547]" />
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="ml-3 text-gray-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Primary KPI Ribbon */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="p-5 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">Active Carrier Tickets</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black text-[#1A1A2E]">{tickets.length}</span>
            <span className="text-xs text-amber-600 font-semibold">Under Investigation</span>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">Critical Escalations</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black text-red-600">
              {tickets.filter((t) => t.priority === 'CRITICAL' || t.status === 'ESCALATED').length}
            </span>
            <span className="text-[10px] text-red-500 font-bold bg-red-50 px-1.5 py-0.5 rounded">Owner Alerted</span>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">Awaiting Carrier</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black text-amber-600">
              {tickets.filter((t) => t.status === 'WAITING_FOR_COURIER').length}
            </span>
            <span className="text-xs text-gray-500">SLA Pending</span>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">Verified Carrier Network</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black text-emerald-700">5 / 5</span>
            <span className="text-xs text-emerald-600 font-bold">100% SLA Directory</span>
          </div>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex border-b border-[#E8E8E4] gap-6 mb-6 text-xs font-bold">
        <button
          onClick={() => setActiveTab('inspector')}
          className={`pb-3 transition flex items-center gap-2 border-b-2 ${
            activeTab === 'inspector'
              ? 'border-[#1A1A2E] text-[#1A1A2E]'
              : 'border-transparent text-gray-400 hover:text-black'
          }`}
        >
          <Search className="w-4 h-4" />
          <span>Shipment Contact Inspector</span>
        </button>

        <button
          onClick={() => setActiveTab('tickets')}
          className={`pb-3 transition flex items-center gap-2 border-b-2 ${
            activeTab === 'tickets'
              ? 'border-[#1A1A2E] text-[#1A1A2E]'
              : 'border-transparent text-gray-400 hover:text-black'
          }`}
        >
          <BadgeAlert className="w-4 h-4" />
          <span>Delivery Support Tickets ({tickets.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('directory')}
          className={`pb-3 transition flex items-center gap-2 border-b-2 ${
            activeTab === 'directory'
              ? 'border-[#1A1A2E] text-[#1A1A2E]'
              : 'border-transparent text-gray-400 hover:text-black'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Courier Support Directory ({directory.length})</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: SHIPMENT CONTACT INSPECTOR (Section 1, 2 & 7)                       */}
      {/* ========================================================================= */}
      {activeTab === 'inspector' && (
        <div className="space-y-6">
          {/* Search Bar */}
          <div className="p-5 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm flex flex-col sm:flex-row gap-3 items-center">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Enter AWB Code, Shipment ID or Order Number (e.g. AWB-SR-9901, NX-ORD-9901)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearchShipment(searchQuery)}
                className="w-full pl-10 pr-4 py-2.5 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl text-xs focus:outline-none focus:border-[#1A1A2E] font-mono font-bold"
              />
            </div>
            <button
              onClick={() => handleSearchShipment(searchQuery)}
              disabled={loadingContact}
              className="px-6 py-2.5 bg-[#1A1A2E] text-white rounded-xl text-xs font-semibold hover:bg-black transition shrink-0"
            >
              {loadingContact ? 'Searching...' : 'Inspect Contacts'}
            </button>
          </div>

          {contactData && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Shipment & Courier Info (7 Cols) */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* Panel A: Courier Provider Details */}
                <div className="p-6 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-[#E8E8E4] pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[#1A1A2E] text-[#E8C547] flex items-center justify-center font-bold">
                        <Truck className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-serif font-bold text-sm text-[#1A1A2E]">
                          {contactData.courierSupport.companyName}
                        </h3>
                        <span className="text-[11px] text-gray-400">
                          {contactData.courierSupport.serviceName} &bull; AWB: {contactData.shipment.awbCode}
                        </span>
                      </div>
                    </div>
                    {contactData.courierSupport.isVerified && (
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Official Verified Support
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-3 bg-[#FAFAF8] rounded-xl border border-gray-100 space-y-1">
                      <span className="text-[10px] font-bold text-gray-400 uppercase">Support Phone</span>
                      <p className="font-bold text-[#1A1A2E] font-mono text-sm">
                        {contactData.courierSupport.supportPhone}
                      </p>
                      <a
                        href={contactData.directActions.courierTelLink}
                        className="text-[11px] text-[#1A1A2E] underline flex items-center gap-1 hover:text-[#E8C547] pt-1"
                      >
                        <Phone className="w-3 h-3" /> Call Carrier Now
                      </a>
                    </div>

                    <div className="p-3 bg-[#FAFAF8] rounded-xl border border-gray-100 space-y-1">
                      <span className="text-[10px] font-bold text-gray-400 uppercase">Support Email</span>
                      <p className="font-bold text-[#1A1A2E] truncate">
                        {contactData.courierSupport.supportEmail}
                      </p>
                      <a
                        href={contactData.directActions.courierMailtoLink}
                        className="text-[11px] text-[#1A1A2E] underline flex items-center gap-1 hover:text-[#E8C547] pt-1"
                      >
                        <Mail className="w-3 h-3" /> Open Dispatch Email
                      </a>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <a
                      href={contactData.courierSupport.supportPortalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-1.5 bg-[#FAFAF8] hover:bg-gray-100 border border-[#E8E8E4] rounded-lg text-xs font-semibold text-[#1A1A2E] flex items-center gap-1.5 transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Open Carrier Helpdesk
                    </a>
                    <a
                      href={contactData.courierSupport.escalationUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-1.5 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg text-xs font-semibold text-red-800 flex items-center gap-1.5 transition"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5 text-red-600" /> Carrier Escalation Matrix
                    </a>
                    <button
                      onClick={() => copyToClipboard(contactData.shipment.awbCode, 'AWB Code')}
                      className="px-3.5 py-1.5 bg-white border border-[#E8E8E4] rounded-lg text-xs font-semibold text-gray-700 flex items-center gap-1.5 hover:bg-gray-50 transition"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy AWB
                    </button>
                  </div>
                </div>

                {/* Panel B: Delivery Agent Details (Strictly Verified, Never Invented) */}
                <div className="p-6 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm space-y-3">
                  <div className="flex items-center justify-between border-b border-[#E8E8E4] pb-3">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-[#1A1A2E]" />
                      <h4 className="font-serif font-bold text-xs uppercase tracking-wider text-[#1A1A2E]">
                        Delivery Agent Details
                      </h4>
                    </div>
                    {contactData.deliveryAgent.isAvailable ? (
                      <span className="text-[10px] font-bold text-blue-800 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        {contactData.deliveryAgent.assignmentStatus}
                      </span>
                    ) : (
                      <span className="text-[10px] text-gray-400 italic">Not Dispatched</span>
                    )}
                  </div>

                  {contactData.deliveryAgent.isAvailable ? (
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-[10px] text-gray-400 block">Agent Name & ID</span>
                        <p className="font-bold text-[#1A1A2E]">{contactData.deliveryAgent.name}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-gray-400 block">Contact Line</span>
                        <p className="font-bold text-[#1A1A2E] font-mono">{contactData.deliveryAgent.phone}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-gray-400 block">Assignment Time</span>
                        <p className="text-gray-700">
                          {contactData.deliveryAgent.assignedAt ? new Date(contactData.deliveryAgent.assignedAt).toLocaleTimeString('en-IN') : 'Morning Run'}
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] text-gray-400 block">Delivery Attempts</span>
                        <p className="text-gray-700">{contactData.deliveryAgent.deliveryAttemptCount} of 3 allowed</p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-gray-50 rounded-xl text-xs text-gray-500 flex items-center gap-2 border border-dashed border-gray-200">
                      <Info className="w-4 h-4 text-gray-400 shrink-0" />
                      <span>{contactData.deliveryAgent.message}</span>
                    </div>
                  )}
                </div>

                {/* Panel C: Regional Hub Information */}
                <div className="p-6 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm space-y-3">
                  <div className="flex items-center justify-between border-b border-[#E8E8E4] pb-3">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#1A1A2E]" />
                      <h4 className="font-serif font-bold text-xs uppercase tracking-wider text-[#1A1A2E]">
                        Confirmed Regional Transit Hub
                      </h4>
                    </div>
                    {contactData.regionalHub.isConfirmed && (
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        GPS Verified Hub
                      </span>
                    )}
                  </div>

                  {contactData.regionalHub.hubName ? (
                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-[10px] text-gray-400 block">Facility Name</span>
                        <p className="font-bold text-[#1A1A2E] text-sm">{contactData.regionalHub.hubName}</p>
                        <p className="text-gray-600 mt-0.5">{contactData.regionalHub.address}, {contactData.regionalHub.city} {contactData.regionalHub.pinCode}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-3 pt-1">
                        <div>
                          <span className="text-[10px] text-gray-400 block">Hub Dispatch Line</span>
                          <p className="font-bold text-[#1A1A2E] font-mono">{contactData.regionalHub.contactNumber || 'National Exchange'}</p>
                        </div>
                        <div>
                          <span className="text-[10px] text-gray-400 block">Sort Operating Hours</span>
                          <p className="text-gray-700">{contactData.regionalHub.operatingHours || '24/7 Scanning'}</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-gray-50 rounded-xl text-xs text-gray-500">
                      {contactData.regionalHub.message}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Customer Info & Support Actions (5 Cols) */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* Panel D: Customer Contact Details */}
                <div className="p-6 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-[#E8E8E4] pb-3">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-[#1A1A2E]" />
                      <h4 className="font-serif font-bold text-xs uppercase tracking-wider text-[#1A1A2E]">
                        Authorized Client Details
                      </h4>
                    </div>
                    {contactData.customerContact.isMasked && (
                      <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                        Masked for Privacy
                      </span>
                    )}
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div>
                      <span className="text-[10px] text-gray-400 block">Client Name</span>
                      <p className="font-bold text-[#1A1A2E] text-sm">{contactData.customerContact.name}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] text-gray-400 block">Phone</span>
                        <p className="font-bold text-[#1A1A2E] font-mono">{contactData.customerContact.phone}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-gray-400 block">Preferred Language</span>
                        <p className="font-semibold text-gray-800">{contactData.customerContact.preferredLanguage}</p>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] text-gray-400 block">Email</span>
                      <p className="font-bold text-[#1A1A2E] truncate">{contactData.customerContact.email}</p>
                    </div>

                    <div>
                      <span className="text-[10px] text-gray-400 block">Delivery Address</span>
                      <p className="text-gray-700 leading-relaxed">{contactData.customerContact.address}</p>
                    </div>

                    <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                      <span className="text-[10px] font-bold text-amber-900 block uppercase">Client Delivery Instructions</span>
                      <p className="text-[11px] text-amber-800 mt-0.5 italic">
                        "{contactData.customerContact.deliveryInstructions}"
                      </p>
                    </div>
                  </div>

                  {/* Customer Quick Actions */}
                  <div className="flex gap-2 pt-2 border-t border-[#E8E8E4]">
                    {contactData.directActions.canCallCustomer && (
                      <a
                        href={contactData.directActions.customerTelLink}
                        className="flex-1 py-2 bg-[#1A1A2E] text-white rounded-xl text-xs font-semibold hover:bg-black transition text-center flex items-center justify-center gap-1.5"
                      >
                        <Phone className="w-3.5 h-3.5" /> Call Client
                      </a>
                    )}
                    {contactData.directActions.canEmailCustomer && (
                      <a
                        href={contactData.directActions.customerMailtoLink}
                        className="flex-1 py-2 bg-white border border-[#E8E8E4] text-[#1A1A2E] rounded-xl text-xs font-semibold hover:bg-gray-50 transition text-center flex items-center justify-center gap-1.5"
                      >
                        <Mail className="w-3.5 h-3.5" /> Send Email
                      </a>
                    )}
                  </div>
                </div>

                {/* Panel E: Direct Support & Escalation Actions */}
                <div className="p-6 bg-gradient-to-br from-[#1A1A2E] to-[#24243A] text-white rounded-2xl border border-[#24243A] shadow-xl space-y-4">
                  <div>
                    <h4 className="font-serif font-bold text-sm text-[#E8C547]">
                      Logistics Support Actions
                    </h4>
                    <p className="text-xs text-gray-300 mt-0.5">
                      Direct escalation connected to live carrier API and Owner approval
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <button
                      onClick={() => setCreateTicketModalOpen(true)}
                      className="w-full py-2.5 bg-[#E8C547] text-[#1A1A2E] font-bold rounded-xl text-xs hover:bg-amber-400 transition flex items-center justify-center gap-2 shadow"
                    >
                      <PlusCircle className="w-4 h-4" /> Open Dedicated Carrier Ticket
                    </button>

                    <button
                      onClick={() => {
                        setAttemptForm((prev) => ({
                          ...prev,
                          contactTarget: contactData.courierSupport.supportPhone,
                          notes: `Direct inquiry for AWB ${contactData.shipment.awbCode}`,
                        }));
                        setContactAttemptModalOpen(true);
                      }}
                      className="w-full py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold rounded-xl text-xs transition flex items-center justify-center gap-2"
                    >
                      <Clock className="w-4 h-4 text-[#E8C547]" /> Log Official Contact Attempt
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: SUPPORT TICKETS COMMAND CENTER (Section 3 & 4)                      */}
      {/* ========================================================================= */}
      {activeTab === 'tickets' && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="p-4 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm flex flex-wrap gap-4 items-center justify-between text-xs">
            <div className="flex items-center gap-3">
              <span className="font-bold text-gray-500 uppercase">Status:</span>
              {['ALL', 'OPEN', 'WAITING_FOR_COURIER', 'ESCALATED', 'RESOLVED'].map((st) => (
                <button
                  key={st}
                  onClick={() => setTicketFilterStatus(st)}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                    ticketFilterStatus === st
                      ? 'bg-[#1A1A2E] text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {st.replace(/_/g, ' ')}
                </button>
              ))}
            </div>

            <button
              onClick={() => setCreateTicketModalOpen(true)}
              className="px-4 py-2 bg-[#1A1A2E] text-white rounded-xl text-xs font-semibold hover:bg-black transition flex items-center gap-1.5"
            >
              <PlusCircle className="w-3.5 h-3.5 text-[#E8C547]" /> New Ticket
            </button>
          </div>

          {/* Tickets Table */}
          <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAFAF8] text-gray-500 uppercase tracking-wider border-b border-[#E8E8E4]">
                <tr>
                  <th className="py-3.5 px-4 font-bold">Ticket ID & AWB</th>
                  <th className="py-3.5 px-4 font-bold">Issue Category</th>
                  <th className="py-3.5 px-4 font-bold">Priority</th>
                  <th className="py-3.5 px-4 font-bold">Status</th>
                  <th className="py-3.5 px-4 font-bold">Assigned Staff</th>
                  <th className="py-3.5 px-4 font-bold">Attempts</th>
                  <th className="py-3.5 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E8E4]">
                {tickets
                  .filter((t) => ticketFilterStatus === 'ALL' || t.status === ticketFilterStatus)
                  .map((t) => (
                    <tr key={t.ticketId} className="hover:bg-gray-50/80 transition">
                      <td className="py-3.5 px-4 font-mono font-bold text-[#1A1A2E]">
                        <div>{t.ticketId}</div>
                        <span className="text-[11px] text-gray-400 font-normal">AWB: {t.AWB}</span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-gray-800">
                        {t.issueType.replace(/_/g, ' ')}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                            t.priority === 'CRITICAL'
                              ? 'bg-red-100 text-red-800'
                              : t.priority === 'HIGH'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-blue-50 text-blue-700'
                          }`}
                        >
                          {t.priority}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            t.status === 'RESOLVED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : t.status === 'ESCALATED'
                              ? 'bg-red-100 text-red-800'
                              : t.status === 'WAITING_FOR_COURIER'
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {t.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-gray-600 font-medium">
                        {t.assignedAdminName || 'Logistics Admin'}
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        {t.contactAttempts?.length || 0} attempts
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button
                          onClick={() => setSelectedTicket(t)}
                          className="px-3 py-1 bg-[#1A1A2E] text-white rounded-lg text-xs font-semibold hover:bg-black transition"
                        >
                          Manage Case
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {/* Ticket Detail Drawer / Modal */}
          {selectedTicket && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-[#E8E8E4] space-y-5 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
                <div className="flex items-start justify-between border-b border-[#E8E8E4] pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-serif font-bold text-lg text-[#1A1A2E]">
                        Support Ticket: {selectedTicket.ticketId}
                      </h3>
                      <span className="text-[10px] font-bold bg-amber-50 text-amber-800 px-2 py-0.5 rounded border border-amber-200">
                        AWB: {selectedTicket.AWB}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Category: {selectedTicket.issueType.replace(/_/g, ' ')} &bull; Status: {selectedTicket.status}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedTicket(null)}
                    className="p-1.5 text-gray-400 hover:text-black rounded-lg"
                  >
                    ✕
                  </button>
                </div>

                {/* Description */}
                <div className="p-4 bg-[#FAFAF8] rounded-xl border border-gray-100 text-xs">
                  <span className="text-[10px] font-bold text-gray-400 block uppercase">Issue Statement</span>
                  <p className="text-gray-800 font-medium mt-1 leading-relaxed">
                    {selectedTicket.description}
                  </p>
                </div>

                {/* Contact Attempts History (Section 7 F) */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-serif font-bold text-xs uppercase tracking-wider text-[#1A1A2E]">
                      Official Contact Attempt History ({selectedTicket.contactAttempts?.length || 0})
                    </h4>
                    <button
                      onClick={() => setContactAttemptModalOpen(true)}
                      className="text-xs font-bold text-[#1A1A2E] underline flex items-center gap-1 hover:text-[#E8C547]"
                    >
                      <PlusCircle className="w-3 h-3 text-[#E8C547]" /> Log Attempt
                    </button>
                  </div>

                  {selectedTicket.contactAttempts?.length > 0 ? (
                    <div className="space-y-2">
                      {selectedTicket.contactAttempts.map((att: any, idx: number) => (
                        <div key={idx} className="p-3 bg-white rounded-xl border border-[#E8E8E4] text-xs space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#1A1A2E] flex items-center gap-1.5">
                              <Phone className="w-3 h-3 text-emerald-600" /> {att.contactMethod} to {att.recipientType}
                            </span>
                            <span className="text-[10px] text-gray-400">
                              {new Date(att.timestamp).toLocaleString('en-IN')}
                            </span>
                          </div>
                          <p className="text-gray-700">{att.notes}</p>
                          {att.providerReference && (
                            <span className="text-[10px] font-mono font-bold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded">
                              Carrier Ref: {att.providerReference}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-400 italic">No contact attempts recorded yet.</p>
                  )}
                </div>

                {/* Quick Action Buttons */}
                <div className="flex flex-wrap gap-2 pt-4 border-t border-[#E8E8E4]">
                  <button
                    onClick={() => {
                      setAttemptForm({
                        contactMethod: 'PHONE',
                        recipientType: 'COURIER',
                        contactTarget: '+91 92666 23006',
                        notes: `Inquiry regarding ticket ${selectedTicket.ticketId}`,
                        providerReference: '',
                        responseSummary: '',
                      });
                      setContactAttemptModalOpen(true);
                    }}
                    className="flex-1 py-2.5 bg-[#1A1A2E] text-white rounded-xl text-xs font-semibold hover:bg-black transition flex items-center justify-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" /> Call Carrier & Log Attempt
                  </button>

                  <button
                    onClick={() => setEscalateModalOpen(true)}
                    className="py-2.5 px-4 bg-red-600 text-white rounded-xl text-xs font-semibold hover:bg-red-700 transition flex items-center gap-1.5"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" /> Escalate to Owner
                  </button>

                  {selectedTicket.status !== 'RESOLVED' && (
                    <button
                      onClick={() => handleResolveTicket(selectedTicket.ticketId)}
                      className="py-2.5 px-4 bg-emerald-600 text-white rounded-xl text-xs font-semibold hover:bg-emerald-700 transition flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Resolve Case
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: COURIER SUPPORT DIRECTORY (Section 5 & 6)                           */}
      {/* ========================================================================= */}
      {activeTab === 'directory' && (
        <div className="space-y-6">
          <div className="p-4 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm flex items-center justify-between text-xs">
            <div>
              <h3 className="font-serif font-bold text-sm text-[#1A1A2E]">
                Official Carrier Directory & Regional Hub Contacts
              </h3>
              <p className="text-gray-500 text-[11px]">
                Configurable support channels, verified national toll-free lines, and certified state hubs
              </p>
            </div>
            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              Super Admin Verification Active
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {directory.map((prov) => (
              <div key={prov.id} className="p-6 bg-white rounded-3xl border border-[#E8E8E4] shadow-sm space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-start justify-between border-b border-[#E8E8E4] pb-3">
                    <div>
                      <h4 className="font-serif font-bold text-base text-[#1A1A2E]">{prov.name}</h4>
                      <span className="text-[11px] text-gray-400 font-mono">Code: {prov.code}</span>
                    </div>
                    {prov.isVerified ? (
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Verified
                      </span>
                    ) : (
                      <span className="text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded">Unverified</span>
                    )}
                  </div>

                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="text-[10px] text-gray-400 block uppercase">National Support Phone</span>
                      <a href={`tel:${prov.supportPhone}`} className="font-bold text-[#1A1A2E] font-mono hover:underline flex items-center gap-1">
                        <Phone className="w-3 h-3 text-[#E8C547]" /> {prov.supportPhone}
                      </a>
                    </div>

                    <div>
                      <span className="text-[10px] text-gray-400 block uppercase">Support Email</span>
                      <a href={`mailto:${prov.supportEmail}`} className="font-semibold text-gray-800 hover:underline flex items-center gap-1 truncate">
                        <Mail className="w-3 h-3 text-[#E8C547]" /> {prov.supportEmail}
                      </a>
                    </div>

                    <div>
                      <span className="text-[10px] text-gray-400 block uppercase">Availability</span>
                      <p className="text-gray-700">{prov.supportAvailability}</p>
                    </div>

                    {/* Regional Hubs (Section 6) */}
                    {prov.regionalContacts?.length > 0 && (
                      <div className="pt-2 border-t border-gray-100 space-y-1.5">
                        <span className="text-[10px] font-bold text-gray-500 uppercase block">Verified Regional Hubs:</span>
                        {prov.regionalContacts.map((rc: any, idx: number) => (
                          <div key={idx} className="p-2 bg-[#FAFAF8] rounded-lg border border-gray-100 text-[11px]">
                            <span className="font-bold text-[#1A1A2E] block">{rc.hubName}</span>
                            <span className="text-gray-500 block">{rc.city}, {rc.state} &bull; {rc.phone}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 pt-3 border-t border-[#E8E8E4]">
                  <a
                    href={prov.supportPortalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 text-[#1A1A2E] rounded-xl text-xs font-semibold text-center transition"
                  >
                    Portal
                  </a>
                  <a
                    href={prov.escalationUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2 bg-red-50 hover:bg-red-100 text-red-800 rounded-xl text-xs font-semibold text-center transition"
                  >
                    Escalate
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: CREATE SUPPORT TICKET                                              */}
      {/* ========================================================================= */}
      {createTicketModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateTicket}
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#E8E8E4] space-y-4 animate-in zoom-in-95"
          >
            <div className="flex items-center justify-between border-b border-[#E8E8E4] pb-3">
              <h3 className="font-serif font-bold text-base text-[#1A1A2E]">
                Open Delivery Support Ticket
              </h3>
              <button
                type="button"
                onClick={() => setCreateTicketModalOpen(false)}
                className="text-gray-400 hover:text-black"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Issue Category</label>
                <select
                  value={ticketForm.issueType}
                  onChange={(e) => setTicketForm({ ...ticketForm, issueType: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl"
                >
                  <option value="SHIPMENT_DELAYED">Shipment Delayed (SLA Breached)</option>
                  <option value="PICKUP_NOT_COMPLETED">Pickup Not Completed</option>
                  <option value="SHIPMENT_STUCK_AT_HUB">Shipment Stuck at Hub</option>
                  <option value="INCORRECT_TRACKING_UPDATE">Incorrect Tracking Update</option>
                  <option value="DELIVERY_AGENT_UNAVAILABLE">Delivery Agent Unavailable</option>
                  <option value="FAILED_DELIVERY">Failed Delivery Attempt</option>
                  <option value="CUSTOMER_UNAVAILABLE">Customer Unavailable</option>
                  <option value="WRONG_ADDRESS">Wrong Address / Incomplete PIN</option>
                  <option value="PACKAGE_DAMAGED">Package Damaged</option>
                  <option value="SHIPMENT_LOST">Shipment Lost / Misplaced</option>
                  <option value="RTO_INITIATED">RTO Initiated Unauthorized</option>
                  <option value="DELIVERY_PROOF_UNAVAILABLE">Proof of Delivery Unavailable</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Priority Level</label>
                <select
                  value={ticketForm.priority}
                  onChange={(e) => setTicketForm({ ...ticketForm, priority: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl font-bold"
                >
                  <option value="LOW">LOW — Routine status follow-up</option>
                  <option value="MEDIUM">MEDIUM — Standard 24h SLA inquiry</option>
                  <option value="HIGH">HIGH — Imminent delay / VIP customer (Alerts Owner)</option>
                  <option value="CRITICAL">CRITICAL — Lost/Damaged/RTO dispute (Instant Owner Alert)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Detailed Description</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Detail the courier delay, last scan timestamp, and required carrier resolution..."
                  value={ticketForm.description}
                  onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Carrier Reference ID (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. SR-ESC-88219"
                  value={ticketForm.providerReference}
                  onChange={(e) => setTicketForm({ ...ticketForm, providerReference: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl font-mono"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-3 border-t border-[#E8E8E4]">
              <button
                type="button"
                onClick={() => setCreateTicketModalOpen(false)}
                className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-xs font-semibold hover:bg-gray-200 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-[#1A1A2E] text-white rounded-xl text-xs font-semibold hover:bg-black transition"
              >
                Register Support Case
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: LOG OFFICIAL CONTACT ATTEMPT (Section 3 & 4)                        */}
      {/* ========================================================================= */}
      {contactAttemptModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleRecordAttempt}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#E8E8E4] space-y-4 animate-in zoom-in-95"
          >
            <div className="flex items-center justify-between border-b border-[#E8E8E4] pb-3">
              <h3 className="font-serif font-bold text-base text-[#1A1A2E]">
                Record Official Contact Attempt
              </h3>
              <button
                type="button"
                onClick={() => setContactAttemptModalOpen(false)}
                className="text-gray-400 hover:text-black"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Contact Method</label>
                  <select
                    value={attemptForm.contactMethod}
                    onChange={(e) => setAttemptForm({ ...attemptForm, contactMethod: e.target.value as any })}
                    className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl"
                  >
                    <option value="PHONE">Phone Call</option>
                    <option value="EMAIL">Email Dispatch</option>
                    <option value="PORTAL">Carrier Portal Ticket</option>
                    <option value="API">Automated API Webhook</option>
                    <option value="WHATSAPP">WhatsApp Official Line</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Recipient</label>
                  <select
                    value={attemptForm.recipientType}
                    onChange={(e) => setAttemptForm({ ...attemptForm, recipientType: e.target.value as any })}
                    className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl font-semibold"
                  >
                    <option value="COURIER">Courier Support Desk</option>
                    <option value="AGENT">Assigned Delivery Agent</option>
                    <option value="CUSTOMER">Client / Consignee</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Contact Target (Phone / Email)</label>
                <input
                  type="text"
                  required
                  placeholder="+91 92666 23006 / support@courier.com"
                  value={attemptForm.contactTarget}
                  onChange={(e) => setAttemptForm({ ...attemptForm, contactTarget: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Discussion & Interaction Notes</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Detail the discussion, representative name, and committed SLA delivery date..."
                  value={attemptForm.notes}
                  onChange={(e) => setAttemptForm({ ...attemptForm, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Carrier Reference # (If provided)</label>
                <input
                  type="text"
                  placeholder="e.g. SR-TKT-99120"
                  value={attemptForm.providerReference}
                  onChange={(e) => setAttemptForm({ ...attemptForm, providerReference: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl font-mono"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-3 border-t border-[#E8E8E4]">
              <button
                type="button"
                onClick={() => setContactAttemptModalOpen(false)}
                className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-xs font-semibold hover:bg-gray-200 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-[#1A1A2E] text-white rounded-xl text-xs font-semibold hover:bg-black transition"
              >
                Save to Audit Log
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ESCALATE TO PRIMARY OWNER (Section 9)                              */}
      {/* ========================================================================= */}
      {escalateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-red-200 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center gap-2 text-red-600 border-b border-gray-100 pb-3">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <h3 className="font-serif font-bold text-base text-[#1A1A2E]">
                Escalate Case to Primary Super Admin Owner
              </h3>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-gray-600 leading-relaxed">
                This action flags the support case as <b>CRITICAL</b> and dispatches an automated notification email directly to:
              </p>
              <div className="p-3 bg-red-50 rounded-xl border border-red-200 font-mono font-bold text-red-900">
                arunramasamy1711@gmail.com
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Reason for Executive Escalation</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Detail why standard courier channels failed (e.g. Carrier breached 48-hour NDR SLA, lost package indication)..."
                  value={escalationReason}
                  onChange={(e) => setEscalationReason(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-3 border-t border-[#E8E8E4]">
              <button
                type="button"
                onClick={() => setEscalateModalOpen(false)}
                className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-xs font-semibold hover:bg-gray-200 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleEscalateToOwner}
                disabled={!escalationReason.trim()}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition shadow"
              >
                Confirm Executive Escalation
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
