export function getPublicAssetUrl(path?: string | null) {
  const assetPath = path?.trim();
  if (!assetPath) return null;
  if (/^(?:blob|data):/i.test(assetPath)) return assetPath;

  const apiUrl = process.env.NEXT_PUBLIC_API_URL
    ?.replace(/\/api\/?$/i, '')
    .replace(/\/+$/, '');
  const storageUrl = (
    process.env.NEXT_PUBLIC_STORAGE_URL?.trim() ||
    `${apiUrl ?? 'http://localhost:8000'}/storage`
  ).replace(/\/+$/, '');

  if (/^https?:\/\//i.test(assetPath)) {
    try {
      const imageUrl = new URL(assetPath);
      const storageOrigin = new URL(storageUrl);
      if (['localhost', '127.0.0.1'].includes(imageUrl.hostname)) {
        imageUrl.protocol = storageOrigin.protocol;
        imageUrl.hostname = storageOrigin.hostname;
        imageUrl.port = storageOrigin.port;
      }
      return imageUrl.toString();
    } catch {
      return assetPath;
    }
  }

  return `${storageUrl}/${assetPath.replace(/^\/+/, '').replace(/^storage\/+/i, '')}`;
}

export function normalizePublicAssetUrlsInHtml(html: string) {
  return html.replace(
    /(<img\b[^>]*?\bsrc\s*=\s*)(["'])(.*?)\2/gi,
    (match: string, prefix: string, quote: string, imagePath: string) => {
      const imageUrl = getPublicAssetUrl(imagePath);
      return imageUrl ? `${prefix}${quote}${imageUrl}${quote}` : match;
    }
  );
}
