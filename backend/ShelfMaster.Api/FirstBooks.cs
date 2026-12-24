using ShelfMaster.Data;

namespace ShelfMaster.Api;

/// <summary>What a new library starts with: old books, and members who are made up.</summary>
public static class FirstBooks
{
    private static readonly (string Title, string Author, string Genre, string Description)[] Books =
    [
        ("Pride and Prejudice", "Jane Austen", "Romance",
            "Elizabeth Bennet meets Mr Darcy, and both are wrong about each other."),
        ("Emma", "Jane Austen", "Romance",
            "A young woman arranges everybody's love life except her own."),
        ("Persuasion", "Jane Austen", "Romance",
            "Eight years after saying no, Anne Elliot gets a second chance."),
        ("Jane Eyre", "Charlotte Brontë", "Romance",
            "A governess, a large house and a door that stays locked."),
        ("Frankenstein", "Mary Shelley", "Science fiction",
            "A student builds a living being and then refuses to look after it."),
        ("The Time Machine", "H. G. Wells", "Science fiction",
            "A trip to the year 802,701, and the way back."),
        ("The War of the Worlds", "H. G. Wells", "Science fiction",
            "Something lands in Surrey, and it is not friendly."),
        ("Twenty Thousand Leagues", "Jules Verne", "Science fiction",
            "Captain Nemo shows his guests the bottom of the sea."),
        ("A Study in Scarlet", "Arthur Conan Doyle", "Mystery",
            "Watson needs a flatmate and finds Sherlock Holmes."),
        ("The Hound of the Baskervilles", "Arthur Conan Doyle", "Mystery",
            "A family curse with very large footprints."),
        ("The Moonstone", "Wilkie Collins", "Mystery",
            "A diamond disappears overnight, and everybody tells it differently."),
        ("Treasure Island", "Robert Louis Stevenson", "Adventure",
            "A map, a ship and a cook nobody should trust."),
        ("The Call of the Wild", "Jack London", "Adventure",
            "A house dog learns to live in the Yukon."),
        ("Around the World in Eighty Days", "Jules Verne", "Adventure",
            "Phileas Fogg bets that he can do it."),
        ("Moby-Dick", "Herman Melville", "Adventure",
            "One captain, one whale, no sense of proportion."),
    ];

    private static readonly string[] Members = ["Amira Cole", "Jonas Weber", "Lucia Moreau", "Theo Lind"];

    public static void AddTo(LibraryContext library)
    {
        var authors = Books.Select(book => book.Author).Distinct().ToDictionary(name => name, name => new Author { Name = name });
        library.Books.AddRange(Books.Select(book => new Book
        {
            Title = book.Title,
            Author = authors[book.Author],
            Genre = book.Genre,
            Description = book.Description,
        }));
        library.Members.AddRange(Members.Select(name => new Member { FullName = name }));
        library.SaveChanges();
    }
}
