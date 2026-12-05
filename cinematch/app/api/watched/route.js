import { changeCollection, getCollection } from '@/lib/collections';

export function GET() {
  return getCollection('watched');
}

export function POST(request) {
  return changeCollection(request, 'watched', true);
}

export function DELETE(request) {
  return changeCollection(request, 'watched', false);
}
