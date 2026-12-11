export type CurrencyCode = 'CUP' | 'USD' | 'EUR' | 'MXN';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  name: string;
  position: 'prefix' | 'suffix';
}

export const CURRENCY_OPTIONS: Record<CurrencyCode, CurrencyConfig> = {
  CUP: {
    code: 'CUP',
    symbol: '₱',
    name: 'Peso Cubano (CUP)',
    position: 'suffix',
  },
  USD: {
    code: 'USD',
    symbol: '$',
    name: 'Dólar Estadounidense (USD)',
    position: 'prefix',
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    name: 'Euro (EUR)',
    position: 'suffix',
  },
  MXN: {
    code: 'MXN',
    symbol: '$',
    name: 'Peso Mexicano (MXN)',
    position: 'prefix',
  },
};

export const formatMoney = (amount: number, currencyCode: CurrencyCode = 'CUP'): string => {
  const config = CURRENCY_OPTIONS[currencyCode] || CURRENCY_OPTIONS.CUP;
  const formattedNumber = new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);

  if (config.code === 'CUP') {
    return `${formattedNumber} CUP`;
  }
  if (config.code === 'USD') {
    return `$${formattedNumber} USD`;
  }
  if (config.code === 'EUR') {
    return `${formattedNumber} €`;
  }
  return `$${formattedNumber} ${config.code}`;
};
