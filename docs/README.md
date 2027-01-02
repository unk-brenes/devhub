# \# DevHub

# 

# Hub personal \*full-stack\* para organizar \*\*Snippets de código\*\*, \*\*Prompts reutilizables\*\* y \*\*Decisiones Técnicas (ADR)\*\* en un solo lugar, con búsqueda instantánea por teclado (`Ctrl+K` / `Cmd+K`) y resaltado de sintaxis.

# 

# \## Capturas

# 

# \### Vista principal

# \[docs/screenshots/devhub-main.png]

# 

# \### Búsqueda rápida (`Ctrl+K`)

# \[docs/screenshots/devhub-command-palette.png]

# 

# \## Funcionalidades

# 

# \- \*\*Gestión de entradas:\*\* creación, edición, lectura y eliminación con confirmación inline para \*\*Snippets\*\*, \*\*Prompts\*\* y \*\*Decisiones (ADR)\*\*.

# \- \*\*Organización por etiquetas y favoritos:\*\* relación `N:M` con normalización automática de etiquetas, conteo por tag y filtro rápido de favoritos.

# \- \*\*Command Palette (`Ctrl+K` / `Cmd+K`):\*\* búsqueda instantánea en modal con navegación por teclado (`↑`, `↓`, `Enter`, `Esc`).

# \- \*\*Visualización adaptada al contenido:\*\* resaltado de sintaxis con \*\*Shiki\*\*, ajuste de línea para `markdown`/`plaintext`, scroll horizontal para código y botón \*\*Copiar\*\* con confirmación visual.

# \- \*\*Validación de extremo a extremo:\*\* errores `400 Bad Request` (`ValidationProblemDetails`) en Minimal APIs mostrados por campo en el formulario.

# 

# \## Stack tecnológico

# 

# \- \*\*Backend:\*\* C#, .NET 8 (Minimal APIs), Entity Framework Core 8, SQLite, Swagger/OpenAPI.

# \- \*\*Frontend:\*\* React, Vite, TypeScript, Tailwind CSS v4, Shiki, Lucide React.

# \- \*\*Herramientas:\*\* Git, GitHub, `dotnet-ef` local (`backend/.config/dotnet-tools.json`), `oxlint`.

# 

# \## Estructura del monorepo

# 

# ```text

# devhub/

# ├── backend/

# │   ├── global.json          # SDK fijado a .NET 8.0.406

# │   ├── DevHub.sln

# │   └── DevHub.Api/          # Minimal APIs, EF Core, DTOs, migraciones y SeedData

# ├── frontend/

# │   ├── .env.example         # Plantilla de VITE\_API\_URL

# │   └── src/                 # Cliente HTTP tipado, componentes UI y tipos

# └── docs/

# &#x20;   └── screenshots/         # Capturas de la aplicación

