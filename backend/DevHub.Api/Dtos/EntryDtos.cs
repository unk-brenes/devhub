using DevHub.Api.Models;

namespace DevHub.Api.Dtos;

public record EntryDto(
    int Id,
    EntryType Type,
    string Title,
    string Content,
    string? Notes,
    string? Language,
    bool IsFavorite,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    IReadOnlyList<string> Tags);

public record CreateEntryDto(
    EntryType Type,
    string Title,
    string Content,
    string? Notes,
    string? Language,
    bool IsFavorite,
    List<string>? Tags);

public record UpdateEntryDto(
    EntryType Type,
    string Title,
    string Content,
    string? Notes,
    string? Language,
    bool IsFavorite,
    List<string>? Tags);
