# Agent_Pi

Extensiones para [Pi Coding Agent](https://github.com/mariozechner/pi).

## Estado actual

| Componente | Ubicación | Estado |
|------------|-----------|--------|
| **Banners** | [`extensions/banners/`](extensions/banners/) | ✅ Activos en repo |
| **Permission gate** | [`extensions/permission-gate.ts`](extensions/permission-gate.ts) | ✅ Activo en repo |
| **Skills locales** | [`skills/`](skills/) | ✅ 3 skills propias |
| `web_fetch` / `web_search` | — | 📦 Reemplazados por `npm:pi-web-access` |
| `browser_open` (Playwright) | — | ❌ Eliminado |
| `todo` | — | 📦 Reemplazado por `npm:@juicesharp/rpiv-todo` |

## Instalación en máquina nueva

```bash
# 1. Clona este repo (requiere clave SSH en ~/.ssh; sin ella usa la URL https)
git clone git@github.com:estepaoscar/Agent_Pi.git ~/.pi/agent/extensions/agent-pi
# git clone https://github.com/estepaoscar/Agent_Pi.git ~/.pi/agent/extensions/agent-pi

# 2. Copia banner activo
cp ~/.pi/agent/extensions/agent-pi/extensions/banners/hackerchuela_v1.ts ~/.pi/agent/extensions/

# 3. Copia el permission gate (reglas inline, autocontenido)
cp ~/.pi/agent/extensions/agent-pi/extensions/permission-gate.ts ~/.pi/agent/extensions/

# 4. Instala paquetes npm (extensiones funcionales)
pi install npm:pi-web-access
pi install npm:@juicesharp/rpiv-todo

# 5. Recarga Pi
# Dentro de Pi: /reload
```

## Mantener actualizado en varias máquinas

GitHub es la fuente de verdad (solo banners + README).

```bash
# Pull cambios
cd ~/.pi/agent/extensions/agent-pi && git pull
# Luego /reload en Pi

# Push cambios (ej. nuevo banner)
cd ~/.pi/agent/extensions/agent-pi
git add -A
git commit -m "descripción"
git push
```

## Banners

En [`extensions/banners/`](extensions/banners/) están los banners disponibles.

Para activar uno:
```bash
cp ~/.pi/agent/extensions/agent-pi/extensions/banners/hackerchuela_v1.ts ~/.pi/agent/extensions/
# /reload en Pi
```

> Las extensiones npm se instalan via `pi install npm:<package>`. Revisa el código en sus repositorios antes de instalar.

## Permission gate

[`extensions/permission-gate.ts`](extensions/permission-gate.ts) es una extensión autocontenida que intercepta el evento `tool_call` de Pi y aplica una política por herramienta (`allow` | `ask` | `block`), sustituyendo a la antigua `configs/permissions.jsonc` (formato que Pi **no lee nativamente**, por eso se eliminó).

- **Detección nativa**: pi auto-carga los `*.ts` de `~/.pi/agent/extensions/` al iniciar (o con `/reload`).
- **0 tokens**: solo escucha el evento `tool_call`; no modifica el system prompt.
- **Fail-safe**: si la extensión falla, la llamada queda bloqueada (dirección segura) y Pi continúa.

Las reglas (`TOOL_POLICY`, `BASH_RULES`, `defaultPolicy`) van **inline** en el archivo: para ajustar, editar el `.ts` y `/reload`. Políticas: `allow` (pasa), `ask` (pregunta con `ctx.ui.confirm`; sin UI bloquea) y `block` (bloquea con motivo).

## Skills locales

En [`skills/`](skills/) están las 3 skills propias (globales):

| Skill | Descripción |
|-------|-------------|
| `iso-filenames` | Convención ISO AAAA-MM-DD_Descripción_Versión para archivos |
| `project-structure` | Crea estructura base AGENTS.md + .agents/skills/ |
| `session-close` | Resumen ISO + actualización context.md al cerrar sesión |

Para usar en máquina nueva:
```bash
cp -r ~/.pi/agent/extensions/agent-pi/skills/* ~/.pi/agent/skills/
```