import { changeCollection, getCollection } from '@/lib/collections';

export function GET() {
  return getCollection('watchlist');
}

export function POST(request) {
  return changeCollection(request, 'watchlist', true);
}

export function DELETE(request) {
  return changeCollection(request, 'watchlist', false);
}
