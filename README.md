# ShelfMaster

A small library desk: see which books are on the shelf, lend them to members and
take them back. A gap on a shelf shows who has the book.

University project, reworked since: the pages were redesigned and the .NET backend
was added to this repository.

![Demo: a book is lent and leaves a gap, another comes back, then a search](docs/demo.gif)

**Built with** Angular, Tailwind CSS, ASP.NET Core and SQLite.

## Try it

The demo runs in the browser alone, and only needs Node 18+. A reload starts it again.

```bash
cd frontend
npm install
npm run demo
```

Open <http://localhost:4200>. The books are classics; the members are made up.

## With the backend

Needs the .NET 8 SDK. The data is kept in a SQLite file, created on the first start.

```bash
cd backend
dotnet run --project ShelfMaster.Api
```

```bash
cd frontend
npm start
```

![Shelves by genre, with one lent book selected](docs/shelves.jpg)

## How it is organised

```
backend/
  ShelfMaster.Api        controllers, error answers, first books
  ShelfMaster.Services   the rules: who may borrow, return or delete what
  ShelfMaster.Data       books, authors, members and the database
  ShelfMaster.Tests
frontend/src/app/
  core/    calls to the backend, how books are put on shelves
  pages/   shelves, book form, members
  demo/    the backend's answers, for the demo
```

- A lent book cannot be lent again or deleted, and neither can a member who still has books.
- If two people lend the same book at the same moment, the second one is refused.
- An author disappears with their last book.

## Tests

```bash
cd backend && dotnet test
cd frontend && npm test
```

## Known limit

There is no login: anyone who can open the page can use it.
