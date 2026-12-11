export function publicAssetUrl(path) {
  if (typeof path === 'string' && path.startsWith('/images/')) {
    return `${import.meta.env.BASE_URL}${path.slice(1)}`;
  }

  return path;
}
