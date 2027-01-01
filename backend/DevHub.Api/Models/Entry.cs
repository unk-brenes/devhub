namespace DevHub.Api.Models;

public class Entry
{
    public int Id { get; set; }
    public EntryType Type { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public string? Language { get; set; }
    public bool IsFavorite { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    public ICollection<Tag> Tags { get; set; } = new List<Tag>();
}
