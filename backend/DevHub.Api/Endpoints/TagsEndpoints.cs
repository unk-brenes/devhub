using DevHub.Api.Data;
using DevHub.Api.Dtos;
using Microsoft.EntityFrameworkCore;

namespace DevHub.Api.Endpoints;

public static class TagsEndpoints
{
    public static RouteGroupBuilder MapTagsEndpoints(this IEndpointRouteBuilder routes)
    {
        var group = routes.MapGroup("/api/tags")
            .WithTags("Tags")
            .WithOpenApi();

        group.MapGet("/", async (AppDbContext db, CancellationToken ct) =>
            {
                var tags = await db.Tags
                    .AsNoTracking()
                    .Where(t => t.Entries.Any())
                    .OrderBy(t => t.Name)
                    .Select(t => new TagDto(t.Id, t.Name, t.Entries.Count))
                    .ToListAsync(ct);

                return Results.Ok(tags);
            })
            .WithName("GetTags")
            .Produces<List<TagDto>>(StatusCodes.Status200OK);

        return group;
    }
}
