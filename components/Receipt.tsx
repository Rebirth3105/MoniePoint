import React, { useState, useEffect, useRef } from 'react';
import { MOCK_TRANSACTIONS } from '../constants';
import { TransactionType } from '../types';
import { useCurrency } from './CurrencyContext';

interface ReceiptProps {
  transactionId: string;
  onBack: () => void;
  onNotify?: (msg: string) => void;
}

const Receipt: React.FC<ReceiptProps> = ({ transactionId, onBack, onNotify }) => {
  const { formatAmount } = useCurrency();
  const [isLoading, setIsLoading] = useState(true);
  const receiptRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 400);
    return () => clearTimeout(timer);
  }, []);

  const transaction = MOCK_TRANSACTIONS.find(t => t.id === transactionId);
  if (!transaction) {
    return (
      <div className="p-12 text-center font-sans bg-slate-50 min-h-screen text-slate-900">
        <p className="font-bold text-base mb-4">Transaction not found.</p>
        <button onClick={onBack} className="px-6 py-2.5 bg-[#0359FF] text-white rounded-full text-sm font-bold">
          Go Back
        </button>
      </div>
    );
  }

  const isFailed = transaction.status === 'Failed';
  const isPending = transaction.status === 'Pending';
  
  const dateObj = new Date();
  const nigeriaTimeStr = dateObj.toLocaleString("en-US", { timeZone: "Africa/Lagos" });
  const nigeriaDate = new Date(nigeriaTimeStr);
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  
  const dayName = dayNames[nigeriaDate.getDay()];
  const monthName = monthNames[nigeriaDate.getMonth()];
  const dateNum = nigeriaDate.getDate();
  const suffix = (dateNum === 1 || dateNum === 21 || dateNum === 31) ? "st" : (dateNum === 2 || dateNum === 22) ? "nd" : (dateNum === 3 || dateNum === 23) ? "rd" : "th";
  
  const formattedDateFull = `${dayName}, ${monthName} ${dateNum}${suffix}, ${nigeriaDate.getFullYear()} | ${nigeriaDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}`;

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Receipt - ${transaction.merchant}`,
        text: `Transaction Receipt of ${formatAmount(transaction.amount)}`,
        url: window.location.href
      }).catch(() => {
        onNotify?.("Link copied!");
      });
    } else {
      onNotify?.("Receipt details copied!");
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white">
        <div className="w-10 h-10 rounded-full border-4 border-slate-200 border-t-[#0359FF] animate-spin mb-4"></div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen text-slate-900 font-sans flex flex-col items-center">
      <div className="fixed bottom-6 w-full max-w-md px-4 flex gap-4 z-50">
          <button 
            onClick={onBack}
            className="flex-1 bg-white text-[#0359FF] py-3.5 rounded-xl font-bold text-[15px] tracking-wide shadow-[0_0_15px_rgba(0,0,0,0.1)] active:scale-95 transition-transform flex items-center justify-center gap-2 border border-[#0359FF]"
          >
            Go Back
          </button>
          <button 
            onClick={handleShare}
            className="flex-1 bg-[#0359FF] text-white py-3.5 rounded-xl font-bold text-[15px] tracking-wide shadow-lg shadow-[#0359FF]/20 active:scale-95 transition-transform flex items-center justify-center gap-2"
          >
            Share Receipt
          </button>
      </div>

      <div className="w-full max-w-md mt-2 mb-32 relative" ref={receiptRef}>
         {/* Background wrapping the receipt - this is what gets shared! */}
         <div className="absolute inset-0 bg-white overflow-hidden z-0 rounded-[2.5rem] border border-slate-200">
            {/* Background SVG curves matching Moniepoint design */}
            <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 400 800">
               {/* Top left yellow filled curve */}
               <path d="M 0,100 C 60,150 70,250 0,300 Z" fill="#eab308" />
               {/* Top left blue stroke curve */}
               <path d="M 0,80 C 80,140 90,260 0,320" fill="none" stroke="#0359FF" strokeWidth="4" />
               
               {/* Middle right blue filled curve */}
               <path d="M 400,250 C 350,300 340,400 400,450 Z" fill="#0359FF" />
               {/* Middle right yellow stroke curve */}
               <path d="M 400,230 C 330,290 320,410 400,470" fill="none" stroke="#eab308" strokeWidth="4" />
               
               {/* Bottom left yellow filled curve */}
               <path d="M 0,550 C 80,600 90,750 0,800 Z" fill="#eab308" />
               {/* Bottom left blue stroke curve */}
               <path d="M 0,530 C 100,590 110,760 0,820" fill="none" stroke="#0359FF" strokeWidth="4" />

               {/* Bottom edge background for scallops visibility */}
               <path d="M 0,780 C 150,750 250,850 400,780 L 400,800 L 0,800 Z" fill="#0359FF" opacity="0.8" />
               <path d="M 0,790 C 200,820 300,740 400,790 L 400,800 L 0,800 Z" fill="#eab308" opacity="0.9" />
            </svg>
         </div>

         <div className="relative z-10 pt-4 pb-6 px-3 sm:px-5 drop-shadow-sm min-h-[800px]">
             <div className="bg-white pt-10 px-6 sm:px-8 pb-16 h-full border border-slate-100"
                  style={{
                     maskImage: 'radial-gradient(14px at 14px 100%, transparent 14px, black 15px)',
                     maskSize: '28px 100%',
                     maskRepeat: 'repeat-x',
                     maskPosition: 'bottom',
                     WebkitMaskImage: 'radial-gradient(14px at 14px 100%, transparent 14px, black 15px)',
                     WebkitMaskSize: '28px 100%',
                     WebkitMaskRepeat: 'repeat-x',
                     WebkitMaskPosition: 'bottom',
                     borderTopLeftRadius: '2rem',
                     borderTopRightRadius: '2rem'
                  }}>
            <div className="flex justify-between items-start mb-10">
               <div>
                  <span className="inline-block px-3 py-1 bg-[#e0ebff] text-[#0359FF] font-bold text-[11px] rounded uppercase tracking-wide mb-3">
                     {transaction.type === TransactionType.CREDIT ? 'CREDIT' : 'DEBIT'}
                  </span>
                  <h2 className="text-4xl font-black tracking-tight">{formatAmount(transaction.amount)}</h2>
               </div>
               <div className="w-12 h-12 bg-[#0359FF] rounded-xl flex items-center justify-center text-white font-black text-2xl shadow-sm shrink-0">
                 M
               </div>
            </div>

            <div className="bg-[#f4f7fb] rounded-2xl px-6 py-2">
               <div className="py-4">
                  <p className="text-[13px] text-slate-500 font-bold mb-1.5">Transaction Type</p>
                  <span className="inline-block px-3 py-1 bg-[#e0ebff] text-[#0359FF] font-bold text-[13px] rounded uppercase tracking-wide">
                     {transaction.category}
                  </span>
               </div>
               
               <div className="py-4 border-t border-slate-200/70">
                  <p className="text-[13px] text-slate-500 font-bold mb-1.5">Transaction Status</p>
                  <span className={`inline-block px-3 py-1 font-bold text-[13px] rounded capitalize tracking-wide
                     ${isPending ? 'bg-[#fefce8] text-[#ca8a04]' : isFailed ? 'bg-[#fef2f2] text-[#dc2626]' : 'bg-[#dcfce7] text-[#16a34a]'}`}>
                     {transaction.status}
                  </span>
               </div>

               <div className="py-4 border-t border-slate-200/70">
                  <p className="text-[13px] text-slate-500 font-bold mb-1.5">Beneficiary</p>
                  <p className="font-bold text-[15px] uppercase text-slate-900">{transaction.merchant} | {transaction.location?.match(/\d+/)?.[0] || '1234567890'}</p>
               </div>
               
               <div className="py-4 border-t border-slate-200/70">
                  <p className="text-[13px] text-slate-500 font-bold mb-1.5">Beneficiary Institution</p>
                  <p className="font-bold text-[15px] text-slate-900">{transaction.location?.split('|')[0]?.replace('Transfer To ', '')?.split('Account')[0]?.trim() || 'OPay'}</p>
               </div>
               
               <div className="py-4 border-t border-slate-200/70">
                  <p className="text-[13px] text-slate-500 font-bold mb-1.5">Sender Name</p>
                  <p className="font-bold text-[15px] uppercase text-slate-900">KAZEEM ABIMBOLA ADEBISI</p>
               </div>

               <div className="py-4 border-t border-slate-200/70">
                  <p className="text-[13px] text-slate-500 font-bold mb-1.5">Source Institution</p>
                  <p className="font-bold text-[15px] uppercase text-slate-900">MONIEPOINT</p>
               </div>

               <div className="py-4 border-t border-slate-200/70">
                  <p className="text-[13px] text-slate-500 font-bold mb-1.5">Transaction Date</p>
                  <p className="font-bold text-[15px] text-slate-900">{formattedDateFull}</p>
               </div>

               <div className="py-4 border-t border-slate-200/70">
                  <p className="text-[13px] text-slate-500 font-bold mb-1.5">Transaction Reference</p>
                  <p className="font-bold text-[15px] break-all text-slate-900">{transaction.referenceNumber || 'TRF|2MPkihe8|2073539164837875712'}</p>
               </div>
               
               <div className="py-4 border-t border-slate-200/70">
                  <p className="text-[13px] text-slate-500 font-bold mb-1.5">Provider Reference</p>
                  <p className="font-bold text-[15px] break-all text-slate-900">APT{Math.floor(Math.random()*10000000000000000)}</p>
               </div>
            </div>
         </div>
         </div>
      </div>
    </div>
  );
};

export default Receipt;

