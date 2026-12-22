/**
 * Shared RFC 4180 CSV helper with spreadsheet formula-injection neutralization.
 * Prefixes values starting with =, +, -, @, tab, or carriage return with a single quote.
 */
import { getDate } from './getDate.mjs';

const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

export function escapeCsvCell(value) {
  if (value === null || value === undefined) return '""';
  const raw = String(value);
  const safe = FORMULA_PREFIX_RE.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildCsvContent(headers, rows) {
  const headerLine = headers.map(escapeCsvCell).join(',');
  const dataLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  return [headerLine, ...dataLines].join('\n');
}

export function downloadCsvFile(filename, headers, rows) {
  const csv = buildCsvContent(headers, rows);
  const safeName = filename.includes('.') ? filename : `${filename}_${getDate()}.csv`;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', safeName);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // Delay revoke so iOS Safari / WKWebView finishes reading the blob
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
