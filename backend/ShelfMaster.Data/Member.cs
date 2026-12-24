namespace ShelfMaster.Data;

public class Member
{
    public int Id { get; set; }
    public required string FullName { get; set; }
    public List<Book> BorrowedBooks { get; } = [];
}
