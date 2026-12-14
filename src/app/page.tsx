import fs from 'node:fs';
import path from 'node:path';
import { WeddingApp } from '@/components/WeddingApp';

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);

function getEngagementPhotos(): string[] {
  const engagementDir = path.join(
    process.cwd(),
    'public',
    'images',
    'engagement'
  );

  if (!fs.existsSync(engagementDir)) {
    return [];
  }

  try {
    const entries = fs.readdirSync(engagementDir, { withFileTypes: true });
    return entries
      .filter((entry) => {
        if (!entry.isFile()) return false;
        const ext = path.extname(entry.name).toLowerCase();
        return ALLOWED_EXTENSIONS.has(ext);
      })
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
  } catch {
    return [];
  }
}

export default function HomePage() {
  const engagementPhotos = getEngagementPhotos();
  return <WeddingApp engagementPhotos={engagementPhotos} />;
}
