using Microsoft.EntityFrameworkCore;
using ShelfMaster.Api;
using ShelfMaster.Data;
using ShelfMaster.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<LibraryContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("Library")));
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddScoped<BookService>();
builder.Services.AddScoped<MemberService>();
builder.Services.AddControllers();
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<LibraryExceptionHandler>();

var app = builder.Build();

app.UseExceptionHandler();
app.MapControllers();

using (var scope = app.Services.CreateScope())
{
    var library = scope.ServiceProvider.GetRequiredService<LibraryContext>();
    if (library.Database.EnsureCreated())
    {
        FirstBooks.AddTo(library);
    }
}

app.Run();
