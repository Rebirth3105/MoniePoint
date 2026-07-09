import React, { useState, useEffect } from 'react';
import { Transaction, TransactionType } from '../types';
import { useCurrency } from './CurrencyContext';
import { ArrowLeft, Share2, Download, ChevronDown, ChevronUp } from 'lucide-react';

interface ReceiptProps {
  transactionId: string;
  transactions: Transaction[];
  onBack: () => void;
  onNotify?: (msg: string) => void;
}

const Receipt: React.FC<ReceiptProps> = ({ transactionId, transactions, onBack, onNotify }) => {
  const { formatAmount } = useCurrency();
  const [isLoading, setIsLoading] = useState(true);
  const [isExpanded, setIsExpanded] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  const transaction = transactions.find(t => t.id === transactionId);
  if (!transaction) {
    return (
      <div className="p-12 text-center font-sans bg-[#020815] min-h-screen text-white flex flex-col items-center justify-center">
        <p className="font-bold text-base mb-4 text-slate-300">Transaction not found.</p>
        <button onClick={onBack} className="px-6 py-2.5 bg-[#0359FF] text-white rounded-xl text-sm font-bold active:scale-95 transition-transform">
          Go Back
        </button>
      </div>
    );
  }

  const isFailed = transaction.status === 'Failed';
  const isPending = transaction.status === 'Pending';
  
  const dateObj = transaction.date ? new Date(transaction.date) : new Date();
  
  let formattedDateFull = '';
  if (transaction.id === 'tx_kehinde_custom_10000') {
    formattedDateFull = 'Wednesday, July 8th, 2026 | 3:24 AM';
  } else {
    const nigeriaTimeStr = dateObj.toLocaleString("en-US", { timeZone: "Africa/Lagos" });
    const nigeriaDate = new Date(nigeriaTimeStr);
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    
    const dayName = dayNames[nigeriaDate.getDay()];
    const monthName = monthNames[nigeriaDate.getMonth()];
    const dateNum = nigeriaDate.getDate();
    const suffix = (dateNum === 1 || dateNum === 21 || dateNum === 31) ? "st" : (dateNum === 2 || dateNum === 22) ? "nd" : (dateNum === 3 || dateNum === 23) ? "rd" : "th";
    
    formattedDateFull = `${dayName}, ${monthName} ${dateNum}${suffix}, ${nigeriaDate.getFullYear()} | ${nigeriaDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}`;
  }

  const isBillPayment = transaction.category?.toLowerCase().includes('bill') || 
                        transaction.category?.toLowerCase().includes('utilit') || 
                        transaction.merchant?.toLowerCase().includes('sporty') ||
                        transaction.merchant?.toLowerCase().includes('bet');

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Receipt - ${transaction.merchant}`,
        text: `Transaction Receipt of ${formatAmount(transaction.amount)}`,
        url: window.location.href
      }).catch(() => {
        // Fallback copy
        navigator.clipboard.writeText(`Moniepoint Receipt: ${formatAmount(transaction.amount)} to ${transaction.merchant}. Ref: ${transaction.referenceNumber || 'N/A'}`);
        onNotify?.("Receipt info copied to clipboard!");
      });
    } else {
      navigator.clipboard.writeText(`Moniepoint Receipt: ${formatAmount(transaction.amount)} to ${transaction.merchant}. Ref: ${transaction.referenceNumber || 'N/A'}`);
      onNotify?.("Receipt info copied to clipboard!");
    }
  };

  const handleDownload = () => {
    try {
      const textContent = `
=========================================
          MONIEPOINT TRANSACTION RECEIPT
=========================================
Status: ${transaction.status.toUpperCase()}
Amount: ${formatAmount(transaction.amount)}
Date: ${formattedDateFull}
Reference: ${transaction.referenceNumber || 'TRF|2MPkihe8|2073539164837875712'}
Type: ${transaction.type.toUpperCase()}
Category: ${transaction.category}
-----------------------------------------
Beneficiary: ${transaction.merchant}
Source: MONIEPOINT
Sender: KAZEEM ABIMBOLA ADEBISI
=========================================
`;
      const blob = new Blob([textContent], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Moniepoint_Receipt_${transaction.id}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      onNotify?.("Receipt downloaded successfully!");
    } catch (e) {
      onNotify?.("Failed to download receipt.");
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#020815]">
        <div className="w-10 h-10 rounded-full border-4 border-slate-800 border-t-amber-500 animate-spin mb-4"></div>
      </div>
    );
  }

  return (
    <div className="bg-[#020815] min-h-screen text-white font-sans flex flex-col items-center py-4 px-4 w-full">
      
      {/* Top Navigation Bar */}
      <div className="w-full max-w-[420px] flex items-center justify-between py-4 mb-4 border-b border-[#1e2d4d]/20 px-1">
        <button 
          onClick={onBack} 
          className="p-2 hover:bg-white/5 rounded-full transition-colors text-slate-400 hover:text-white"
          id="receipt-back-btn"
          aria-label="Go Back"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-sm font-black tracking-wide text-white uppercase">
          {isBillPayment ? 'Bill Payment Details' : 'Transfer Details'}
        </h1>
        <div className="w-9"></div> {/* spacer */}
      </div>

      {/* Main Status & Amount Card */}
      <div className="w-full max-w-[420px] bg-[#0a1224]/80 border border-[#1e2d4d]/40 rounded-2xl p-6 mb-4 relative overflow-hidden shadow-md">
        <div className="flex justify-between items-center mb-1">
          <h2 className="text-4xl font-black tracking-tight text-white">{formatAmount(transaction.amount)}</h2>
          <span className={`inline-block px-3 py-1 text-[10px] font-black tracking-widest uppercase rounded-md border shrink-0
            ${isFailed 
              ? 'bg-rose-950/40 text-rose-500 border-rose-500/20' 
              : isPending 
                ? 'bg-amber-950/40 text-amber-500 border-amber-500/20' 
                : 'bg-emerald-950/40 text-[#10b981] border-emerald-500/20'}`}>
            {isFailed ? 'FAILED' : isPending ? 'PENDING' : 'SUCCESSFUL'}
          </span>
        </div>
        <p className="text-[#7c8da5] text-xs font-bold mt-2 opacity-80">
          {formattedDateFull}
        </p>
      </div>

      {/* Action Row */}
      <div className="w-full max-w-[420px] grid grid-cols-2 gap-4 mb-5 px-0.5">
        <button 
          onClick={handleShare}
          className="bg-[#0a1224]/80 border border-[#1e2d4d]/40 rounded-2xl p-4 flex items-center gap-3 w-full cursor-pointer hover:bg-[#0c162b]/80 transition-all active:scale-95 text-left"
          id="receipt-share-btn"
        >
          <div className="bg-white/5 text-[#0359FF] rounded-xl p-2.5 shrink-0">
            <Share2 size={20} className="text-white" />
          </div>
          <div>
            <p className="text-[#7c8da5] text-[10px] uppercase font-black tracking-wider mb-0.5">Share</p>
            <p className="text-white text-[13px] font-black">Receipt</p>
          </div>
        </button>
        <button 
          onClick={handleDownload}
          className="bg-[#0a1224]/80 border border-[#1e2d4d]/40 rounded-2xl p-4 flex items-center gap-3 w-full cursor-pointer hover:bg-[#0c162b]/80 transition-all active:scale-95 text-left"
          id="receipt-download-btn"
        >
          <div className="bg-white/5 text-[#0359FF] rounded-xl p-2.5 shrink-0">
            <Download size={20} className="text-white" />
          </div>
          <div>
            <p className="text-[#7c8da5] text-[10px] uppercase font-black tracking-wider mb-0.5">Download</p>
            <p className="text-white text-[13px] font-black">Receipt</p>
          </div>
        </button>
      </div>

      {/* Amounts Breakdown Card */}
      <div className="w-full max-w-[420px] bg-[#0a1224]/80 border border-[#1e2d4d]/40 rounded-2xl p-6 mb-5 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <span className="text-[#7c8da5] text-xs font-bold">Transaction Amount</span>
          <span className="text-white font-black text-[15px]">{formatAmount(transaction.amount)}</span>
        </div>
        <div className="flex justify-between items-center mb-4">
          <span className="text-[#7c8da5] text-xs font-bold">Charge</span>
          <span className="text-white font-black text-[15px]">{formatAmount(0)}</span>
        </div>
        <div className="border-t border-[#1e2d4d]/30 my-4"></div>
        <div className="flex justify-between items-center">
          <span className="text-[#7c8da5] text-xs font-bold">Total Debit</span>
          <span className="text-white font-black text-[15px]">{formatAmount(transaction.amount)}</span>
        </div>
      </div>

      {/* Other Details Title Bar */}
      <div 
        className="w-full max-w-[420px] px-1 flex items-center justify-between mb-3 cursor-pointer select-none" 
        onClick={() => setIsExpanded(!isExpanded)}
        id="receipt-toggle-details"
      >
        <span className="text-[#7c8da5] text-[10px] font-black uppercase tracking-widest">Other Details</span>
        <button className="text-[#7c8da5] hover:text-white transition-colors">
          {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>
      </div>

      {/* Other Details Card */}
      {isExpanded && (
        <div className="w-full max-w-[420px] bg-[#0a1224]/80 border border-[#1e2d4d]/40 rounded-2xl p-6 mb-8 divide-y divide-[#1e2d4d]/30 shadow-sm animate-fade-in">
          {isBillPayment ? (
            <>
              <div className="pb-4" id="receipt-detail-biller">
                <p className="text-[#7c8da5] text-[10px] font-black uppercase tracking-wider mb-1.5">Biller</p>
                <p className="font-black text-[14px] text-white uppercase tracking-tight">{transaction.merchant}</p>
              </div>
              <div className="py-4" id="receipt-detail-beneficiary-id">
                <p className="text-[#7c8da5] text-[10px] font-black uppercase tracking-wider mb-1.5">Beneficiary ID</p>
                <p className="font-black text-[14px] text-white uppercase tracking-tight">{transaction.location?.match(/\d+/)?.[0] || '7040321465'}</p>
              </div>
            </>
          ) : (
            <>
              <div className="pb-4" id="receipt-detail-beneficiary-name">
                <p className="text-[#7c8da5] text-[10px] font-black uppercase tracking-wider mb-1.5">Beneficiary Name</p>
                <p className="font-black text-[14px] text-white uppercase tracking-tight">{transaction.merchant}</p>
              </div>
              <div className="py-4" id="receipt-detail-beneficiary-bank">
                <p className="text-[#7c8da5] text-[10px] font-black uppercase tracking-wider mb-1.5">Beneficiary Bank</p>
                <p className="font-black text-[14px] text-white uppercase tracking-tight">
                  {transaction.location?.split('|')[0]?.replace('Transfer To ', '')?.split('Account')[0]?.trim() || 'OPay'}
                </p>
              </div>
              <div className="py-4" id="receipt-detail-beneficiary-account">
                <p className="text-[#7c8da5] text-[10px] font-black uppercase tracking-wider mb-1.5">Beneficiary Account</p>
                <p className="font-black text-[14px] text-white uppercase tracking-tight">{transaction.location?.match(/\d+/)?.[0] || '7040321465'}</p>
              </div>
            </>
          )}
          <div className="py-4" id="receipt-detail-ref">
            <p className="text-[#7c8da5] text-[10px] font-black uppercase tracking-wider mb-1.5">Transaction Reference</p>
            <p className="font-black text-[13px] text-white break-all leading-relaxed">{transaction.referenceNumber || 'TRF|2MPkihe8|2073539164837875712'}</p>
          </div>
          <div className="pt-4" id="receipt-detail-business">
            <p className="text-[#7c8da5] text-[10px] font-black uppercase tracking-wider mb-1.5">Business Name</p>
            <p className="font-black text-[14px] text-white uppercase tracking-tight">KAZEEM ABIMBOLA ADEBISI</p>
          </div>
        </div>
      )}

      {/* Back to Dashboard Quick Action */}
      <div className="w-full max-w-[420px] px-1 mb-8">
        <button 
          onClick={onBack}
          className="w-full bg-[#0359FF] hover:bg-[#1a6aff] text-white py-3.5 rounded-xl font-bold text-[14px] tracking-wide shadow-md active:scale-95 transition-all text-center"
          id="receipt-done-btn"
        >
          Done
        </button>
      </div>

    </div>
  );
};

export default Receipt;
