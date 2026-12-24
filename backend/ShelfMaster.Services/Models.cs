using System.ComponentModel.DataAnnotations;

namespace ShelfMaster.Services;

public record BookView(
    int Id, string Title, string Author, string Genre, string Description, BorrowerView? Borrower);

public record BorrowerView(int Id, string FullName, DateOnly Since);

public record MemberView(int Id, string FullName, int BorrowedBooks);

public class BookForm
{
    [Required(ErrorMessage = "Enter the title."), MaxLength(200)]
    public string Title { get; set; } = "";

    [Required(ErrorMessage = "Enter the author."), MaxLength(120)]
    public string Author { get; set; } = "";

    [Required(ErrorMessage = "Enter the genre."), MaxLength(60)]
    public string Genre { get; set; } = "";

    [MaxLength(2000)]
    public string Description { get; set; } = "";
}

public class MemberForm
{
    [Required(ErrorMessage = "Enter the full name."), MaxLength(120)]
    public string FullName { get; set; } = "";
}

public class LoanForm
{
    public int MemberId { get; set; }
}
