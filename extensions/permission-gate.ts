/**
 * permission-gate.ts — Puerta de permisos para Pi
 *
 * Implementa la idea de configs/permissions.jsonc del repo Agent_Pi:
 * política por herramienta (allow | ask | block) + reglas por patrón de comando bash.
 *
 * - Detección nativa: pi auto-carga los *.ts y *.js de ~/.pi/agent/extensions/
 *   al iniciar el CLI (o con /reload). Sin config, sin npm, sin symlinks.
 * - 0 tokens: solo escucha el evento tool_call; no toca el system prompt.
 * - Fail-safe: si algo falla, la llamada queda bloqueada (dirección segura)
 *   y pi continúa; los archivos existentes no se tocan.
 * - Reglas inline: un solo archivo autocontenido, sin referencias cruzadas.
 */

import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

type Policy = "allow" | "ask" | "block";

/** Política por defecto (equivalente a "defaultPolicy" de permissions.jsonc). */
const defaultPolicy: Policy = "ask";

/** Política por herramienta (equivalente al bloque "tools" de permissions.jsonc). */
const TOOL_POLICY: Record<string, Policy> = {
  read: "allow",
  grep: "allow",
  find: "allow",
  ls: "allow",
  write: "ask",
  edit: "ask",
  bash: "ask", // "bash" además se afina por patrón en BASH_RULES
  mcp: "ask",
  skills: "ask",
  special: "ask",
};

/** Reglas bash: primera coincidencia gana, en orden (equivalente al bloque "bash"). */
const BASH_RULES: { pattern: RegExp; policy: Policy; label?: string }[] = [
  { pattern: /^(ls|pwd)(\s|$)/, policy: "allow" },
  { pattern: /^git\s+(status|diff|log|branch)(\s|$)/, policy: "allow" },
  { pattern: /\brm\s+(-rf\b|--recursive)/, policy: "ask", label: "borrado recursivo" },
  { pattern: /\b(chmod|chown)\b.*\b777\b/, policy: "ask", label: "permisos 777" },
  { pattern: /\bsudo\b/, policy: "ask", label: "sudo" },
  { pattern: /\bdd\b.*\bof=\//, policy: "block", label: "dd escribiendo en disco" },
  { pattern: /:\(\)\s*\{\s*:\|:\s*&\s*\};:/, policy: "block", label: "fork bomb" },
  { pattern: /\bmkfs\b|\bparted\b|\bfdisk\b/, policy: "block", label: "particionado/formateo" },
];

function policyForBash(command: string): { policy: Policy; label?: string } {
  for (const rule of BASH_RULES) {
    if (rule.pattern.test(command)) return { policy: rule.policy, label: rule.label };
  }
  return { policy: TOOL_POLICY.bash ?? defaultPolicy };
}

function describe(event: { toolName: string; input: unknown }): string {
  if (event.toolName === "bash") {
    const command = (event.input as { command?: string }).command ?? "";
    return `bash: ${command.slice(0, 120)}`;
  }
  return event.toolName;
}

export default function (pi: ExtensionAPI) {
  pi.on("tool_call", async (event, ctx) => {
    let policy: Policy = TOOL_POLICY[event.toolName] ?? defaultPolicy;
    let label = describe(event);

    if (event.toolName === "bash") {
      const command = (event.input as { command?: string }).command ?? "";
      const rule = policyForBash(command);
      policy = rule.policy;
      if (rule.label) label = `${rule.label}: ${command.slice(0, 120)}`;
    }

    if (policy === "allow") return undefined;

    if (policy === "block") {
      return { block: true, reason: `Bloqueado por política de permisos: ${label}` };
    }

    // ask
    if (!ctx.hasUI) {
      return { block: true, reason: `Denegado automáticamente (sin UI para confirmar): ${label}` };
    }
    const ok = await ctx.ui.confirm("Permission gate", `¿Permitir ${label}?`);
    if (!ok) {
      return { block: true, reason: `Denegado por el usuario: ${label}` };
    }
    return undefined;
  });
}
