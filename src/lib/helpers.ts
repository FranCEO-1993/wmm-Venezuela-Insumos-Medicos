export function timeAgo(dateString: string | null | undefined): string {
  if (!dateString) {
    return 'never';
  }
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  let interval = seconds / 31536000;
  if (interval > 1) {
    return Math.floor(interval) + " years ago";
  }
  interval = seconds / 2592000;
  if (interval > 1) {
    return Math.floor(interval) + " months ago";
  }
  interval = seconds / 86400;
  if (interval > 1) {
    return Math.floor(interval) + " days ago";
  }
  interval = seconds / 3600;
  if (interval > 1) {
    return Math.floor(interval) + " hours ago";
  }
  interval = seconds / 60;
  if (interval > 1) {
    return Math.floor(interval) + " minutes ago";
  }
  return Math.floor(seconds) + " seconds ago";
}

/**
 * Generates a short, human-readable mission reference ID (e.g., "WMM-A1B2")
 * from a UUID or sequential mission id.
 */
export function missionRefId(id: string): string {
  if (!id) return 'WMM-????';
  // Take last 4 hex chars of the id and uppercase
  const short = id.replace(/[^a-fA-F0-9]/g, '').slice(-4).toUpperCase();
  return `WMM-${short}`;
}
