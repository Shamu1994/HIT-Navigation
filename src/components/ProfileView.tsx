/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { User, Mail, ShieldAlert, Award, FileText, Check, FileCheck } from 'lucide-react';
import { UserProfile } from '../types';

interface PaymentHistoryItem {
  propertyId: string;
  propertyName: string;
  amount: number;
  invoiceNumber: string;
  date: string;
}

interface ProfileViewProps {
  user: UserProfile;
  paymentHistory: PaymentHistoryItem[];
}

export default function ProfileView({ user, paymentHistory }: ProfileViewProps) {
  return (
    <div className="flex-1 min-h-screen bg-gray-50/70 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight flex items-center space-x-2">
            <User className="w-6 h-6 text-blue-600" />
            <span>Profile and Account Ledger</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
            Manage your personal credentials, student status verification, and active Stripe receipts histories.
          </p>
        </div>

        {/* Profile Card Summary & Identification */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col md:flex-row gap-6 items-center">
          <div className="w-20 h-20 rounded-2xl bg-blue-100 text-blue-700 font-extrabold flex items-center justify-center text-3xl shadow-sm md:shrink-0 transform transition hover:scale-105">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 space-y-2 text-center md:text-left min-w-0">
            <div className="flex flex-col md:flex-row md:items-center gap-2">
              <h2 className="text-xl font-bold text-gray-950 truncate">{user.name}</h2>
              <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 bg-blue-50 border border-blue-100 text-[10px] font-bold text-blue-600 rounded-md uppercase mx-auto md:mx-0 shrink-0">
                <Award className="w-3 h-3 text-blue-500" />
                <span>Verified Student</span>
              </span>
            </div>
            
            <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4 text-xs font-semibold text-gray-500">
              <div className="flex items-center space-x-1">
                <Mail className="w-4 h-4 text-gray-400 shrink-0" />
                <span className="truncate">{user.email}</span>
              </div>
              <div className="flex items-center space-x-1">
                <ShieldAlert className="w-4 h-4 text-gray-400 shrink-0" />
                <span>Student ID: HIT-4929-ZA</span>
              </div>
            </div>
          </div>
        </div>

        {/* Secure Rent Payment ledger list (SECURED VIA STRIPE) */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-xs">
          <div className="px-5 py-4 border-b border-gray-50 bg-gray-50/20 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <FileCheck className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-gray-950">Payment Ledger (Secured via Stripe)</h3>
            </div>
            <span className="text-[10px] font-extrabold text-emerald-600 uppercase tracking-widest bg-emerald-50 px-2 py-0.5 rounded-lg">
              Authorized Prod Gateway
            </span>
          </div>

          <div className="p-5">
            {paymentHistory.length === 0 ? (
              <div className="py-8 text-center text-gray-404">
                <div className="w-12 h-12 bg-gray-50 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-3 border border-gray-100">
                  <FileText className="w-6 h-6" />
                </div>
                <p className="text-sm font-bold text-gray-900 leading-none">No active receipts available</p>
                <p className="text-xs text-gray-400 leading-normal mt-1 max-w-xs mx-auto">
                  Rent statements and holding deposit invoices will appear here once you make payments through our secure Stripe portal!
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-wider pb-3">
                      <th className="pb-3 text-left">Invoice Number</th>
                      <th className="pb-3 text-left">Accommodation Spec</th>
                      <th className="pb-3 text-center">Amount Paid</th>
                      <th className="pb-3 text-right">Authorized Date</th>
                      <th className="pb-3 text-right">Stripe Gateway</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {paymentHistory.map((invoice, idx) => (
                      <tr key={idx} className="text-xs hover:bg-gray-50/40">
                        <td className="py-3.5 font-mono font-bold text-gray-900">{invoice.invoiceNumber}</td>
                        <td className="py-3.5 font-bold text-gray-950">{invoice.propertyName} <span className="text-[10px] text-gray-400 font-medium block">Holding Deposit</span></td>
                        <td className="py-3.5 font-black text-gray-950 text-center">R{invoice.amount.toLocaleString()}</td>
                        <td className="py-3.5 text-right font-semibold text-gray-500">{invoice.date}</td>
                        <td className="py-3.5 text-right">
                          <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 rounded-lg py-1 px-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span>Paid Securely</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Quick Preference summary card */}
        <div className="p-5 bg-blue-50/30 rounded-2xl border border-blue-50 flex items-start gap-3">
          <Award className="w-6 h-6 text-blue-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-gray-900 tracking-tight leading-none">Weights & Matching Calibration</h4>
            <p className="text-xs text-blue-800 font-semibold leading-relaxed mt-1">
              Currently utilizing personal priority slider configurations (Affordability: {user.preferences.affordability}%, Distance: {user.preferences.distance}%). Re-calibrate these ratios at any time inside the <b>My Preferences Dashboard</b> to update matched indicators in real-time.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
