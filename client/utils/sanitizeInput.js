export function sanitizeInput(input) {
  if (typeof input !== 'string') return input;

  // Preserve valid http(s) URLs so ImageKit URLs and portfolio links are never corrupted
  if (/^https?:\/\//i.test(input.trim())) {
    return input.trim().replace(/[<>"]/g, '');
  }

  const disallowedChars = /["':;?]/g;
  let sanitized = input.replace(disallowedChars, '');

  sanitized = sanitized
    .replace(/&/g, '')
    .replace(/</g, '')
    .replace(/>/g, '')
    .replace(/\//g, '');

  sanitized = sanitized.replace(/script/gi, '');

  return sanitized;
}
