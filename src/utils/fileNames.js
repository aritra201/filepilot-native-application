const UUID_FILE_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(?:\.[a-z0-9]+)?$/i;

function extensionFromMime(mimeType) {
  if (!mimeType) return '';
  const map = {
    'video/mp4': '.mp4',
    'video/quicktime': '.mov',
    'video/x-m4v': '.m4v',
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'audio/mpeg': '.mp3',
    'audio/mp4': '.m4a',
    'application/pdf': '.pdf',
  };
  return map[mimeType] || '';
}

function extensionFromName(name) {
  const match = name?.match(/(\.[a-z0-9]{1,8})$/i);
  return match?.[1] || '';
}

export function normalizePickedFileName(asset) {
  const rawName = asset?.name?.trim() || '';
  const mimeType = asset?.mimeType || asset?.type || '';
  const ext = extensionFromName(rawName) || extensionFromMime(mimeType) || '';

  if (rawName && !UUID_FILE_RE.test(rawName)) {
    return rawName;
  }

  if (mimeType.startsWith('video/')) return `Video${ext || '.mp4'}`;
  if (mimeType.startsWith('image/')) return `Image${ext || '.jpg'}`;
  if (mimeType.startsWith('audio/')) return `Audio${ext || '.mp3'}`;
  if (mimeType === 'application/pdf') return `Document${ext || '.pdf'}`;

  const fromUri = decodeURIComponent(asset?.uri?.split('/').pop() || '');
  if (fromUri && !UUID_FILE_RE.test(fromUri)) return fromUri;

  return rawName || `Upload${ext}`;
}
