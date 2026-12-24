using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using ShelfMaster.Services;

namespace ShelfMaster.Api;

/// <summary>Turns a refusal into an answer with its reason in "detail".</summary>
public class LibraryExceptionHandler : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext context, Exception exception, CancellationToken cancellationToken)
    {
        if (exception is not LibraryException refusal)
        {
            return false;
        }
        context.Response.StatusCode =
            refusal.IsMissing ? StatusCodes.Status404NotFound : StatusCodes.Status409Conflict;
        var problem = new ProblemDetails { Status = context.Response.StatusCode, Detail = refusal.Message };
        await context.Response.WriteAsJsonAsync(problem, cancellationToken);
        return true;
    }
}
