import { getCollection } from '@/lib/collections';

/** Load every saved movie and its three membership dates for the current profile. */
export function GET() {
  return getCollection();
}
