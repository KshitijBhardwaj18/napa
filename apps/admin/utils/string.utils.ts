export const getInitials = (name: string, limit: number = 2) => {
  limit = Math.min(limit, 2);
  return name
    ?.split(' ')
    ?.map((word) => word.charAt(0).toUpperCase())
    ?.join('')
    ?.slice(0, limit)
    ?.toUpperCase();
};
export const clampPercent = (value: number) => (Number.isFinite(value) ? Math.round(value) : 0);

export const formatAmount = (amount?: number, currency: string = 'USD', showAmount: boolean = true) => {
  if (amount === undefined || amount === null) return 'N/A';

  if (!showAmount) {
    const currencySymbol = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })
      .formatToParts(0)
      .find((p) => p.type === 'currency')?.value;

    return `${currencySymbol ?? ''}●●●●●`;
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const hideEmail = (email: string): string => {
  if (!email) return '';

  const [local, domain] = email.split('@');

  if (!local || !domain) return '';

  return local.length <= 4 ? `${local[0]}***@${domain}` : `${local[0]}***${local.slice(-3)}@${domain}`;
};

export const hidePhone = (phone: string): string => {
  if (!phone) return '';

  const digits = phone.replace(/\D/g, '');

  const last4 = digits.slice(-4);

  return `***-***-${last4}`;
};

export const enumToText = (enumValue?: string | null, allCaps: boolean = true): string => {
  if (!enumValue) return '';
  const values = enumValue.split('_');
  return !allCaps
    ? values
        .map((value) =>
          value
            .split(' ')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' '),
        )
        .join(' ')
    : values.map((value) => value.toUpperCase()).join(' ');
};

export const deepTrim = (obj: unknown): unknown => {
  if (typeof obj === 'string') {
    return obj.trim();
  } else if (Array.isArray(obj)) {
    return obj.map(deepTrim);
  } else if (typeof obj === 'object' && obj !== null) {
    return Object.fromEntries(Object.entries(obj).map(([key, value]) => [key, deepTrim(value)]));
  }
  return obj;
};

export const linkify = (input: string) => {
  const combinedRegex =
    /(\bhttps?:\/\/[^\s<\]]+|\bwww\.[^\s<\]]+|\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|\b[a-zA-Z0-9-]+\.(com|net|org|co\.in|in|io|dev|ai|app|me|xyz|info|edu|gov|us|uk)\b)/gi;

  return input.replace(combinedRegex, (match) => {
    if (/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(match)) {
      return `<a href="mailto:${match}" class="text-blue-500 underline">${match}</a>`;
    }

    if (/^https?:\/\//.test(match)) {
      return `<a href="${match}" class="text-blue-500 underline" target="_blank" rel="noopener noreferrer">${match}</a>`;
    }

    if (/^www\./.test(match)) {
      return `<a href="http://${match}" class="text-blue-500 underline" target="_blank" rel="noopener noreferrer">${match}</a>`;
    }

    return `<a href="http://${match}" class="text-blue-500 underline" target="_blank" rel="noopener noreferrer">${match}</a>`;
  });
};
