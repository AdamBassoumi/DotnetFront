namespace ShelfMaster.Services;

/// <summary>A refusal whose message can be shown to the librarian.</summary>
public class LibraryException(string message, bool isMissing = false) : Exception(message)
{
    public bool IsMissing { get; } = isMissing;

    public static LibraryException Missing(string what) => new($"This {what} does not exist any more.", true);
}
