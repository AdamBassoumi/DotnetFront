import { Book, Member } from '../core/models';

/** Old books, and members who are made up. */
export const DEMO_MEMBERS: Member[] = [
  { id: 1, fullName: 'Amira Cole', borrowedBooks: 0 },
  { id: 2, fullName: 'Jonas Weber', borrowedBooks: 0 },
  { id: 3, fullName: 'Lucia Moreau', borrowedBooks: 0 },
  { id: 4, fullName: 'Theo Lind', borrowedBooks: 0 },
];

const BOOKS: [title: string, author: string, genre: string, description: string][] = [
  ['Pride and Prejudice', 'Jane Austen', 'Romance', 'Elizabeth Bennet meets Mr Darcy, and both are wrong about each other.'],
  ['Emma', 'Jane Austen', 'Romance', 'A young woman arranges everybody\'s love life except her own.'],
  ['Persuasion', 'Jane Austen', 'Romance', 'Eight years after saying no, Anne Elliot gets a second chance.'],
  ['Jane Eyre', 'Charlotte Brontë', 'Romance', 'A governess, a large house and a door that stays locked.'],
  ['Frankenstein', 'Mary Shelley', 'Science fiction', 'A student builds a living being and then refuses to look after it.'],
  ['The Time Machine', 'H. G. Wells', 'Science fiction', 'A trip to the year 802,701, and the way back.'],
  ['The War of the Worlds', 'H. G. Wells', 'Science fiction', 'Something lands in Surrey, and it is not friendly.'],
  ['Twenty Thousand Leagues', 'Jules Verne', 'Science fiction', 'Captain Nemo shows his guests the bottom of the sea.'],
  ['A Study in Scarlet', 'Arthur Conan Doyle', 'Mystery', 'Watson needs a flatmate and finds Sherlock Holmes.'],
  ['The Hound of the Baskervilles', 'Arthur Conan Doyle', 'Mystery', 'A family curse with very large footprints.'],
  ['The Moonstone', 'Wilkie Collins', 'Mystery', 'A diamond disappears overnight, and everybody tells it differently.'],
  ['Treasure Island', 'Robert Louis Stevenson', 'Adventure', 'A map, a ship and a cook nobody should trust.'],
  ['The Call of the Wild', 'Jack London', 'Adventure', 'A house dog learns to live in the Yukon.'],
  ['Around the World in Eighty Days', 'Jules Verne', 'Adventure', 'Phileas Fogg bets that he can do it.'],
  ['Moby-Dick', 'Herman Melville', 'Adventure', 'One captain, one whale, no sense of proportion.'],
];

/** Which books are away at the start: position in the list, member and days since then. */
const LOANS: Record<number, [memberId: number, days: number]> = { 1: [1, 3], 5: [2, 12], 9: [1, 6], 12: [3, 1] };

export const DEMO_BOOKS: Book[] = BOOKS.map(([title, author, genre, description], index) => {
  const loan = LOANS[index];
  return {
    id: index + 1,
    title,
    author,
    genre,
    description,
    borrower: loan
      ? { id: loan[0], fullName: DEMO_MEMBERS[loan[0] - 1].fullName, since: daysAgo(loan[1]) }
      : null,
  };
});

export function daysAgo(days: number): string {
  return new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);
}
