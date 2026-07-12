export function timeAgo(dateString: string | null | undefined): string {
  if (!dateString) {
    return 'nunca';
  }
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  let interval = seconds / 31536000;
  if (interval > 1) {
    return Math.floor(interval) + ' año' + (Math.floor(interval) === 1 ? '' : 's');
  }
  interval = seconds / 2592000;
  if (interval > 1) {
    return Math.floor(interval) + ' mes' + (Math.floor(interval) === 1 ? 'es' : 'es');
  }
  interval = seconds / 86400;
  if (interval > 1) {
    return Math.floor(interval) + ' día' + (Math.floor(interval) === 1 ? '' : 's');
  }
  interval = seconds / 3600;
  if (interval > 1) {
    return Math.floor(interval) + ' hora' + (Math.floor(interval) === 1 ? '' : 's');
  }
  interval = seconds / 60;
  if (interval > 1) {
    return Math.floor(interval) + ' minuto' + (Math.floor(interval) === 1 ? '' : 's');
  }
  return Math.floor(seconds) + ' segundo' + (Math.floor(seconds) === 1 ? '' : 's');
}

/**
 * Generate a short human-readable mission reference ID from a UUID-style mission ID.
 * Reduces verbal errors when communicating mission refs over WhatsApp/phone.
 * Example: "m1712345678901" → "WMM-8901"
 */
export function missionRefId(id: string): string {
  if (!id) return 'WMM-????';
  const short = id.replace(/[^a-fA-F0-9]/g, '').slice(-4).toUpperCase();
  return `WMM-${short}`;
}
