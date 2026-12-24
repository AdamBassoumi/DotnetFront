export interface Book {
  id: number;
  title: string;
  author: string;
  genre: string;
  description: string;
  /** Null when the book is on the shelf. */
  borrower: { id: number; fullName: string; since: string } | null;
}

export type BookForm = Pick<Book, 'title' | 'author' | 'genre' | 'description'>;

export interface Member {
  id: number;
  fullName: string;
  borrowedBooks: number;
}
