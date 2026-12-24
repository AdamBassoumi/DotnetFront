using Microsoft.EntityFrameworkCore;
using ShelfMaster.Data;

namespace ShelfMaster.Services;

public class BookService(LibraryContext library, TimeProvider clock)
{
    public async Task<List<BookView>> ListAsync()
    {
        var books = await library.Books
            .AsNoTracking()
            .Include(book => book.Author)
            .Include(book => book.Borrower)
            .OrderBy(book => book.Title)
            .ToListAsync();
        return books.Select(View).ToList();
    }

    public async Task<BookView> AddAsync(BookForm form)
    {
        var book = new Book
        {
            Title = form.Title.Trim(),
            Genre = form.Genre.Trim(),
            Description = form.Description.Trim(),
            Author = await FindOrCreateAuthorAsync(form.Author),
        };
        library.Books.Add(book);
        await library.SaveChangesAsync();
        return View(book);
    }

    public async Task UpdateAsync(int id, BookForm form)
    {
        var book = await FindAsync(id);
        var previousAuthor = book.Author;
        book.Title = form.Title.Trim();
        book.Genre = form.Genre.Trim();
        book.Description = form.Description.Trim();
        book.Author = await FindOrCreateAuthorAsync(form.Author);
        await library.SaveChangesAsync();
        await RemoveIfWithoutBooksAsync(previousAuthor);
    }

    public async Task DeleteAsync(int id)
    {
        var book = await FindAsync(id);
        if (book.Borrower is not null)
        {
            throw new LibraryException($"{book.Borrower.FullName} still has this book. Take it back first.");
        }
        var author = book.Author;
        library.Books.Remove(book);
        await library.SaveChangesAsync();
        await RemoveIfWithoutBooksAsync(author);
    }

    public async Task LendAsync(int id, int memberId)
    {
        var book = await FindAsync(id);
        if (book.Borrower is not null)
        {
            throw new LibraryException($"{book.Borrower.FullName} already has this book.");
        }
        book.Borrower = await library.Members.FindAsync(memberId) ?? throw LibraryException.Missing("member");
        book.BorrowedOn = DateOnly.FromDateTime(clock.GetLocalNow().DateTime);
        try
        {
            await library.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            throw new LibraryException("Somebody else has just lent this book.");
        }
    }

    public async Task TakeBackAsync(int id)
    {
        var book = await FindAsync(id);
        if (book.Borrower is null)
        {
            throw new LibraryException("This book is already on the shelf.");
        }
        book.Borrower = null;
        book.BorrowedOn = null;
        await library.SaveChangesAsync();
    }

    private async Task<Book> FindAsync(int id) =>
        await library.Books
            .Include(book => book.Author)
            .Include(book => book.Borrower)
            .SingleOrDefaultAsync(book => book.Id == id)
        ?? throw LibraryException.Missing("book");

    /// <summary>"jane austen" and "Jane Austen" are the same person.</summary>
    private async Task<Author> FindOrCreateAuthorAsync(string name)
    {
        var trimmed = name.Trim();
        return await library.Authors.FirstOrDefaultAsync(author => author.Name.ToLower() == trimmed.ToLower())
            ?? new Author { Name = trimmed };
    }

    private async Task RemoveIfWithoutBooksAsync(Author author)
    {
        if (!await library.Books.AnyAsync(book => book.AuthorId == author.Id))
        {
            library.Authors.Remove(author);
            await library.SaveChangesAsync();
        }
    }

    private static BookView View(Book book) => new(
        book.Id,
        book.Title,
        book.Author.Name,
        book.Genre,
        book.Description,
        book.Borrower is null ? null : new BorrowerView(book.Borrower.Id, book.Borrower.FullName, book.BorrowedOn!.Value));
}
