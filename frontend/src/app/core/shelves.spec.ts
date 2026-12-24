import { Book } from './models';
import { arrange, spine } from './shelves';

function book(title: string, author: string, genre: string, fullName?: string): Book {
  const borrower = fullName ? { id: 1, fullName, since: '2026-01-01' } : null;
  return { id: 1, title, author, genre, description: '', borrower };
}

describe('arrange', () => {
  const books = [
    book('Persuasion', 'Jane Austen', 'Romance'),
    book('Emma', 'Jane Austen', 'Romance', 'Theo Lind'),
    book('Moby-Dick', 'Herman Melville', 'Adventure'),
  ];
  const summary = (...rest: [('genre' | 'author')?, string?]) =>
    arrange(books, rest[0] ?? 'genre', rest[1]).map((shelf) => [shelf.name, ...shelf.books.map((b) => b.title)]);

  it('makes one shelf per genre or author, in order', () => {
    expect(summary()).toEqual([['Adventure', 'Moby-Dick'], ['Romance', 'Emma', 'Persuasion']]);
    expect(summary('author')).toEqual([['Herman Melville', 'Moby-Dick'], ['Jane Austen', 'Emma', 'Persuasion']]);
  });

  it('finds every word, in any order, also in the name of the borrower', () => {
    expect(summary('genre', 'austen emma')).toEqual([['Romance', 'Emma']]);
    expect(summary('genre', 'theo')).toEqual([['Romance', 'Emma']]);
    expect(summary('genre', 'austen moby')).toEqual([]);
  });

  it('gives a book the same look every time, lent or not', () => {
    expect(spine(books[1])).toEqual(spine({ ...books[1], borrower: null }));
  });
});
