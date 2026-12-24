using Microsoft.EntityFrameworkCore;

namespace ShelfMaster.Data;

public class LibraryContext(DbContextOptions<LibraryContext> options) : DbContext(options)
{
    public DbSet<Book> Books => Set<Book>();
    public DbSet<Author> Authors => Set<Author>();
    public DbSet<Member> Members => Set<Member>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.Entity<Author>().HasIndex(author => author.Name).IsUnique();

        // A member who still has books cannot be deleted by accident.
        model.Entity<Book>()
            .HasOne(book => book.Borrower)
            .WithMany(member => member.BorrowedBooks)
            .HasForeignKey(book => book.BorrowerId)
            .OnDelete(DeleteBehavior.Restrict);

        // Two people clicking "Lend" at the same time: the second one is refused.
        model.Entity<Book>().Property(book => book.BorrowerId).IsConcurrencyToken();
    }
}
