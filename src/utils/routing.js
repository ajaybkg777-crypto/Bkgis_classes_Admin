// Accept only local app paths when restoring a protected page after sign-in.
export function loginDestination(from) {
  if (typeof from !== 'string' || !from.startsWith('/') || from.startsWith('//') || /[\\\x00-\x20]/.test(from)) return '/';
  try {
    const url = new URL(from, 'https://admin.example.test');
    if (url.origin !== 'https://admin.example.test' || /^\/login\/?$/i.test(url.pathname)) return '/';
    return url.pathname + url.search + url.hash;
  } catch { return '/'; }
}
