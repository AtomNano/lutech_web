/**
 * Cleanly format Indonesian WhatsApp phone numbers.
 * Normalizes any format to standard international WhatsApp digits without symbols.
 * Examples:
 * - "+62 831-8122-8353" -> "6283181228353"
 * - "0831-8122-8353"     -> "6283181228353"
 * - "083181228353"      -> "6283181228353"
 * - "6283181228353"      -> "6283181228353"
 * - "83181228353"        -> "6283181228353"
 */
export function formatWhatsAppNumber(phone?: string | null): string {
  if (!phone) return '';
  // 1. Remove all non-digit characters (+, -, spaces, dots, etc.)
  let digits = String(phone).replace(/\D/g, '');
  
  // 2. If it starts with 0 (e.g. 0812...), replace leading 0 with 62
  if (digits.startsWith('0')) {
    digits = '62' + digits.slice(1);
  }
  // 3. If it doesn't start with 62 (e.g. 812...), prepend 62
  else if (!digits.startsWith('62')) {
    digits = '62' + digits;
  }
  
  return digits;
}

/**
 * Generate a valid wa.me URL for one-click chat / dispatch.
 */
export function getWhatsAppUrl(phone: string, text?: string): string {
  const cleanNumber = formatWhatsAppNumber(phone);
  if (!cleanNumber) return '#';
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${cleanNumber}${query}`;
}
