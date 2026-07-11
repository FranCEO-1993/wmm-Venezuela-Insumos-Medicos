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
