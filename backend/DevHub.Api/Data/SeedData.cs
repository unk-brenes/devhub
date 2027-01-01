using DevHub.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace DevHub.Api.Data;

public static class SeedData
{
    public static async Task SeedAsync(AppDbContext db, CancellationToken cancellationToken = default)
    {
        if (await db.Entries.AnyAsync(cancellationToken))
        {
            return;
        }

        var now = DateTime.UtcNow;

        var csharpTag = new Tag { Name = "csharp" };
        var efCoreTag = new Tag { Name = "ef-core" };
        var sqlTag = new Tag { Name = "sql" };
        var cteTag = new Tag { Name = "cte" };
        var cleanArchTag = new Tag { Name = "clean-architecture" };
        var codeReviewTag = new Tag { Name = "code-review" };
        var adrTag = new Tag { Name = "adr" };
        var sqliteTag = new Tag { Name = "sqlite" };
        var postgresTag = new Tag { Name = "postgresql" };

        var entries = new List<Entry>
        {
            new()
            {
                Type = EntryType.Snippet,
                Title = "Consulta EF Core optimizada con AsNoTracking y proyección",
                Language = "csharp",
                IsFavorite = true,
                Notes = "Útil en endpoints de solo lectura para evitar el tracking de entidades y reducir memoria.",
                Content = """
                    var items = await db.Entries
                        .AsNoTracking()
                        .Where(e => e.IsFavorite)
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
                    """,
                CreatedAt = now.AddMinutes(-30),
                UpdatedAt = now.AddMinutes(-30),
                Tags = new List<Tag> { csharpTag, efCoreTag }
            },
            new()
            {
                Type = EntryType.Snippet,
                Title = "Paginación y conteo total con CTE en SQL",
                Language = "sql",
                IsFavorite = false,
                Notes = "Evita ejecutar dos queries separadas cuando se necesita el total de filas junto con la página.",
                Content = """
                    WITH FilteredEntries AS (
                        SELECT Id, Title, Type, UpdatedAt,
                               COUNT(*) OVER() AS TotalCount
                        FROM Entries
                        WHERE Type = 'Snippet'
                    )
                    SELECT Id, Title, Type, UpdatedAt, TotalCount
                    FROM FilteredEntries
                    ORDER BY UpdatedAt DESC
                    LIMIT 20 OFFSET 0;
                    """,
                CreatedAt = now.AddMinutes(-20),
                UpdatedAt = now.AddMinutes(-20),
                Tags = new List<Tag> { sqlTag, cteTag }
            },
            new()
            {
                Type = EntryType.Prompt,
                Title = "Revisión de código bajo principios de Clean Architecture",
                Language = "markdown",
                IsFavorite = true,
                Notes = "Ideal para auditar PRs antes de hacer merge a main.",
                Content = """
                    Actúa como un arquitecto de software senior revisando este cambio bajo Clean Architecture.
                    Evalúa:
                    1. Dirección de dependencias: ¿El dominio o la capa de aplicación dependen de infraestructura o frameworks?
                    2. Responsabilidad única: ¿Los casos de uso están mezclados con detalles HTTP, SQL o UI?
                    3. Límites y DTOs: ¿Se exponen entidades de persistencia directamente en la API?
                    4. Simplicidad: Señala cualquier sobreingeniería innecesaria para el tamaño actual del proyecto.
                    Entrega hallazgos concretos con prioridad (Alta/Media/Baja) y una propuesta mínima de mejora.
                    """,
                CreatedAt = now.AddMinutes(-10),
                UpdatedAt = now.AddMinutes(-10),
                Tags = new List<Tag> { cleanArchTag, codeReviewTag }
            },
            new()
            {
                Type = EntryType.ADR,
                Title = "ADR-001: SQLite vs PostgreSQL para el MVP de DevHub",
                Language = "markdown",
                IsFavorite = false,
                Notes = "Decisión revisable si DevHub evoluciona a multiusuario o despliegue cloud.",
                Content = """
                    ## Contexto
                    DevHub es un hub personal local-first de Snippets, Prompts y ADRs. El MVP requiere arranque rápido sin depender de contenedores ni servidores externos.

                    ## Decisión
                    Usar SQLite con Entity Framework Core 8 para el MVP.

                    ## Alternativas consideradas
                    - PostgreSQL: Excelente soporte de búsqueda full-text (tsvector) y concurrencia, pero añade fricción de infraestructura local.

                    ## Consecuencias
                    - Positivas: Cero configuración externa, archivo único (`devhub.db`), migraciones portables con EF Core.
                    - Negativas: Búsqueda de texto con `LIKE` en lugar de full-text avanzado; migración futura a PostgreSQL requerirá ajustar migraciones si se usan tipos específicos.
                    """,
                CreatedAt = now,
                UpdatedAt = now,
                Tags = new List<Tag> { adrTag, sqliteTag, postgresTag }
            }
        };

        db.Entries.AddRange(entries);
        await db.SaveChangesAsync(cancellationToken);
    }
}
