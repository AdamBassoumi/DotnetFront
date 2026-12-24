using Microsoft.EntityFrameworkCore;
using ShelfMaster.Data;

namespace ShelfMaster.Services;

public class MemberService(LibraryContext library)
{
    public Task<List<MemberView>> ListAsync() =>
        library.Members
            .OrderBy(member => member.FullName)
            .Select(member => new MemberView(member.Id, member.FullName, member.BorrowedBooks.Count))
            .ToListAsync();

    public async Task<MemberView> AddAsync(MemberForm form)
    {
        var member = new Member { FullName = form.FullName.Trim() };
        library.Members.Add(member);
        await library.SaveChangesAsync();
        return new MemberView(member.Id, member.FullName, 0);
    }

    public async Task DeleteAsync(int id)
    {
        var member = await library.Members
            .Include(m => m.BorrowedBooks)
            .SingleOrDefaultAsync(m => m.Id == id)
            ?? throw LibraryException.Missing("member");
        if (member.BorrowedBooks.Count > 0)
        {
            throw new LibraryException($"{member.FullName} still has books. Take them back first.");
        }
        library.Members.Remove(member);
        await library.SaveChangesAsync();
    }
}
