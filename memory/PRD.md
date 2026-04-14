# PRD - Caja de Preguntas OM (Encuesta Interna)

## Problem Statement
App Web tipo "caja de preguntas de Instagram" para encuesta interna de Omnicom Media. Preguntas aleatorias, respuestas guardadas en MongoDB con exportacion a CSV/Excel.

## Architecture
- **Frontend**: React + Tailwind CSS + Shadcn UI
- **Backend**: FastAPI + MongoDB (Motor async)
- **Auth**: JWT (httpOnly cookies + Bearer token)
- **Export**: CSV (csv module) + Excel (openpyxl)

## User Personas
1. **Empleados**: Acceden a `/`, ven pregunta aleatoria, responden con nombre y departamento
2. **Admin**: Accede a `/admin/login`, ve respuestas en tabla, exporta CSV/Excel

## Core Requirements
- 4 preguntas predefinidas sobre data/metricas
- Pregunta aleatoria por visita
- Campos: nombre, departamento, respuesta
- Admin panel protegido con JWT
- Exportar respuestas a CSV y Excel
- Branding Omnicom Media (logos SVG, background image)

## What's Been Implemented (2026-04-14)
- Public question page with OM branding (background, logos, Anton font)
- Random question display from 4 predefined questions
- Response submission with name, department, answer
- Admin JWT authentication (login/logout/me)
- Admin dashboard with responses table, stats cards, search
- CSV and Excel export functionality
- Thank you page after submission
- Responsive design (mobile + desktop)

## Prioritized Backlog
- P1: Microsoft Auth integration (user requested for future)
- P2: Department dropdown (predefined list instead of free text)
- P3: Pagination for large response sets
- P4: Response analytics/charts in admin

## Next Tasks
1. Microsoft Auth integration when ready
2. Department dropdown options
3. Advanced filtering/sorting in admin table
