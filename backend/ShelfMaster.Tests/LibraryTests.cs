using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using ShelfMaster.Data;
using ShelfMaster.Services;
using Xunit;

namespace ShelfMaster.Tests;

public sealed class LibraryTests : IDisposable
{
    private readonly SqliteConnection connection = new("Data Source=:memory:");
    private readonly LibraryContext library;
    private readonly BookService books;
    private readonly MemberService members;

    public LibraryTests()
    {
        connection.Open();
        library = NewContext();
        library.Database.EnsureCreated();
        books = new BookService(library, TimeProvider.System);
        members = new MemberService(library);
    }

    [Fact]
    public async Task LendsABookOnceAndTakesItBack()
    {
        var book = await AddBookAsync();
        var ana = await members.AddAsync(new MemberForm { FullName = "Ana" });
        var ben = await members.AddAsync(new MemberForm { FullName = "Ben" });

        await books.LendAsync(book.Id, ana.Id);
        var refusal = await Assert.ThrowsAsync<LibraryException>(() => books.LendAsync(book.Id, ben.Id));

        Assert.Contains("Ana", refusal.Message);
        Assert.Equal("Ana", (await books.ListAsync()).Single().Borrower!.FullName);
        Assert.Equal(1, (await members.ListAsync()).Single(member => member.Id == ana.Id).BorrowedBooks);

        await books.TakeBackAsync(book.Id);
        Assert.Null((await books.ListAsync()).Single().Borrower);
        await Assert.ThrowsAsync<LibraryException>(() => books.TakeBackAsync(book.Id));
    }

    [Fact]
    public async Task RefusesTheSecondOfTwoLoansAtTheSameTime()
    {
        var book = await AddBookAsync();
        var ana = await members.AddAsync(new MemberForm { FullName = "Ana" });
        var ben = await members.AddAsync(new MemberForm { FullName = "Ben" });

        // This desk has read the book as available before the other desk lends it.
        library.ChangeTracker.Clear();
        await library.Books.Include(b => b.Author).Include(b => b.Borrower).SingleAsync(b => b.Id == book.Id);
        using (var otherDesk = NewContext())
        {
            await new BookService(otherDesk, TimeProvider.System).LendAsync(book.Id, ben.Id);
        }

        await Assert.ThrowsAsync<LibraryException>(() => books.LendAsync(book.Id, ana.Id));
    }

    [Fact]
    public async Task DeletesNothingThatIsStillOnLoan()
    {
        var book = await AddBookAsync();
        var ana = await members.AddAsync(new MemberForm { FullName = "Ana" });
        await books.LendAsync(book.Id, ana.Id);

        await Assert.ThrowsAsync<LibraryException>(() => books.DeleteAsync(book.Id));
        await Assert.ThrowsAsync<LibraryException>(() => members.DeleteAsync(ana.Id));

        await books.TakeBackAsync(book.Id);
        await books.DeleteAsync(book.Id);
        await members.DeleteAsync(ana.Id);
        Assert.Empty(await books.ListAsync());
        Assert.Empty(await members.ListAsync());
    }

    [Fact]
    public async Task KeepsOneAuthorPerNameAndNoneWithoutBooks()
    {
        var first = await AddBookAsync("Emma", "Jane Austen");
        await AddBookAsync("Persuasion", " jane austen ");
        Assert.Equal(1, await library.Authors.CountAsync());

        await books.UpdateAsync(first.Id, new BookForm { Title = "Emma", Author = "J. Austen", Genre = "Romance" });
        Assert.Equal(2, await library.Authors.CountAsync());

        await books.DeleteAsync(first.Id);
        Assert.Equal("Jane Austen", (await library.Authors.SingleAsync()).Name);
    }

    [Fact]
    public async Task SaysWhenABookOrMemberIsMissing()
    {
        var book = await AddBookAsync();
        Assert.True((await Assert.ThrowsAsync<LibraryException>(() => books.DeleteAsync(99))).IsMissing);
        Assert.True((await Assert.ThrowsAsync<LibraryException>(() => books.LendAsync(book.Id, 99))).IsMissing);
    }

    public void Dispose()
    {
        library.Dispose();
        connection.Dispose();
    }

    private Task<BookView> AddBookAsync(string title = "Emma", string author = "Jane Austen") =>
        books.AddAsync(new BookForm { Title = title, Author = author, Genre = "Romance" });

    private LibraryContext NewContext() =>
        new(new DbContextOptionsBuilder<LibraryContext>().UseSqlite(connection).Options);
}
