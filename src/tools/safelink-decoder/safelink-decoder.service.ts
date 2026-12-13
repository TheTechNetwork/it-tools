export function decodeSafeLinksURL(safeLinksUrl: string) {
  let url: URL;
  try {
    url = new URL(safeLinksUrl);
  }
  catch {
    throw new Error('Invalid SafeLinks URL provided');
  }

  // The host itself must be a SafeLinks host: a link that only mentions the
  // domain in its path or query could point the "original" anywhere.
  if (url.protocol !== 'https:' || !/(?:^|\.)safelinks\.protection\.outlook\.com$/i.test(url.hostname)) {
    throw new Error('Invalid SafeLinks URL provided');
  }

  return url.searchParams.get('url');
}
