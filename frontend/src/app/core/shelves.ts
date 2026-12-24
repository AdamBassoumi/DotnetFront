import { Book } from './models';

export type GroupBy = 'genre' | 'author';

export interface Shelf {
  name: string;
  books: Book[];
}

/** Keeps the books that match every word, and puts them on one shelf per genre or author. */
export function arrange(books: Book[], groupBy: GroupBy, search = ''): Shelf[] {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const shelves = new Map<string, Book[]>();
  for (const book of books) {
    const text = `${book.title} ${book.author} ${book.genre} ${book.borrower?.fullName ?? ''}`.toLowerCase();
    if (words.every((word) => text.includes(word))) {
      shelves.set(book[groupBy], [...(shelves.get(book[groupBy]) ?? []), book]);
    }
  }
  return [...shelves]
    .map(([name, content]) => ({ name, books: content.sort((a, b) => a.title.localeCompare(b.title)) }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** A book always looks the same: colour, height and thickness come from its title. */
export function spine(book: Book): { cover: number; height: number; width: number } {
  let hash = 7;
  for (const letter of book.title) {
    hash = (hash * 31 + letter.charCodeAt(0)) % 100_003;
  }
  return {
    cover: hash % 7,
    height: Math.max(170 + (hash % 5) * 10, Math.min(250, 40 + book.title.length * 9)),
    width: 46 + (hash % 4) * 6,
  };
}
