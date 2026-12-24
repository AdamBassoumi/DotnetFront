namespace ShelfMaster.Data;

public class Book
{
    public int Id { get; set; }
    public required string Title { get; set; }
    public required string Genre { get; set; }
    public string Description { get; set; } = "";

    public int AuthorId { get; set; }
    public required Author Author { get; set; }

    /// <summary>The member who has the book, or null when it is on the shelf.</summary>
    public Member? Borrower { get; set; }
    public int? BorrowerId { get; set; }
    public DateOnly? BorrowedOn { get; set; }
}
