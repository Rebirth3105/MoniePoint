
import React, { useState } from 'react';
import { Transaction, TransactionType, TransactionCategory, User } from '../types';

interface ToolsProps {
  user: User;
  onTransaction: (tx: Transaction) => void;
  onNotify: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

const Tools: React.FC<ToolsProps> = ({ user, onTransaction, onNotify }) => {
  // Bill Pay State
  const [biller, setBiller] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [isPayingBill, setIsPayingBill] = useState(false);

  // Loan Calculator State
  const [loanAmount, setLoanAmount] = useState(25000);
  const [loanTerm, setLoanTerm] = useState(60); // months
  const [interestRate, setInterestRate] = useState(5.5);

  // Currency Converter State
  const [baseAmount, setBaseAmount] = useState('10000');
  const [targetCurrency, setTargetCurrency] = useState('EUR');

  // Savings Goals State
  const [goals, setGoals] = useState([
    { id: 1, name: 'Emergency Fund', target: 20000, current: 12450, color: 'bg-emerald-500' },
    { id: 2, name: 'New Vehicle', target: 35000, current: 8500, color: 'bg-blue-500' },
    { id: 3, name: 'Vacation', target: 5000, current: 1200, color: 'bg-purple-500' },
  ]);

  // Bill Pay Handler
  const handlePayBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!biller || !billAmount) return;
    
    setIsPayingBill(true);
    setTimeout(() => {
      onTransaction({
        id: `tx_${Date.now()}`,
        date: new Date().toISOString(),
        merchant: biller,
        amount: parseFloat(billAmount),
        type: TransactionType.DEBIT,
        category: TransactionCategory.UTILITIES,
        status: 'Completed',
        location: 'Bill Pay Service',
        note: `Online payment to ${biller}`,
      });
      setIsPayingBill(false);
      setBiller('');
      setBillAmount('');
    }, 1500);
  };

  // Loan Calculation
  const calculateMonthlyPayment = () => {
    const r = interestRate / 100 / 12;
    const n = loanTerm;
    const p = loanAmount;
    if (r === 0) return p / n;
    const payment = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    return payment;
  };

  // Currency Calculation
  const rates: Record<string, number> = { 'EUR': 0.00062, 'GBP': 0.00052, 'JPY': 0.098, 'CAD': 0.00091 };
  const convertedAmount = (parseFloat(baseAmount || '0') * rates[targetCurrency]).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <div className="px-1">
        <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Financial Tools</h2>
        <p className="text-slate-500 dark:text-slate-400 font-medium">Utilities to manage, plan, and grow your wealth.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* 1. Quick Bill Pay */}
        <div className="bg-white dark:bg-slate-800 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700 p-8 flex flex-col">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-2xl flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">Quick Bill Pay</h3>
              <p className="text-xs text-slate-500 font-bold">Pay your utilities instantly</p>
            </div>
          </div>

          <form onSubmit={handlePayBill} className="space-y-4 flex-1">
            <div>
               <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Service Provider</label>
               <select 
                 value={biller} 
                 onChange={(e) => setBiller(e.target.value)}
                 className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-bold outline-none focus:ring-4 focus:ring-brand-500/10 transition-all appearance-none"
               >
                 <option value="">Select Biller...</option>
                 <option value="Comcast Xfinity">Comcast Xfinity</option>
                 <option value="Verizon Wireless">Verizon Wireless</option>
                 <option value="City Water Dept">City Water Dept</option>
                 <option value="State Electric Co">State Electric Co</option>
                 <option value="Geico Insurance">Geico Insurance</option>
               </select>
            </div>
            <div>
               <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Amount Due</label>
               <input 
                 type="number" 
                 value={billAmount} 
                 onChange={(e) => setBillAmount(e.target.value)}
                 placeholder="0.00" 
                 className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-black text-lg outline-none focus:ring-4 focus:ring-brand-500/10 transition-all"
               />
            </div>
            <div className="pt-2 mt-auto">
               <button 
                 type="submit" 
                 disabled={isPayingBill || !biller || !billAmount}
                 className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-black shadow-lg disabled:opacity-50 hover:opacity-90 transition-opacity active:scale-[0.98]"
               >
                 {isPayingBill ? 'Processing...' : 'Pay Bill Now'}
               </button>
            </div>
          </form>
        </div>

        {/* 2. Loan Estimator */}
        <div className="bg-white dark:bg-slate-800 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700 p-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="M18.7 8l-5.1 5.2-2.8-2.7L7 14.3"/></svg>
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">Loan Estimator</h3>
              <p className="text-xs text-slate-500 font-bold">Calculate monthly payments</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-6 text-center">
               <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Estimated Monthly Payment</p>
               <h4 className="text-3xl font-black text-brand-600 dark:text-brand-400">₦{calculateMonthlyPayment().toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h4>
            </div>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-bold mb-2">
                  <span className="text-slate-500">Loan Amount</span>
                  <span className="text-slate-900 dark:text-white">₦{loanAmount.toLocaleString()}</span>
                </div>
                <input 
                  type="range" 
                  min="5000" 
                  max="500000" 
                  step="1000" 
                  value={loanAmount} 
                  onChange={(e) => setLoanAmount(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-2">
                  <span className="text-slate-500">Term (Months)</span>
                  <span className="text-slate-900 dark:text-white">{loanTerm} Mo</span>
                </div>
                <input 
                  type="range" 
                  min="12" 
                  max="360" 
                  step="12" 
                  value={loanTerm} 
                  onChange={(e) => setLoanTerm(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-2">
                  <span className="text-slate-500">Interest Rate (%)</span>
                  <span className="text-slate-900 dark:text-white">{interestRate}%</span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="15" 
                  step="0.1" 
                  value={interestRate} 
                  onChange={(e) => setInterestRate(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-600"
                />
              </div>
            </div>
            
            <button className="w-full py-3 bg-brand-50 dark:bg-brand-900/10 text-brand-600 dark:text-brand-400 font-black text-xs uppercase tracking-widest rounded-xl hover:bg-brand-100 dark:hover:bg-brand-900/20 transition-colors">
              Check Pre-Approval
            </button>
          </div>
        </div>

        {/* 3. Savings Goals */}
        <div className="bg-white dark:bg-slate-800 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700 p-8">
           <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-slate-900 dark:text-white">Savings Goals</h3>
              <button className="text-brand-600 dark:text-brand-400 text-xs font-black uppercase tracking-widest hover:underline">+ New Goal</button>
           </div>
           
           <div className="space-y-6">
              {goals.map(goal => (
                <div key={goal.id} className="group">
                   <div className="flex justify-between items-end mb-2">
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white">{goal.name}</h4>
                        <p className="text-xs text-slate-500 font-medium">₦{goal.current.toLocaleString()} of ₦{goal.target.toLocaleString()}</p>
                      </div>
                      <span className="text-xs font-black text-slate-900 dark:text-white">{Math.round((goal.current / goal.target) * 100)}%</span>
                   </div>
                   <div className="h-3 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${goal.color} rounded-full transition-all duration-1000 ease-out relative`} 
                        style={{ width: `${(goal.current / goal.target) * 100}%` }}
                      >
                         <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                      </div>
                   </div>
                   <div className="flex justify-end mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => {
                          const updatedGoals = goals.map(g => g.id === goal.id ? { ...g, current: Math.min(g.target, g.current + 50000) } : g);
                          setGoals(updatedGoals);
                          onNotify(`Transferred ₦50,000 to ${goal.name}`, 'success');
                        }}
                        className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-brand-600"
                      >
                        Quick Add ₦50,000
                      </button>
                   </div>
                </div>
              ))}
           </div>
        </div>

        {/* 4. Currency Converter */}
        <div className="bg-white dark:bg-slate-800 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700 p-8">
           <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/></svg>
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">Exchange Rate</h3>
              <p className="text-xs text-slate-500 font-bold">Real-time currency calculator</p>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-6 mb-6">
             <div className="flex items-center justify-between mb-4">
                <input 
                  type="number" 
                  value={baseAmount}
                  onChange={(e) => setBaseAmount(e.target.value)}
                  className="bg-transparent text-2xl font-black text-slate-900 dark:text-white w-32 outline-none"
                />
                <span className="text-sm font-black text-slate-400">NGN</span>
             </div>
             <div className="w-full h-[1px] bg-slate-200 dark:bg-slate-700 mb-4 relative">
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-slate-800 p-2 rounded-full border border-slate-200 dark:border-slate-700">
                   <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>
                </div>
             </div>
             <div className="flex items-center justify-between">
                <span className="text-2xl font-black text-brand-600 dark:text-brand-400">{convertedAmount}</span>
                <select 
                  value={targetCurrency}
                  onChange={(e) => setTargetCurrency(e.target.value)}
                  className="bg-transparent text-sm font-black text-slate-900 dark:text-white outline-none cursor-pointer"
                >
                  {Object.keys(rates).map(r => <option key={r} value={r}>{r}</option>)}
                </select>
             </div>
          </div>
          <p className="text-[10px] text-center text-slate-400 font-medium">
             Market rates are delayed by 15 minutes. 
             <br/>
             <span className="text-brand-600 dark:text-brand-400 cursor-pointer hover:underline">View full market data</span>
          </p>
        </div>

        {/* 5. Value Added Services */}
        <div className="bg-white dark:bg-slate-800 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700 p-8 lg:col-span-2">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-2xl flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m3 21 1.9-1.9a1 1 0 0 0 0-1.4l-1.4-1.4a1 1 0 0 0-1.4 0L1.1 17.3"/><path d="M16.9 3.4c.1-.1.2-.1.3 0l4.9 4.9c.1.1.1.2 0 .3l-4.9 4.9c-.1.1-.2.1-.3 0l-4.9-4.9c-.1-.1-.1-.2 0-.3l4.9-4.9Z"/><path d="M5 8.5 3.9 9.6a1 1 0 0 0 0 1.4l1.4 1.4a1 1 0 0 0 1.4 0L7.8 11.3"/><path d="m21 21-1.9-1.9a1 1 0 0 1 0-1.4l1.4-1.4a1 1 0 0 1 1.4 0l1 1"/><path d="m11 11-1.4-1.4a1 1 0 0 0-1.4 0l-1.4 1.4a1 1 0 0 0 0 1.4l1.4 1.4a1 1 0 0 0 1.4 0L11 11Z"/></svg>
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">Bank Services</h3>
              <p className="text-xs text-slate-500 font-bold">Bill payments and lifestyle integrations</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
             {[
               { name: 'Airtime', icon: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>, color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' },
               { name: 'Data', icon: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20"/><path d="m17 5-5-3-5 3"/><path d="m17 19-5 3-5-3"/><path d="M2 12h20"/><path d="m5 7-3 5 3 5"/><path d="m19 7 3 5-3 5"/></svg>, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20' },
               { name: 'Cable TV', icon: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="13" rx="2" ry="2"/><polyline points="17 2 12 7 7 2"/></svg>, color: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20' },
               { name: 'Electricity', icon: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg>, color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20' },
               { name: 'Internet', icon: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.58 16.11a7 7 0 0 1 6.84 0"/><circle cx="12" cy="20" r="1"/></svg>, color: 'text-rose-600 bg-rose-50 dark:bg-rose-900/20' },
               { name: 'Toll', icon: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/><path d="M12 18v-2"/></svg>, color: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-900/20' },
               { name: 'Betting', icon: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="18" rx="2"/><path d="M6 12h12"/><path d="M12 6v12"/></svg>, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20' },
               { name: 'Gift Card', icon: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="8" width="18" height="12" rx="2"/><path d="M12 8V4"/><path d="m16 4-4 4-4-4"/></svg>, color: 'text-pink-600 bg-pink-50 dark:bg-pink-900/20' },
             ].map((service, idx) => (
               <button key={idx} onClick={() => onNotify(`${service.name} service is currently being integrated.`)} className="flex flex-col items-center justify-center p-6 rounded-3xl border border-slate-100 dark:border-slate-700 hover:border-brand-500 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-all group">
                 <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${service.color} group-hover:scale-110 transition-transform`}>
                   {service.icon}
                 </div>
                 <span className="text-sm font-black text-slate-900 dark:text-white">{service.name}</span>
               </button>
             ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Tools;
