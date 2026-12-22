export function sanitizeReferralData(data) {
  if (!data || typeof data !== 'object') return {};

  const sanitized = {};
  Object.keys(data).forEach((key) => {
    const value = data[key];
    if (
      value === null ||
      value === undefined ||
      (typeof value === 'string' && value.trim() === '')
    ) {
      return;
    }
    sanitized[key] = value;
  });

  return sanitized;
}
