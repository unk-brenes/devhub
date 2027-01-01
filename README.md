# DevHub

Hub personal de **Snippets**, **Prompts** y **Decisiones Técnicas (ADR)**.

## Estructura del monorepo

```text
devhub/
├── backend/    # ASP.NET Core Web API (.NET 8 + EF Core + SQLite)
├── frontend/   # React + Vite + TypeScript + Tailwind CSS
└── docs/       # Documentación técnica y ADRs
```

## Prerrequisitos

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0) (versión fijada en `backend/global.json`)
- [Node.js](https://nodejs.org/) (LTS recomendado) y npm

## Primeros pasos

### Backend

```powershell
cd backend
dotnet restore
dotnet run --project DevHub.Api
```

En desarrollo, la API expone:
- `GET /api/health` — verificación básica de estado
- `/swagger` — documentación interactiva OpenAPI

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`.
