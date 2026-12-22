export function sanitizeReferralData(data) {
  if (!data || typeof data !== 'object') return {};
  const result = { ...data };
  Object.keys(result).forEach((key) => {
    const value = result[key];
    if (
      value === null ||
      value === undefined ||
      (typeof value === 'string' && value.trim() === '')
    ) {
      delete result[key];
    }
  });
  return result;
}
