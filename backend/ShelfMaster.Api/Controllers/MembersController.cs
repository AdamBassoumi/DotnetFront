using Microsoft.AspNetCore.Mvc;
using ShelfMaster.Services;

namespace ShelfMaster.Api.Controllers;

[ApiController]
[Route("api/members")]
public class MembersController(MemberService members) : ControllerBase
{
    [HttpGet]
    public Task<List<MemberView>> List() => members.ListAsync();

    [HttpPost]
    public async Task<ActionResult<MemberView>> Add(MemberForm form) =>
        StatusCode(StatusCodes.Status201Created, await members.AddAsync(form));

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        await members.DeleteAsync(id);
        return NoContent();
    }
}
