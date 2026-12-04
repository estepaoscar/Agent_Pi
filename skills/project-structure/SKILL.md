---
name: project-structure
description: "Crea la estructura base de un proyecto con AGENTS.md y skills en .agents/skills/ (estándar Agent Skills, portable). Úsala al organizar, inicializar o reorganizar una carpeta o añadir skills."
---

# Estructura de proyectos (Agent Skills)

```
<proyecto>/
├── AGENTS.md
└── .agents/skills/<skill>/SKILL.md
```

- `AGENTS.md` en la raíz; `name` del frontmatter = nombre de carpeta.
- Subcarpetas `scripts/`, `references/`, `assets/` opcionales.
- Global: `~/.agents/skills/<skill>/SKILL.md` (universal) o `~/.pi/agent/skills/` (Pi).
- Proyecto: `.agents/skills/` requiere confianza. Evita duplicar nombres.

## Paso 1: Preguntar
No crear aún. Preguntar: carpeta/proyecto, stack, comandos de arranque y pruebas, idioma/tono, convenciones, skills y su función (proyecto o global). No inventar; confirmar.

## Paso 2: Crear
1. `AGENTS.md` con lo aportado.
2. Por skill: `<ruta>/<nombre>/SKILL.md` con `name` + `description` e instrucciones.
3. Mostrar el árbol final.