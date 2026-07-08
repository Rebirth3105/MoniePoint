import React, { createContext, useContext, useState, useEffect } from 'react';

export type CurrencyType = 'NGN' | 'USD';

interface CurrencyContextType {
  currency: CurrencyType;
  setCurrency: (c: CurrencyType) => void;
  exchangeRate: number;
  formatAmount: (amountInNgn: number, options?: Intl.NumberFormatOptions) => string;
  convertAmount: (amountInNgn: number) => number;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<CurrencyType>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('user_currency') as CurrencyType) || 'NGN';
    }
    return 'NGN';
  });
  const [exchangeRate, setExchangeRate] = useState<number>(1500); // Realistic fallback

  useEffect(() => {
    const fetchRate = async () => {
      try {
        const res = await fetch('https://open.er-api.com/v6/latest/USD');
        if (res.ok) {
          const data = await res.json();
          if (data && data.rates && data.rates.NGN) {
            setExchangeRate(data.rates.NGN);
            console.log("Real-time NGN exchange rate loaded:", data.rates.NGN);
          }
        }
      } catch (err) {
        console.error("Error fetching exchange rate:", err);
      }
    };
    fetchRate();
  }, []);

  const setCurrency = (c: CurrencyType) => {
    setCurrencyState(c);
    if (typeof window !== 'undefined') {
      localStorage.setItem('user_currency', c);
    }
  };

  const convertAmount = (amountInNgn: number): number => {
    if (currency === 'NGN') return amountInNgn;
    return amountInNgn / exchangeRate;
  };

  const formatAmount = (amountInNgn: number, options?: Intl.NumberFormatOptions): string => {
    const converted = convertAmount(amountInNgn);
    const symbol = currency === 'NGN' ? '₦' : '$';
    
    const formatted = converted.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
      ...options
    });
    return `${symbol}${formatted}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, exchangeRate, formatAmount, convertAmount }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};
