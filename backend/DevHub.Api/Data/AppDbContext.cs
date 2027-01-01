using DevHub.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace DevHub.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<Entry> Entries => Set<Entry>();
    public DbSet<Tag> Tags => Set<Tag>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Entry>(entity =>
        {
            entity.Property(e => e.Type)
                .HasConversion<string>()
                .HasMaxLength(20)
                .IsRequired();

            entity.Property(e => e.Title)
                .HasMaxLength(200)
                .IsRequired();

            entity.Property(e => e.Content)
                .IsRequired();

            entity.Property(e => e.Language)
                .HasMaxLength(50);

            entity.HasMany(e => e.Tags)
                .WithMany(t => t.Entries)
                .UsingEntity(j => j.ToTable("EntryTags"));
        });

        modelBuilder.Entity<Tag>(entity =>
        {
            entity.Property(t => t.Name)
                .HasMaxLength(50)
                .IsRequired();

            entity.HasIndex(t => t.Name)
                .IsUnique();
        });
    }
}
