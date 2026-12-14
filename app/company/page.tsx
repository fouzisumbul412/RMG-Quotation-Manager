'use client';

import React, { useState, useEffect } from 'react';
import {
  Building2,
  MapPin,
  Mail,
  Phone,
  FileCheck,
  Save,
  Printer,
  Sparkles,
} from 'lucide-react';
import Image from 'next/image';
import AppShell from '@/components/AppShell';
import { CompanySettings } from '@/lib/types';
import { api } from '@/lib/apiClient';

const EMPTY_SETTINGS: CompanySettings = {
  companyName: '', tagline: '', registeredOffice: '', adminOffice: '', factory: '',
  email: '', phone: '', gstin: '', pan: '', website: '',
};

export default function CompanyProfilePage() {
  const [settings, setSettings] = useState<CompanySettings>(EMPTY_SETTINGS);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<CompanySettings>(EMPTY_SETTINGS);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.company.get().then((s) => {
      setSettings(s);
      setFormData(s);
    }).catch((e) => setError(e instanceof Error ? e.message : 'Unable to load company settings.'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const updated = await api.company.update(formData);
      setSettings(updated);
      setIsEditing(false);
      setError(null);
      setToastMsg('Company profile and letterhead defaults updated successfully.');
      setTimeout(() => setToastMsg(null), 3000);
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to save company settings.'); }
  };

  return (
    <AppShell
      title="Company Profile & Letterhead"
      subtitle="Official corporate entity information, factory location, tax registrations, and pre-printed letterhead template."
      breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Company Profile' }]}
    >
      <div className="max-w-5xl mx-auto space-y-6">
        {error && <div role="alert" className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">{error}</div>}
        {loading && <div className="text-xs text-slate-500">Loading company settings...</div>}
        {toastMsg && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between">
            <span>{toastMsg}</span>
            <button onClick={() => setToastMsg(null)} className="text-emerald-500">
              &times;
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
          {/* Left Column: Entity Information */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b pb-3 border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="relative w-11 h-11 shrink-0">
                    <Image
                      src="/assets/aistudio/rmg_icon.png"
                      alt="RMG Flexipack Logo"
                      width={44}
                      height={44}
                      className="object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      {settings.companyName}
                    </h2>
                    <p className="text-[11px] text-slate-500 uppercase font-semibold tracking-wider">
                      {settings.tagline}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsEditing(!isEditing)}
                  className="px-3 py-1 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-300 transition-colors"
                >
                  {isEditing ? 'Cancel Edit' : 'Edit Company Info'}
                </button>
              </div>

              {isEditing ? (
                <form onSubmit={handleSave} className="space-y-4 text-xs">
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">Company Name</label>
                    <input
                      type="text"
                      value={formData.companyName}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">Tagline / Motto</label>
                    <input
                      type="text"
                      value={formData.tagline}
                      onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">Registered Office</label>
                    <textarea
                      rows={2}
                      value={formData.registeredOffice}
                      onChange={(e) => setFormData({ ...formData, registeredOffice: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">Admin Office</label>
                    <textarea
                      rows={2}
                      value={formData.adminOffice}
                      onChange={(e) => setFormData({ ...formData, adminOffice: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">Factory Address</label>
                    <textarea
                      rows={2}
                      value={formData.factory}
                      onChange={(e) => setFormData({ ...formData, factory: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 dark:text-slate-300">Email</label>
                      <input
                        type="text"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 dark:text-slate-300">Phone</label>
                      <input
                        type="text"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 dark:text-slate-300">GSTIN</label>
                      <input
                        type="text"
                        value={formData.gstin}
                        onChange={(e) => setFormData({ ...formData, gstin: e.target.value })}
                        className="w-full px-3 py-1.5 font-mono uppercase rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700 dark:text-slate-300">PAN</label>
                      <input
                        type="text"
                        value={formData.pan}
                        onChange={(e) => setFormData({ ...formData, pan: e.target.value })}
                        className="w-full px-3 py-1.5 font-mono uppercase rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                      />
                    </div>
                  </div>
                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
                    >
                      Save Company Information
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4 text-xs">
                  <div>
                    <span className="text-slate-400 font-semibold block uppercase text-[10px] tracking-wider mb-1">
                      Registered Office
                    </span>
                    <p className="text-slate-800 dark:text-slate-200">{settings.registeredOffice}</p>
                  </div>

                  <div>
                    <span className="text-slate-400 font-semibold block uppercase text-[10px] tracking-wider mb-1">
                      Admin Office
                    </span>
                    <p className="text-slate-800 dark:text-slate-200">{settings.adminOffice}</p>
                  </div>

                  <div>
                    <span className="text-slate-400 font-semibold block uppercase text-[10px] tracking-wider mb-1">
                      Manufacturing Plant / Factory
                    </span>
                    <p className="text-slate-800 dark:text-slate-200">{settings.factory}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="text-slate-400 font-semibold block uppercase text-[10px] tracking-wider mb-1">
                        Contact Details
                      </span>
                      <p className="text-slate-800 dark:text-slate-200">{settings.phone}</p>
                      <p className="text-slate-800 dark:text-slate-200">{settings.email}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 font-semibold block uppercase text-[10px] tracking-wider mb-1">
                        Tax Registration
                      </span>
                      <p className="text-slate-800 dark:text-slate-200 font-mono font-semibold">GSTIN: {settings.gstin}</p>
                      <p className="text-slate-800 dark:text-slate-200 font-mono">PAN: {settings.pan}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Pre-printed Letterhead Preview */}
          {/* <div className="lg:col-span-5 space-y-4">
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Official Letterhead Asset
                </span>
                <span className="text-[10px] text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded font-semibold">
                  A4 High-Res PDF
                </span>
              </div>

              <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-slate-100 relative aspect-[1/1.414] shadow-inner">
                <Image
                  src="/assets/aistudio/rmg_letterhead_bg.png"
                  alt="RMG Flexipack Official Letterhead"
                  fill
                  className="object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>

              <p className="text-[11px] text-slate-500 leading-relaxed">
                This authentic RMG Flexipack letterhead background is used for printing quotations and generating commercial PDFs.
              </p>
            </div>
          </div> */}
        </div>
      </div>
    </AppShell>
  );
}
