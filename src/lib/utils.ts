import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const frenchUnits = [
  'zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf',
  'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize'
];

const frenchTens = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'];

function numberToFrench(n: number): string {
  if (n < 0) return `moins ${numberToFrench(Math.abs(n))}`;
  if (n < 17) return frenchUnits[n];
  if (n < 20) return `dix-${frenchUnits[n - 10]}`;
  if (n < 100) {
    const ten = Math.floor(n / 10);
    const unit = n % 10;

    if (ten === 7 || ten === 9) {
      const prefix = frenchTens[ten];
      const remainder = n - (ten === 7 ? 60 : 80);
      return unit === 1
        ? `${prefix} et ${numberToFrench(remainder)}`
        : `${prefix}-${numberToFrench(remainder)}`;
    }

    if (unit === 0) {
      return frenchTens[ten] + (ten === 8 ? 's' : '');
    }

    if (unit === 1 && ten !== 8) {
      return `${frenchTens[ten]} et un`;
    }

    return `${frenchTens[ten]}-${frenchUnits[unit]}`;
  }

  if (n < 1000) {
    const hundreds = Math.floor(n / 100);
    const remainder = n % 100;
    const hundredWord = hundreds === 1 ? 'cent' : `${frenchUnits[hundreds]} cent`;
    const plural = hundreds > 1 && remainder === 0 ? 's' : '';
    return remainder === 0 ? `${hundredWord}${plural}` : `${hundredWord}${plural} ${numberToFrench(remainder)}`;
  }

  if (n < 2000) {
    return `mille${n % 1000 === 0 ? '' : ` ${numberToFrench(n % 1000)}`}`;
  }

  if (n < 1000000) {
    const thousands = Math.floor(n / 1000);
    const remainder = n % 1000;
    return `${numberToFrench(thousands)} mille${remainder === 0 ? '' : ` ${numberToFrench(remainder)}`}`;
  }

  if (n < 2000000) {
    return `un million${n % 1000000 === 0 ? '' : ` ${numberToFrench(n % 1000000)}`}`;
  }

  if (n < 1000000000) {
    const millions = Math.floor(n / 1000000);
    const remainder = n % 1000000;
    return `${numberToFrench(millions)} millions${remainder === 0 ? '' : ` ${numberToFrench(remainder)}`}`;
  }

  return `${n}`;
}

const arabicUnits = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
const arabicTeens = ['عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
const arabicTens = ['', 'عشرة', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
const arabicHundreds = ['', 'مائة', 'مائتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];

function numberToArabic(n: number): string {
  if (n === 0) return 'صفر';
  if (n < 0) return `سالب ${numberToArabic(Math.abs(n))}`;

  const parts: string[] = [];

  const groups = [
    { value: 1000000000, singular: 'مليار', dual: 'ملياران', plural: 'مليارات', singularAcc: 'ملياراً' },
    { value: 1000000, singular: 'مليون', dual: 'مليونان', plural: 'ملايين', singularAcc: 'مليوناً' },
    { value: 1000, singular: 'ألف', dual: 'ألفان', plural: 'آلاف', singularAcc: 'ألفاً' },
  ];

  const buildHundreds = (number: number): string => {
    if (number === 0) return '';
    const hundred = Math.floor(number / 100);
    const remainder = number % 100;
    const subParts: string[] = [];

    if (hundred > 0) {
      subParts.push(arabicHundreds[hundred]);
    }

    if (remainder > 0) {
      if (remainder < 10) {
        subParts.push(arabicUnits[remainder]);
      } else if (remainder < 20) {
        subParts.push(arabicTeens[remainder - 10]);
      } else {
        const ten = Math.floor(remainder / 10);
        const unit = remainder % 10;
        if (unit > 0) {
          subParts.push(arabicUnits[unit]);
        }
        subParts.push(arabicTens[ten]);
      }
    }

    return subParts.join(' و');
  };

  let remaining = n;

  for (const group of groups) {
    const count = Math.floor(remaining / group.value);
    remaining %= group.value;
    if (count === 0) continue;

    if (count === 1) {
      parts.push(group.singular);
    } else if (count === 2) {
      parts.push(group.dual);
    } else if (count <= 10) {
      parts.push(`${numberToArabic(count)} ${group.plural}`);
    } else {
      parts.push(`${numberToArabic(count)} ${group.singularAcc}`);
    }
  }

  if (remaining > 0) {
    parts.push(buildHundreds(remaining));
  }

  return parts.filter(Boolean).join(' و');
}

export function amountToWords(amount: number, language: 'fr' | 'ar'): string {
  const integerPart = Math.floor(Math.abs(amount));
  const fractionPart = Math.round((Math.abs(amount) - integerPart) * 100);

  const getCurrency = (value: number) => {
    if (language === 'fr') {
      return value === 1 ? 'dinar' : 'dinars';
    }

    if (value === 1) return 'ديناراً';
    if (value === 2) return 'ديناران';
    if (value <= 10) return 'دنانير';
    return 'ديناراً';
  };

  const integerWords = language === 'fr' ? numberToFrench(integerPart) : numberToArabic(integerPart);
  const currencyWords = getCurrency(integerPart);

  if (fractionPart === 0) {
    return `${integerWords} ${currencyWords}`;
  }

  const fractionWords = language === 'fr'
    ? `${numberToFrench(fractionPart)} ${fractionPart === 1 ? 'millime' : 'millimes'}`
    : `${numberToArabic(fractionPart)} ${fractionPart === 1 ? 'مليم' : 'مليمات'}`;

  return language === 'fr'
    ? `${integerWords} ${currencyWords} et ${fractionWords}`
    : `${integerWords} ${currencyWords} و${fractionWords}`;
}
