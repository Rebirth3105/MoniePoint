import React, { useState, useEffect } from 'react';
import { Transaction, TransactionType, TransactionCategory, User } from '../types';
import { useCurrency } from './CurrencyContext';
import { FaceID } from './FaceID';
import { NIGERIAN_BANKS } from '../constants';

interface TransfersProps {
  onTransaction: (tx: Transaction) => void;
  onViewReceipt: (txId: string) => void;
  user: User;
}

export const Transfers: React.FC<TransfersProps> = ({ onTransaction, onViewReceipt, user }) => {
  const { currency, formatAmount, exchangeRate } = useCurrency();
  const [step, setStep] = useState(1); // 1: Input details, 2: Preview Page, 3: Success Screen
  const [amount, setAmount] = useState('');
  
  // Recipient Verification States
  const [accountNumber, setAccountNumber] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifiedName, setVerifiedName] = useState('');
  const [recipient, setRecipient] = useState('');
  
  // Bank selection states
  const [matchedBanks, setMatchedBanks] = useState<string[]>([]);
  const [bankName, setBankName] = useState('Moniepoint Microfinance Bank');
  const [isOtherBank, setIsOtherBank] = useState(false);
  const [customBankName, setCustomBankName] = useState('');
  const [lastTxId, setLastTxId] = useState<string | null>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  const isOnHold = user.accountStatus === 'On Hold';
  const isRestricted = user.accountStatus === 'Restricted';

  // Instant verification when account number is 10 digits and bank is selected
  useEffect(() => {
    // Clear previous verification when details change
    setVerifiedName('');
    setRecipient('');

    if (accountNumber.length === 10) {
      if (bankName === 'Others' && !customBankName.trim()) {
        setVerifiedName('');
        setRecipient('');
        return;
      }

      setIsVerifying(true);
      setVerifiedName('');
      setRecipient('');

      const targetBank = bankName === 'Others' ? customBankName : bankName;

      const timer = setTimeout(() => {
        // High fidelity deterministic Nigerian names list
        const firstNames = [
          "CHINONSO", "OLUWASEUN", "AMINU", "NGOZI", "BABATUNDE", "FATIMA", "KEHINDE", 
          "CHIOMA", "ADEBISI", "GANIYAT", "CHINEDU", "IBRAHIM", "EMEKA", "BOLA", "CHIDI",
          "DAMILOLA", "SOMTO", "ZAINAB", "YUSUF", "ABUBAKAR", "UCHE", "FEJIRO", "TEMITOPE"
        ];
        
        const middleNames = [
          "CHUKWUMA", "ADEMOLA", "SANI", "SYLVIA", "ALAO", "YUSUF", "OLUWATOBI", "EUNICE", 
          "ABIMBOLA", "FUNMILAYO", "NDUKA", "TARI", "KOFI", "AREMU", "OBINNA", "KAYODE"
        ];

        const lastNames = [
          "EKE", "SULEMAN", "DANBAPPA", "OKONYE", "RAFIU", "GUSAU", "ISMAILA", "IROEGBU", 
          "KAZEEM", "OLOWOLAGBA", "OPARA", "ADEDAYO", "BELLO", "CHUKWU", "OKEKE", "ADEBAYO",
          "NWACHUKWU", "ALABI", "OJO", "IGWE", "EZE", "BALOGUN", "OKAFOR", "ADEYEMI", "ALIMI"
        ];

        // Seed with account number + bank name to make it completely deterministic and non-random!
        const seed = accountNumber + targetBank;
        let hash = 0;
        for (let i = 0; i < seed.length; i++) {
          hash = (hash << 5) - hash + seed.charCodeAt(i);
          hash |= 0;
        }
        const index = Math.abs(hash);

        const fName = firstNames[index % firstNames.length];
        const mName = middleNames[(index >> 2) % middleNames.length];
        const lName = lastNames[(index >> 4) % lastNames.length];

        const resolvedName = `${fName} ${mName} ${lName}`;
        
        setVerifiedName(resolvedName);
        // Only auto-fill recipient if it's empty, letting user override
        if (!recipient) {
          setRecipient(resolvedName);
        }
        setIsVerifying(false);
      }, 700); 

      return () => clearTimeout(timer);
    } else {
      setVerifiedName('');
      setRecipient('');
    }
  }, [accountNumber, bankName, customBankName]);

  const handleBankChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setBankName(val);
    if (val === 'Others') {
      setIsOtherBank(true);
    } else {
      setIsOtherBank(false);
    }
  };

  const handleToPreview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountNumber || accountNumber.length !== 10 || !recipient || !amount || parseFloat(amount) <= 0) {
      return;
    }
    setStep(2); // Redirect to Preview Page
  };

  const handleTriggerBiometrics = () => {
    setShowAuth(true); // Open FaceID modal
  };

  const executeTransfer = () => {
    setShowAuth(false);
    setIsProcessing(true);
    
    // Simulate payment API delay
    const amountVal = parseFloat(amount) * (currency === 'USD' ? exchangeRate : 1);
    const txId = `tx_${Date.now()}`;
    setLastTxId(txId);

    setTimeout(() => {
      const finalBank = isOtherBank ? (customBankName || 'Other Bank') : bankName;
      const newTx: Transaction = {
        id: txId,
        date: new Date().toISOString(),
        merchant: `${recipient} (${finalBank})`,
        amount: amountVal,
        type: TransactionType.DEBIT,
        category: TransactionCategory.TRANSFER,
        status: 'Successful',
        location: 'Mobile App',
        note: `Transfer to ${finalBank} •••• ${accountNumber.slice(-4)}`,
        currencySymbol: '₦',
        referenceNumber: `TRF|${Math.random().toString(36).substring(7).toUpperCase()}|${Date.now()}`
      };

      onTransaction(newTx);
      setIsProcessing(false);
      setShowSuccess(true);
      setStep(3); // Success Screen
    }, 1800);
  };

  const handleFinish = () => {
    setShowSuccess(false);
    setStep(1);
    // Reset form completely
    setAmount('');
    setRecipient('');
    setBankName('Moniepoint Microfinance Bank');
    setAccountNumber('');
    setCustomBankName('');
    setIsOtherBank(false);
    setLastTxId(null);
  };

  if (isOnHold) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6 animate-fade-in max-w-lg mx-auto">
        <div className="w-24 h-24 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-[2rem] flex items-center justify-center mb-8 shadow-xl shadow-red-500/20">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        </div>
        <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-4">Transfers Restricted</h2>
        <p className="text-slate-500 dark:text-slate-400 font-medium text-lg leading-relaxed mb-8">
          Your account is currently on hold due to outstanding charges. You must clear the due balance of <span className="text-red-600 dark:text-red-400 font-bold">{formatAmount(user.dueCharges)}</span> on your Dashboard before initiating new transfers.
        </p>
      </div>
    );
  }

  if (isRestricted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6 animate-fade-in max-w-lg mx-auto">
        <div className="w-24 h-24 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-[2rem] flex items-center justify-center mb-8 shadow-xl shadow-amber-500/20">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        </div>
        <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-4">Account Verification Required</h2>
        <p className="text-slate-500 dark:text-slate-400 font-medium text-lg leading-relaxed mb-8 italic">
          "{user.verificationNote || 'Verification required.'}"
        </p>
        <div className="w-full space-y-4">
          <a href="tel:+2348000000000" className="w-full py-5 bg-amber-600 text-white rounded-[1.5rem] font-black shadow-xl shadow-amber-500/20 flex items-center justify-center gap-3 active:scale-95 transition-transform text-lg">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            Call Support Now
          </a>
          <button 
            onClick={() => window.location.href = '/'}
            className="w-full py-5 bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 rounded-[1.5rem] font-black transition-colors hover:bg-slate-200 dark:hover:bg-slate-800 text-lg"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }


  if (step === 3 && showSuccess) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6 animate-fade-in max-w-md mx-auto">
        <div className="w-24 h-24 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-[2.5rem] flex items-center justify-center mb-8 animate-bounce shadow-xl shadow-green-500/20">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
        <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">Transfer Successful!</h2>
        <p className="text-slate-500 dark:text-slate-400 font-medium text-lg mb-10 leading-relaxed">
          Your transfer of <span className="text-slate-900 dark:text-white font-black">{formatAmount(parseFloat(amount) * (currency === 'USD' ? exchangeRate : 1))}</span> to {recipient} has been processed.
        </p>
        <div className="flex flex-col w-full gap-4">
          <button 
            onClick={() => lastTxId && onViewReceipt(lastTxId)}
            className="w-full py-5 bg-brand-600 text-white rounded-[1.5rem] font-black shadow-xl shadow-brand-500/30 active:scale-95 transition-transform text-lg flex items-center justify-center gap-3 hover:bg-brand-700"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
            View Receipt
          </button>
          <button 
            onClick={handleFinish}
            className="w-full py-5 bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 rounded-[1.5rem] font-black transition-colors hover:bg-slate-200 dark:hover:bg-slate-800 text-lg"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in pb-12">
      <div className="px-1 sm:px-0">
        <h2 className="text-3xl font-black text-slate-900 dark:text-white">Transfers</h2>
        <p className="text-base text-slate-500 dark:text-slate-400 font-medium">Send money instantly with secure live verification.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Form Container */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 sm:p-10">
            {/* Multi-step progress bar */}
            <div className="flex items-center gap-2 sm:gap-4 mb-10 pb-2">
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all ${step >= 1 ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/30' : 'bg-slate-100 dark:bg-slate-900 text-slate-400'}`}>1</div>
                <span className="text-xs font-black text-slate-900 dark:text-white hidden sm:inline">Details</span>
              </div>
              <div className={`h-[2px] flex-1 transition-colors ${step >= 2 ? 'bg-brand-600' : 'bg-slate-100 dark:bg-slate-900'}`}></div>
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all ${step >= 2 ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/30' : 'bg-slate-100 dark:bg-slate-900 text-slate-400'}`}>2</div>
                <span className="text-xs font-black text-slate-900 dark:text-white hidden sm:inline">Preview</span>
              </div>
              <div className={`h-[2px] flex-1 transition-colors ${step >= 3 ? 'bg-brand-600' : 'bg-slate-100 dark:bg-slate-900'}`}></div>
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all ${step >= 3 ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/30' : 'bg-slate-100 dark:bg-slate-900 text-slate-400'}`}>3</div>
                <span className="text-xs font-black text-slate-900 dark:text-white hidden sm:inline">Status</span>
              </div>
            </div>

            {step === 1 && (
              <form onSubmit={handleToPreview} className="space-y-6 sm:space-y-8 animate-fade-in">
                <h3 className="text-xl font-black text-slate-900 dark:text-white">Receiver details</h3>
                
                <div className="space-y-6">
                  {/* Account Number Input */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-xs font-black uppercase tracking-widest text-slate-400">Account Number</label>
                      {isVerifying && (
                        <span className="text-xs text-brand-600 dark:text-brand-400 font-bold flex items-center gap-1.5">
                          <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                          Verifying Account Details...
                        </span>
                      )}
                    </div>
                    <input 
                      type="text" 
                      value={accountNumber}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '');
                        if (val.length <= 10) setAccountNumber(val);
                      }}
                      placeholder="Enter 10-Digit Nigerian Account Number"
                      className="w-full px-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-brand-500/10 font-bold text-lg tracking-wider placeholder:text-slate-400"
                      maxLength={10}
                      required
                    />
                  </div>

                  {/* Attached Banks Dropdown choice - shown once account number has 10 digits */}
                  {accountNumber.length === 10 && (
                    <div className="space-y-5 animate-fade-in">
                      <div>
                        <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2">Recipient Bank</label>
                        <select 
                          value={bankName}
                          onChange={handleBankChange}
                          className="w-full px-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-brand-500/10 font-bold text-base cursor-pointer"
                        >
                          {NIGERIAN_BANKS.map(bank => (
                            <option key={bank} value={bank}>{bank}</option>
                          ))}
                          <option value="Others">Others (Input manually)</option>
                        </select>
                      </div>

                      {/* Custom Bank Name Type Field */}
                      {isOtherBank && (
                        <div className="animate-fade-in">
                          <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2">Enter Bank Name</label>
                          <input 
                            type="text" 
                            required
                            value={customBankName}
                            onChange={(e) => setCustomBankName(e.target.value)}
                            placeholder="Type target bank name"
                            className="w-full px-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-brand-500/10 font-bold text-base"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Verification Status Loader */}
                  {accountNumber.length === 10 && isVerifying && (
                    <div className="bg-brand-50 dark:bg-brand-950/20 border border-brand-100 dark:border-brand-800/30 p-5 rounded-2xl animate-pulse">
                      <div className="text-brand-600 dark:text-brand-400 text-[10px] font-black uppercase tracking-widest mb-1 flex items-center gap-1.5">
                        <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Querying Switch Network Database...
                      </div>
                      <div className="font-bold text-slate-600 dark:text-slate-300 text-xs sm:text-sm">
                        Resolving details from <span className="text-brand-600 dark:text-brand-400 font-black">{bankName === 'Others' ? (customBankName || 'Other Bank') : bankName}</span> for account number <span className="font-mono text-slate-900 dark:text-white font-black">{accountNumber}</span>...
                      </div>
                    </div>
                  )}

                  {/* Manual Account Name Entry - Initialized with verified name but editable */}
                  {accountNumber.length === 10 && !isVerifying && verifiedName && (
                    <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-800/30 p-5 rounded-2xl animate-fade-in">
                      <label className="block text-emerald-800 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest mb-2">Account Name (Edit if incorrect)</label>
                      <div className="flex items-center gap-3">
                        <div className="bg-emerald-100 dark:bg-emerald-900/40 p-2 rounded-xl shrink-0">
                          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-emerald-600 dark:text-emerald-400"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                        </div>
                        <input 
                          type="text"
                          value={recipient}
                          onChange={(e) => setRecipient(e.target.value.toUpperCase())}
                          placeholder="ENTER BENEFICIARY NAME"
                          className="w-full bg-transparent border-none outline-none font-black text-emerald-900 dark:text-emerald-400 text-sm sm:text-lg p-0 focus:ring-0 placeholder:text-emerald-800/30"
                          required
                        />
                      </div>
                    </div>
                  )}

                  {/* Amount input */}
                  {accountNumber.length === 10 && !isVerifying && verifiedName && (
                    <div className="animate-fade-in pt-2">
                      <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2">Amount to Transfer ({currency === 'USD' ? '$' : '₦'})</label>
                      <div className="relative">
                        <span className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-slate-400 text-2xl">{currency === 'USD' ? '$' : '₦'}</span>
                        <input 
                          type="number" 
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          placeholder="0.00"
                          className="w-full pl-12 pr-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:ring-4 focus:ring-brand-500/10 font-black text-3xl transition-all"
                          required
                          min="1"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {accountNumber.length === 10 && !isVerifying && recipient && amount && parseFloat(amount) > 0 && (
                  <button 
                    type="submit" 
                    className="w-full py-5 bg-brand-600 text-white rounded-2xl font-black shadow-xl shadow-brand-500/20 active:scale-95 transition-transform text-lg flex items-center justify-center gap-2"
                  >
                    Continue to Preview
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 5"/></svg>
                  </button>
                )}
              </form>
            )}

            {step === 2 && (
              <div className="space-y-8 animate-fade-in">
                <div className="border-b border-slate-100 dark:border-slate-800 pb-2">
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">Review & Confirm Transfer</h3>
                  <p className="text-sm text-slate-400 mt-1">Please inspect and verify the transfer details below before authorizing with your biometric credential.</p>
                </div>

                <div className="bg-slate-50 dark:bg-slate-900/40 p-6 sm:p-8 rounded-[2rem] border border-dashed border-slate-200 dark:border-slate-700 space-y-6">
                  <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400 text-xs font-black uppercase tracking-widest">Recipient Name</span>
                    <span className="font-black text-slate-900 dark:text-white text-right text-lg">{recipient}</span>
                  </div>
                  
                  <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400 text-xs font-black uppercase tracking-widest">Recipient Bank</span>
                    <span className="font-black text-slate-900 dark:text-white text-right text-lg">
                      {isOtherBank ? customBankName : bankName}
                    </span>
                  </div>

                  <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400 text-xs font-black uppercase tracking-widest">Account Number</span>
                    <span className="font-mono font-black text-slate-900 dark:text-white text-right text-lg">{accountNumber}</span>
                  </div>

                  <div className="flex justify-between items-center py-4 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400 text-xs font-black uppercase tracking-widest">Amount to Send</span>
                    <span className="font-black text-3xl text-brand-600 dark:text-brand-400">
                      {formatAmount(parseFloat(amount) * (currency === 'USD' ? exchangeRate : 1))}
                    </span>
                  </div>

                  <div className="flex justify-between items-center pt-2 text-xs text-emerald-600 dark:text-emerald-400 font-black uppercase tracking-widest">
                    <span>Transaction Fee</span>
                    <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                      Free (Zero Fee)
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button 
                    type="button" 
                    onClick={() => setStep(1)} 
                    disabled={isProcessing}
                    className="order-2 sm:order-1 flex-1 py-4 bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 rounded-2xl font-black transition-colors hover:bg-slate-200 dark:hover:bg-slate-800 text-lg"
                  >
                    Back / Modify
                  </button>
                  <button 
                    type="button" 
                    onClick={handleTriggerBiometrics}
                    disabled={isProcessing}
                    className="order-1 sm:order-2 flex-1 py-4 bg-brand-600 text-white rounded-2xl font-black shadow-xl shadow-brand-500/30 flex items-center justify-center gap-3 active:scale-95 transition-transform text-lg"
                  >
                    {isProcessing ? (
                      <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                        Approve & Send
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar help / quick info */}
        <div className="space-y-6">
          <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 px-1">Frequent Banks</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            {[
              { id: '1', name: 'M-Save (Savings Account)', balance: 852895.00, color: 'bg-brand-500' },
              { id: '2', name: 'Business Current Account', balance: 619730.00, color: 'bg-emerald-500' },
              { id: '3', name: 'Moniepoint Debit Card', balance: 76983.00, color: 'bg-amber-500' }
            ].map(acc => (
              <div key={acc.id} className="p-5 bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center justify-between">
                <div className="flex items-center gap-4 min-w-0">
                  <div className={`w-3 h-3 rounded-full shrink-0 ${acc.color}`}></div>
                  <div className="text-left min-w-0">
                    <div className="text-base font-black text-slate-900 dark:text-white truncate">{acc.name}</div>
                    <div className="text-xs font-bold text-slate-400 mt-0.5 tracking-tight">{formatAmount(acc.balance)} available</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <FaceID 
        isOpen={showAuth} 
        onSuccess={executeTransfer} 
        onCancel={() => setShowAuth(false)} 
        title="Confirm Transfer"
        description="Please authenticate with biometrics to authorize this instant transfer"
      />
    </div>
  );
};

export default Transfers;
