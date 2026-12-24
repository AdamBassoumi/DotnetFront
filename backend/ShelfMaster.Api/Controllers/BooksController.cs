using Microsoft.AspNetCore.Mvc;
using ShelfMaster.Services;

namespace ShelfMaster.Api.Controllers;

[ApiController]
[Route("api/books")]
public class BooksController(BookService books) : ControllerBase
{
    [HttpGet]
    public Task<List<BookView>> List() => books.ListAsync();

    [HttpPost]
    public async Task<ActionResult<BookView>> Add(BookForm form) =>
        StatusCode(StatusCodes.Status201Created, await books.AddAsync(form));

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, BookForm form)
    {
        await books.UpdateAsync(id, form);
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        await books.DeleteAsync(id);
        return NoContent();
    }

    [HttpPut("{id:int}/loan")]
    public async Task<IActionResult> Lend(int id, LoanForm form)
    {
        await books.LendAsync(id, form.MemberId);
        return NoContent();
    }

    [HttpDelete("{id:int}/loan")]
    public async Task<IActionResult> TakeBack(int id)
    {
        await books.TakeBackAsync(id);
        return NoContent();
    }
}
