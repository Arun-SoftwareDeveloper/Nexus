'use client';

import React, { useState } from 'react';
import StoreHeader from '@/components/navigation/StoreHeader';
import StoreFooter from '@/components/navigation/StoreFooter';
import {
  Input,
  Dropdown,
  Button,
  Badge,
  Card,
  Modal,
  Tabs,
  ToggleSwitch,
  Checkbox,
  Toast,
} from '@/components/ui';
import {
  Search,
  Mail,
  Lock,
  Sparkles,
  ShoppingBag,
  Heart,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Info,
  DollarSign,
  ArrowRight,
} from 'lucide-react';

export default function DesignSystemPage() {
  // Input states
  const [textVal, setTextVal] = useState('John Doe');
  const [emailVal, setEmailVal] = useState('customer@nexus-luxury.com');
  const [passwordVal, setPasswordVal] = useState('Secret123!');
  const [searchVal, setSearchVal] = useState('');
  const [errorInputVal, setErrorInputVal] = useState('invalid_zip');

  // Dropdown states
  const [selectedCategory, setSelectedCategory] = useState('mens-clothing');
  const [multiCategories, setMultiCategories] = useState<string[]>(['mens-clothing', 'accessories']);
  const [selectedBrand, setSelectedBrand] = useState('nexus');

  // Tabs states
  const [activeTab, setActiveTab] = useState('all');
  const [activeUnderlineTab, setActiveUnderlineTab] = useState('overview');

  // Toggles and checkboxes
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [primeExclusive, setPrimeExclusive] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(true);
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Modal demo
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalSize, setModalSize] = useState<'sm' | 'md' | 'lg' | 'xl'>('md');

  // Toast demo
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error' | 'warning' | 'info'>('success');

  const triggerToast = (type: 'success' | 'error' | 'warning' | 'info', msg: string) => {
    setToastType(type);
    setToastMessage(msg);
  };

  const categoryOptions = [
    { value: 'mens-clothing', label: "Men's Tailoring & Suits", group: 'Apparel', badge: 'Popular' },
    { value: 'womens-clothing', label: "Women's Couture & Silks", group: 'Apparel' },
    { value: 'footwear', label: 'Goodyear Welted Footwear', group: 'Accessories' },
    { value: 'accessories', label: 'Italian Leather Goods & Bags', group: 'Accessories', badge: 'Handcrafted' },
    { value: 'luxury-living', label: 'Cashmere & Homeware', group: 'Living' },
  ];

  const brandOptions = [
    { value: 'nexus', label: 'NEXUS Sartorial', badge: 'House Brand' },
    { value: 'aurelia', label: 'Aurelia Cashmere' },
    { value: 'vanguard', label: 'Vanguard Atelier' },
    { value: 'biella', label: 'Atelier Biella', badge: 'Italian Wool' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1A1A1A]">
      <StoreHeader />

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 animate-in fade-in slide-in-from-top-4">
          <Toast
            type={toastType}
            title={toastType.toUpperCase()}
            message={toastMessage}
            onClose={() => setToastMessage(null)}
          />
        </div>
      )}

      <main className="max-w-7xl mx-auto px-6 py-12 space-y-16 flex-1 w-full">
        {/* Page Header */}
        <div className="max-w-3xl space-y-3">
          <div className="flex items-center gap-2">
            <Badge variant="gold" dot pulse>
              NEXUS Luxury Design System v2.0
            </Badge>
            <Badge variant="default">WCAG AA Compliant</Badge>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#1A1A2E]">
            Reusable Component Architecture
          </h1>
          <p className="text-sm text-gray-500 leading-relaxed">
            Standardized, accessible, responsive, and luxury-crafted UI components power all customer storefront experiences and administrator console modules with seamless visual harmony.
          </p>
        </div>

        {/* ================================================================ */}
        {/* SECTION 1: BUTTONS & MICRO-INTERACTIONS                          */}
        {/* ================================================================ */}
        <section className="space-y-6">
          <div className="border-b border-[#E8E8E4] pb-3 flex items-center justify-between">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#1A1A2E]">1. Button System</h2>
              <p className="text-xs text-gray-400 mt-0.5">Variants, hierarchy, loading feedback & states</p>
            </div>
            <Badge variant="outline">6 Core Variants</Badge>
          </div>

          <Card variant="default" className="space-y-6">
            <div>
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-3">
                Button Styles & Variants
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary">Primary Dark (#1A1A2E)</Button>
                <Button variant="gold" leftIcon={<Sparkles className="w-3.5 h-3.5" />}>
                  Luxury Gold Accent
                </Button>
                <Button variant="secondary">Secondary Surface</Button>
                <Button variant="outline">Outline Neutral</Button>
                <Button variant="ghost">Ghost Button</Button>
                <Button variant="danger">Danger Destructive</Button>
              </div>
            </div>

            <div>
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-3">
                Sizes & States
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <Button size="xs" variant="primary">Size XS</Button>
                <Button size="sm" variant="primary">Size SM</Button>
                <Button size="md" variant="primary">Size MD (Default)</Button>
                <Button size="lg" variant="primary">Size LG</Button>
                <Button variant="primary" loading>Loading State</Button>
                <Button variant="primary" disabled>Disabled</Button>
                <Button
                  variant="gold"
                  leftIcon={<ShoppingBag className="w-4 h-4" />}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Both Icons
                </Button>
              </div>
            </div>
          </Card>
        </section>

        {/* ================================================================ */}
        {/* SECTION 2: INPUTS & TEXT CONTROLS                                */}
        {/* ================================================================ */}
        <section className="space-y-6">
          <div className="border-b border-[#E8E8E4] pb-3 flex items-center justify-between">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#1A1A2E]">2. Text & Form Inputs</h2>
              <p className="text-xs text-gray-400 mt-0.5">Labels, icons, clear actions, validation feedback</p>
            </div>
            <Badge variant="outline">Interactive States</Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card variant="default">
              <Input
                label="Full Customer Name"
                required
                value={textVal}
                onChange={(e) => setTextVal(e.target.value)}
                placeholder="Enter full name"
                clearable
                onClear={() => setTextVal('')}
                helperText="Displayed on dispatch invoices"
              />
            </Card>

            <Card variant="default">
              <Input
                label="Electronic Mail"
                type="email"
                required
                value={emailVal}
                onChange={(e) => setEmailVal(e.target.value)}
                leadingIcon={<Mail className="w-4 h-4" />}
                clearable
                onClear={() => setEmailVal('')}
                success="Valid VIP member email"
              />
            </Card>

            <Card variant="default">
              <Input
                label="Account Master Password"
                type="password"
                required
                value={passwordVal}
                onChange={(e) => setPasswordVal(e.target.value)}
                leadingIcon={<Lock className="w-4 h-4" />}
                helperText="Click eye icon to toggle visibility"
              />
            </Card>

            <Card variant="default">
              <Input
                label="Catalog Live Search"
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                placeholder="Search blazers, silks, boots..."
                leadingIcon={<Search className="w-4 h-4" />}
                clearable
                onClear={() => setSearchVal('')}
              />
            </Card>

            <Card variant="default">
              <Input
                label="Postal PIN Code"
                value={errorInputVal}
                onChange={(e) => setErrorInputVal(e.target.value)}
                error="Invalid postal PIN code for delivery verification"
              />
            </Card>

            <Card variant="default">
              <Input
                label="Disabled Field"
                value="NX-SYSTEM-LOCKED-01"
                disabled
                helperText="Locked by administrative policy"
              />
            </Card>
          </div>
        </section>

        {/* ================================================================ */}
        {/* SECTION 3: DROPDOWNS & COMBOBOXES                                */}
        {/* ================================================================ */}
        <section className="space-y-6">
          <div className="border-b border-[#E8E8E4] pb-3 flex items-center justify-between">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#1A1A2E]">3. Dropdowns & Select Pickers</h2>
              <p className="text-xs text-gray-400 mt-0.5">Single-select, multi-select tags, searchable comboboxes, and grouped options</p>
            </div>
            <Badge variant="gold">Combobox + Multi-select</Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card variant="default">
              <Dropdown
                label="Apparel Category (Single + Groups)"
                options={categoryOptions}
                value={selectedCategory}
                onChange={(v) => setSelectedCategory(v)}
                placeholder="Choose primary category"
                helperText="Categorized with group headers & badges"
              />
            </Card>

            <Card variant="default">
              <Dropdown
                label="Searchable Brand Combobox"
                searchable
                clearable
                options={brandOptions}
                value={selectedBrand}
                onChange={(v) => setSelectedBrand(v)}
                placeholder="Filter brands..."
                helperText="Includes live search filter input"
              />
            </Card>

            <Card variant="default">
              <Dropdown
                label="Multi-Select Category Chips"
                isMulti
                clearable
                options={categoryOptions}
                value={multiCategories}
                onChange={(v) => setMultiCategories(v)}
                placeholder="Select multiple categories"
                helperText="Renders removable luxury tags"
              />
            </Card>
          </div>
        </section>

        {/* ================================================================ */}
        {/* SECTION 4: BADGES, CHIPS & STATUS PILLS                          */}
        {/* ================================================================ */}
        <section className="space-y-6">
          <div className="border-b border-[#E8E8E4] pb-3 flex items-center justify-between">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#1A1A2E]">4. Badges & Status Indicators</h2>
              <p className="text-xs text-gray-400 mt-0.5">Live status pulses, luxury tones, removable tags</p>
            </div>
            <Badge variant="outline">8 Palettes</Badge>
          </div>

          <Card variant="default" className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="default">Default Neutral</Badge>
              <Badge variant="gold">Luxury Gold</Badge>
              <Badge variant="success">Completed / Paid</Badge>
              <Badge variant="warning">Pending Approval</Badge>
              <Badge variant="danger">Refunded / Cancelled</Badge>
              <Badge variant="info">In Transit</Badge>
              <Badge variant="purple">AI Neural Fit</Badge>
              <Badge variant="outline">Outline Badge</Badge>
            </div>

            <div className="pt-3 border-t border-[#E8E8E4] flex flex-wrap items-center gap-4">
              <Badge variant="success" dot pulse>Live Order Tracking (Pulsing)</Badge>
              <Badge variant="gold" dot pulse>Prime Member Active</Badge>
              <Badge variant="danger" dot>Out of Stock</Badge>
              <Badge variant="default" onRemove={() => alert('Tag dismissed')}>
                Removable Tag
              </Badge>
            </div>
          </Card>
        </section>

        {/* ================================================================ */}
        {/* SECTION 5: TABS, SEGMENTED CONTROLS & TOGGLES                    */}
        {/* ================================================================ */}
        <section className="space-y-6">
          <div className="border-b border-[#E8E8E4] pb-3 flex items-center justify-between">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#1A1A2E]">5. Navigation Tabs & Selection Controls</h2>
              <p className="text-xs text-gray-400 mt-0.5">Segmented controls, pill tabs, iOS toggles, custom checkboxes</p>
            </div>
            <Badge variant="outline">Interactive</Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card variant="default" className="space-y-6">
              <div>
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-3">
                  Segmented Control
                </span>
                <Tabs
                  variant="segmented"
                  activeTab={activeTab}
                  onChange={(t) => setActiveTab(t)}
                  tabs={[
                    { id: 'all', label: 'All Catalog', count: 20500 },
                    { id: 'apparel', label: 'Tailored Apparel', count: 1240 },
                    { id: 'footwear', label: 'Shoes', count: 340 },
                    { id: 'living', label: 'Living', count: 180 },
                  ]}
                />
              </div>

              <div>
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-3">
                  Underline Editorial Tabs
                </span>
                <Tabs
                  variant="underline"
                  activeTab={activeUnderlineTab}
                  onChange={(t) => setActiveUnderlineTab(t)}
                  tabs={[
                    { id: 'overview', label: 'Overview' },
                    { id: 'specifications', label: 'Craftsmanship Specs' },
                    { id: 'reviews', label: 'Client Reviews', count: 42 },
                    { id: 'shipping', label: 'White-Glove Shipping' },
                  ]}
                />
              </div>
            </Card>

            <Card variant="default" className="space-y-6">
              <div>
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-3">
                  Smooth iOS-Style Toggle Switches
                </span>
                <div className="space-y-4">
                  <ToggleSwitch
                    checked={notificationsEnabled}
                    onChange={setNotificationsEnabled}
                    label="WhatsApp & SMS Dispatch Alerts"
                    description="Real-time courier handoff and OTP notifications"
                  />
                  <ToggleSwitch
                    checked={primeExclusive}
                    onChange={setPrimeExclusive}
                    label="NEXUS Prime VIP Early Access"
                    description="Preview bespoke runway arrivals 24 hours in advance"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#E8E8E4]">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-3">
                  Accessible Checkboxes
                </span>
                <div className="space-y-3">
                  <Checkbox
                    checked={termsAgreed}
                    onChange={(e) => setTermsAgreed(e.target.checked)}
                    label="I accept the Maison Client Privileges & Concierge Terms"
                  />
                  <Checkbox
                    checked={newsletterSubscribed}
                    onChange={(e) => setNewsletterSubscribed(e.target.checked)}
                    label="Subscribe to the quarterly Gazette Sartoriale"
                    description="Printed editorial journal mailed to your residential address"
                  />
                </div>
              </div>
            </Card>
          </div>
        </section>

        {/* ================================================================ */}
        {/* SECTION 6: MODALS & TOAST NOTIFICATIONS                          */}
        {/* ================================================================ */}
        <section className="space-y-6">
          <div className="border-b border-[#E8E8E4] pb-3 flex items-center justify-between">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#1A1A2E]">6. Overlays, Dialogs & Toast Notifications</h2>
              <p className="text-xs text-gray-400 mt-0.5">Focus-trapped dialogs, backdrop blurs, and auto-dismiss toasts</p>
            </div>
            <Badge variant="gold">System Feedback</Badge>
          </div>

          <Card variant="default">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-3">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
                  Interactive Modal Dialog
                </span>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Triggers an accessible dialog with backdrop blur, keyboard navigation (Escape), and responsive header/footer slots.
                </p>
                <div className="flex gap-2">
                  <Button variant="primary" onClick={() => { setModalSize('md'); setIsModalOpen(true); }}>
                    Open Standard Modal
                  </Button>
                  <Button variant="secondary" onClick={() => { setModalSize('lg'); setIsModalOpen(true); }}>
                    Open Large Modal
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
                  Live Toast Dispatchers
                </span>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Trigger instant notifications with auto-dismiss timers and distinct visual themes.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => triggerToast('success', 'Order NX-8921 placed with Free Prime Delivery!')}>
                    Success Toast
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => triggerToast('error', 'Payment gateway verification failed. Please retry.')}>
                    Error Toast
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => triggerToast('warning', 'Only 2 units remaining in Italian Wool Tailored Blazer.')}>
                    Warning Toast
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => triggerToast('info', 'AI Virtual Fit Studio initialized with your photograph.')}>
                    Info Toast
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </section>

        {/* Demo Modal Implementation */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Bespoke Sizing Consultation"
          subtitle="Reserve an appointment with a NEXUS Master Tailor"
          size={modalSize}
          footer={
            <>
              <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="gold"
                onClick={() => {
                  setIsModalOpen(false);
                  triggerToast('success', 'Appointment request confirmed with Master Tailor!');
                }}
              >
                Confirm Appointment
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <p className="text-xs text-gray-600 leading-relaxed">
              Our tailoring specialists provide individual fittings at our Flagship Atelier or virtually through the <b>AI Fit Studio</b>. Please confirm your details below:
            </p>
            <Input label="Client Name" value="Rahul Verma" readOnly />
            <Input label="Contact Telephone" value="+91 98765 00001" readOnly />
            <Dropdown
              label="Preferred Time of Consultation"
              options={[
                { value: 'morning', label: 'Morning (10:00 AM – 1:00 PM)' },
                { value: 'afternoon', label: 'Afternoon (2:00 PM – 5:00 PM)', badge: 'Recommended' },
                { value: 'evening', label: 'Evening (6:00 PM – 8:00 PM)' },
              ]}
              value="afternoon"
            />
          </div>
        </Modal>
      </main>

      <StoreFooter />
    </div>
  );
}
