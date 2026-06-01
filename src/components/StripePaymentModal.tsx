/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CreditCard, ShieldCheck, X, Check, Loader2, Landmark } from 'lucide-react';
import { Accommodation } from '../types';

interface StripePaymentModalProps {
  property: Accommodation | null;
  isOpen: boolean;
  onClose: () => void;
  onPaymentSuccess: (receipt: {
    propertyId: string;
    propertyName: string;
    amount: number;
    invoiceNumber: string;
    date: string;
  }) => void;
}

export default function StripePaymentModal({
  property,
  isOpen,
  onClose,
  onPaymentSuccess
}: StripePaymentModalProps) {
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [cardholder, setCardholder] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [receiptDetails, setReceiptDetails] = useState<any>(null);

  if (!isOpen || !property) return null;

  // Format credit card inputs
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    let formatted = '';
    for (let i = 0; i < value.length; i++) {
      if (i > 0 && i % 4 === 0) {
        formatted += ' ';
      }
      formatted += value[i];
    }
    setCardNumber(formatted.slice(0, 19));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (value.length >= 2) {
      setExpiry(`${value.slice(0, 2)}/${value.slice(2, 4)}`);
    } else {
      setExpiry(value);
    }
  };

  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, '');
    setCvc(val.slice(0, 4));
  };

  const handleSubmitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (cardNumber.length < 15 || expiry.length < 5 || cvc.length < 3 || !cardholder) {
      alert("Please enter valid credit card credential details.");
      return;
    }

    setIsProcessing(true);

    // Simulate Stripe payment processing secure delays
    setTimeout(() => {
      const invoiceNum = 'INV-HIT-' + Math.floor(100000 + Math.random() * 900000);
      const todayString = new Date().toLocaleDateString('en-ZA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      const receipt = {
        propertyId: property.id,
        propertyName: property.name,
        amount: property.price,
        invoiceNumber: invoiceNum,
        date: todayString
      };

      setReceiptDetails(receipt);
      setIsProcessing(false);
      setIsCompleted(true);
    }, 2500);
  };

  const handleFinish = () => {
    if (receiptDetails) {
      onPaymentSuccess(receiptDetails);
    }
    setIsCompleted(false);
    setReceiptDetails(null);
    setCardNumber('');
    setExpiry('');
    setCvc('');
    setCardholder('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans">
      <div 
        role="dialog"
        aria-modal="true"
        aria-labelledby="stripe-modal-title"
        className="relative bg-white w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl border border-gray-100 animate-in zoom-in-95 duration-200"
      >
        
        {/* Header Ribbon */}
        <div className="bg-blue-600 text-white py-4.5 px-6 flex justify-between items-center shadow-sm">
          <div className="flex items-center space-x-2">
            <CreditCard className="w-5 h-5 text-white/95" />
            <span id="stripe-modal-title" className="font-extrabold text-sm tracking-wider uppercase">Stripe Secure Pay</span>
          </div>

          {!isProcessing && !isCompleted && (
            <button 
              type="button"
              onClick={onClose} 
              className="text-white/80 hover:text-white p-1 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Modal Core Canvas */}
        <div className="p-6">
          {!isCompleted ? (
            <form onSubmit={handleSubmitPayment} className="space-y-6">
              
              {/* Transaction Recap Widget */}
              <div className="bg-gray-50 p-4.5 rounded-xl border border-gray-150/45 space-y-2">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest block leading-none">Checkout Summary</span>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-gray-900 truncate pr-2">{property.name} Deposit</span>
                  <span className="text-base font-black text-gray-950 shrink-0">{`$${property.price.toLocaleString()}`}</span>
                </div>
                <div className="flex justify-between items-center text-[11px] text-gray-400 font-medium">
                  <span>Subsidized Transaction Fee</span>
                  <span className="text-green-600 font-bold">$0,00 (Free)</span>
                </div>
              </div>

              {/* Form Input Elements */}
              <div className="space-y-4">
                {/* Cardholder name */}
                <div>
                  <label htmlFor="card-cardholder" className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">
                    Cardholder Name
                  </label>
                  <input
                    id="card-cardholder"
                    type="text"
                    required
                    placeholder="John Doe"
                    disabled={isProcessing}
                    value={cardholder}
                    onChange={(e) => setCardholder(e.target.value)}
                    className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50/20"
                  />
                </div>

                {/* Card Number */}
                <div>
                  <label htmlFor="card-number" className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">
                    Card Number
                  </label>
                  <div className="relative">
                    <input
                      id="card-number"
                      type="text"
                      required
                      placeholder="4000 1234 5678 9010"
                      disabled={isProcessing}
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      className="block w-full pl-4 pr-11 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50/20"
                    />
                    <span className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-gray-400 font-bold text-xs uppercase">
                      Visa
                    </span>
                  </div>
                </div>

                {/* Expiry & CVC inline */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="card-expiry" className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">
                      Expiry Date
                    </label>
                    <input
                      id="card-expiry"
                      type="text"
                      required
                      placeholder="MM/YY"
                      disabled={isProcessing}
                      value={expiry}
                      onChange={handleExpiryChange}
                      className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50/20 text-center"
                    />
                  </div>
                  <div>
                    <label htmlFor="card-cvc" className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">
                      CVC / CVV
                    </label>
                    <input
                      id="card-cvc"
                      type="password"
                      required
                      placeholder="•••"
                      disabled={isProcessing}
                      value={cvc}
                      onChange={handleCvcChange}
                      className="block w-full px-4 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50/20 text-center"
                    />
                  </div>
                </div>
              </div>

              {/* Secure badge details and CTA */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-center space-x-1.5 text-xs font-semibold text-emerald-600">
                  <ShieldCheck className="w-4 h-4 fill-emerald-50" />
                  <span>Stripe security network active. 256-bit SSL encryption.</span>
                </div>

                <button
                  type="submit"
                  disabled={isProcessing}
                  id="btn-confirm-payment-checkout"
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl transition-all shadow-md active:scale-95 disabled:opacity-50 flex items-center justify-center space-x-2 cursor-pointer"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Contacting bank and acquiring checkout...</span>
                    </>
                  ) : (
                    <>
                      <Landmark className="w-4 h-4" />
                      <span>{`Proceed and Pay $${property.price.toLocaleString()}`}</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          ) : (
            
            // Payment Success screen ( glowing receipt invoices )
            <div className="py-6 flex flex-col items-center justify-center text-center space-y-6 animate-in zoom-in-95 duration-200">
              {/* Rounded Green check logo */}
              <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-150 flex items-center justify-center text-emerald-600 shadow-md">
                <Check className="w-8 h-8 stroke-[3]" />
              </div>

              <div className="space-y-1.5 px-4">
                <h3 className="text-xl font-extrabold text-gray-900 tracking-tight">Invoice Paid Securely!</h3>
                <p className="text-xs font-semibold text-emerald-600">Secure transaction authorized via Stripe Checkout.</p>
              </div>

              {/* Generated Receipt Voucher layout */}
              <div className="w-full bg-gray-50 border border-gray-150 p-5 rounded-2xl text-left font-mono text-xs text-gray-600 space-y-3 shadow-3xs">
                <div className="flex justify-between font-bold border-b border-gray-200 pb-2 text-gray-800">
                  <span>STRIPE RECEIPT</span>
                  <span>SUCCESS</span>
                </div>
                
                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <span>Invoice Id:</span>
                    <span className="font-bold text-gray-800" id="receipt-invoice-val">{receiptDetails?.invoiceNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Accommodation:</span>
                    <span className="font-bold text-gray-800 truncate pl-4 text-right">{receiptDetails?.propertyName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Authorized Amount:</span>
                    <span className="font-bold text-gray-800">{`$${receiptDetails?.amount.toLocaleString()},00`}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Payment Gateway:</span>
                    <span className="font-bold text-blue-600">STRIPE PROD</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Authorized At:</span>
                    <span className="font-bold text-gray-800 text-right">{receiptDetails?.date}</span>
                  </div>
                </div>

                <div className="border-t border-dashed border-gray-200 pt-3 text-center text-[10px] text-gray-400 font-bold">
                  THANK YOU FOR CHOOSING HIT NAVIGATOR
                </div>
              </div>

              <button
                onClick={handleFinish}
                type="button"
                id="btn-return-from-receipt"
                className="w-full py-3.5 bg-gray-900 hover:bg-gray-850 text-white font-bold text-sm rounded-xl transition-all shadow-sm select-none cursor-pointer"
              >
                Close and Return to App
              </button>
            </div>

          )}
        </div>

      </div>
    </div>
  );
}
