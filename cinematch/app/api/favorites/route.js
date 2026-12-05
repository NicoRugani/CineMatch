import { changeCollection, getCollection } from '@/lib/collections';

export function GET() {
  return getCollection('favorites');
}

export function POST(request) {
  return changeCollection(request, 'favorites', true);
}

export function DELETE(request) {
  return changeCollection(request, 'favorites', false);
}
