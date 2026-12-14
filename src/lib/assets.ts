const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
const normalizedBasePath = rawBasePath.endsWith('/')
  ? rawBasePath.slice(0, -1)
  : rawBasePath;

/**
 * Prefixes local asset paths with NEXT_PUBLIC_BASE_PATH so static exports
 * hosted on GitHub Pages subpaths (e.g. /repo-name) never 404.
 */
export function withBasePath(path: string): string {
  if (!path) return normalizedBasePath || '/';
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('data:') ||
    path.startsWith('blob:')
  ) {
    return path;
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  if (!normalizedBasePath) {
    return normalizedPath;
  }

  if (
    normalizedPath === normalizedBasePath ||
    normalizedPath.startsWith(`${normalizedBasePath}/`)
  ) {
    return normalizedPath;
  }

  return `${normalizedBasePath}${normalizedPath}`;
}
