using DevHub.Api.Data;
using DevHub.Api.Dtos;
using DevHub.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace DevHub.Api.Endpoints;

public static class EntriesEndpoints
{
    public static RouteGroupBuilder MapEntriesEndpoints(this IEndpointRouteBuilder routes)
    {
        var group = routes.MapGroup("/api/entries")
            .WithTags("Entries")
            .WithOpenApi();

        group.MapGet("/", GetEntries)
            .WithName("GetEntries")
            .Produces<List<EntryDto>>(StatusCodes.Status200OK);

        group.MapGet("/{id:int}", GetEntryById)
            .WithName("GetEntryById")
            .Produces<EntryDto>(StatusCodes.Status200OK)
            .Produces(StatusCodes.Status404NotFound);

        group.MapPost("/", CreateEntry)
            .WithName("CreateEntry")
            .Produces<EntryDto>(StatusCodes.Status201Created)
            .ProducesValidationProblem();

        group.MapPut("/{id:int}", UpdateEntry)
            .WithName("UpdateEntry")
            .Produces<EntryDto>(StatusCodes.Status200OK)
            .ProducesValidationProblem()
            .Produces(StatusCodes.Status404NotFound);

        group.MapDelete("/{id:int}", DeleteEntry)
            .WithName("DeleteEntry")
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status404NotFound);

        return group;
    }

    private static async Task<IResult> GetEntries(
        AppDbContext db,
        EntryType? type,
        string? tag,
        string? q,
        bool? favorite,
        CancellationToken ct)
    {
        var query = db.Entries
            .AsNoTracking()
            .AsQueryable();

        if (type.HasValue)
        {
            query = query.Where(e => e.Type == type.Value);
        }

        if (!string.IsNullOrWhiteSpace(tag))
        {
            var normalizedTag = tag.Trim().ToLowerInvariant();
            query = query.Where(e => e.Tags.Any(t => t.Name == normalizedTag));
        }

        if (!string.IsNullOrWhiteSpace(q))
        {
            var term = q.Trim().ToLowerInvariant();
            query = query.Where(e =>
                e.Title.ToLower().Contains(term) ||
                e.Content.ToLower().Contains(term) ||
                (e.Notes != null && e.Notes.ToLower().Contains(term)));
        }

        if (favorite.HasValue)
        {
            query = query.Where(e => e.IsFavorite == favorite.Value);
        }

        var items = await query
            .OrderByDescending(e => e.UpdatedAt)
            .Select(e => new EntryDto(
                e.Id,
                e.Type,
                e.Title,
                e.Content,
                e.Notes,
                e.Language,
                e.IsFavorite,
                e.CreatedAt,
                e.UpdatedAt,
                e.Tags.Select(t => t.Name).OrderBy(n => n).ToList()))
            .ToListAsync(ct);

        return Results.Ok(items);
    }

    private static async Task<IResult> GetEntryById(int id, AppDbContext db, CancellationToken ct)
    {
        var entry = await db.Entries
            .AsNoTracking()
            .Where(e => e.Id == id)
            .Select(e => new EntryDto(
                e.Id,
                e.Type,
                e.Title,
                e.Content,
                e.Notes,
                e.Language,
                e.IsFavorite,
                e.CreatedAt,
                e.UpdatedAt,
                e.Tags.Select(t => t.Name).OrderBy(n => n).ToList()))
            .FirstOrDefaultAsync(ct);

        return entry is null ? Results.NotFound() : Results.Ok(entry);
    }

    private static async Task<IResult> CreateEntry(CreateEntryDto input, AppDbContext db, CancellationToken ct)
    {
        var errors = ValidateEntryInput(input.Title, input.Content, input.Language, input.Tags);
        if (errors.Count > 0)
        {
            return Results.ValidationProblem(errors);
        }

        var now = DateTime.UtcNow;
        var tags = await ResolveTagsAsync(db, input.Tags, ct);

        var entry = new Entry
        {
            Type = input.Type,
            Title = input.Title.Trim(),
            Content = input.Content,
            Notes = string.IsNullOrWhiteSpace(input.Notes) ? null : input.Notes.Trim(),
            Language = string.IsNullOrWhiteSpace(input.Language) ? null : input.Language.Trim(),
            IsFavorite = input.IsFavorite,
            CreatedAt = now,
            UpdatedAt = now,
            Tags = tags
        };

        db.Entries.Add(entry);
        await db.SaveChangesAsync(ct);

        return Results.Created($"/api/entries/{entry.Id}", ToDto(entry));
    }

    private static async Task<IResult> UpdateEntry(int id, UpdateEntryDto input, AppDbContext db, CancellationToken ct)
    {
        var errors = ValidateEntryInput(input.Title, input.Content, input.Language, input.Tags);
        if (errors.Count > 0)
        {
            return Results.ValidationProblem(errors);
        }

        var entry = await db.Entries
            .Include(e => e.Tags)
            .FirstOrDefaultAsync(e => e.Id == id, ct);

        if (entry is null)
        {
            return Results.NotFound();
        }

        var tags = await ResolveTagsAsync(db, input.Tags, ct);

        entry.Type = input.Type;
        entry.Title = input.Title.Trim();
        entry.Content = input.Content;
        entry.Notes = string.IsNullOrWhiteSpace(input.Notes) ? null : input.Notes.Trim();
        entry.Language = string.IsNullOrWhiteSpace(input.Language) ? null : input.Language.Trim();
        entry.IsFavorite = input.IsFavorite;
        entry.UpdatedAt = DateTime.UtcNow;

        entry.Tags.Clear();
        foreach (var tag in tags)
        {
            entry.Tags.Add(tag);
        }

        await db.SaveChangesAsync(ct);

        return Results.Ok(ToDto(entry));
    }

    private static async Task<IResult> DeleteEntry(int id, AppDbContext db, CancellationToken ct)
    {
        var entry = await db.Entries.FindAsync(new object[] { id }, ct);
        if (entry is null)
        {
            return Results.NotFound();
        }

        db.Entries.Remove(entry);
        await db.SaveChangesAsync(ct);

        return Results.NoContent();
    }

    private static Dictionary<string, string[]> ValidateEntryInput(
        string? title,
        string? content,
        string? language,
        List<string>? tags)
    {
        var errors = new Dictionary<string, string[]>();

        var trimmedTitle = title?.Trim() ?? string.Empty;
        if (string.IsNullOrEmpty(trimmedTitle))
        {
            errors["title"] = ["El título es obligatorio."];
        }
        else if (trimmedTitle.Length > 200)
        {
            errors["title"] = ["El título no puede exceder los 200 caracteres."];
        }

        if (string.IsNullOrWhiteSpace(content))
        {
            errors["content"] = ["El contenido es obligatorio."];
        }

        var trimmedLanguage = language?.Trim();
        if (!string.IsNullOrEmpty(trimmedLanguage) && trimmedLanguage.Length > 50)
        {
            errors["language"] = ["El lenguaje no puede exceder los 50 caracteres."];
        }

        if (tags is not null && tags.Any(t => !string.IsNullOrWhiteSpace(t) && t.Trim().Length > 50))
        {
            errors["tags"] = ["Cada etiqueta no puede exceder los 50 caracteres."];
        }

        return errors;
    }

    private static async Task<List<Tag>> ResolveTagsAsync(
        AppDbContext db,
        List<string>? rawTags,
        CancellationToken ct)
    {
        if (rawTags is null || rawTags.Count == 0)
        {
            return new List<Tag>();
        }

        var normalizedNames = rawTags
            .Where(t => !string.IsNullOrWhiteSpace(t))
            .Select(t => t.Trim().ToLowerInvariant())
            .Distinct()
            .ToList();

        if (normalizedNames.Count == 0)
        {
            return new List<Tag>();
        }

        var existingTags = await db.Tags
            .Where(t => normalizedNames.Contains(t.Name))
            .ToListAsync(ct);

        var existingByName = existingTags.ToDictionary(t => t.Name, StringComparer.OrdinalIgnoreCase);
        var resolved = new List<Tag>(normalizedNames.Count);

        foreach (var name in normalizedNames)
        {
            if (existingByName.TryGetValue(name, out var existing))
            {
                resolved.Add(existing);
            }
            else
            {
                var created = new Tag { Name = name };
                db.Tags.Add(created);
                resolved.Add(created);
            }
        }

        return resolved;
    }

    private static EntryDto ToDto(Entry entry) =>
        new(
            entry.Id,
            entry.Type,
            entry.Title,
            entry.Content,
            entry.Notes,
            entry.Language,
            entry.IsFavorite,
            entry.CreatedAt,
            entry.UpdatedAt,
            entry.Tags.Select(t => t.Name).OrderBy(n => n).ToList());
}
