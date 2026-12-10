/**
 * Sanitize plain-text user input by removing ASCII control characters
 * (preserving tabs and newlines), stripping HTML tags to prevent stored XSS,
 * and trimming leading/trailing whitespace.
 */
function sanitizeText(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')
    .trim();
}

module.exports = { sanitizeText };
