# Affinity MCP + Antigravity Workspace

Workspace storing reference settings, always-on rules, persistent learnings, and task skills for working with **Affinity by Canva** via the **Affinity MCP** server in **Antigravity**.

## Directory Layout

```text
affinity_mcp/
├── GEMINI.md                                  # Always-on rules & persistent learning log
├── README.md                                  # This overview
├── settings/
│   ├── connection-settings.md                 # Bridge, env vars, tools & Affinity checklist
│   └── mcp-config.reference.json              # Reference block for global mcp_config.json
└── .agents/
    └── skills/
        ├── affinity-mcp-setup/SKILL.md          # Setup, smoke tests & troubleshooting
        ├── affinity-scripting/SKILL.md          # JS SDK authoring, hints & visual QA loop
        ├── affinity-document-audit/SKILL.md     # Read-only health check & safe cleanup
        ├── affinity-layout-export/SKILL.md      # Topic map, layout workflow & export guards
        ├── affinity-arch-boards/SKILL.md        # Architectural boards, grids, scales & sheets
        ├── affinity-branding/SKILL.md           # Logos, palettes, typography & brand guidelines
        └── affinity-marketing-graphics/SKILL.md # Campaigns, social suites, ads & posters
```

## How Antigravity Discovers These Files

- **`GEMINI.md`** is automatically loaded as an always-on directory rule whenever Antigravity works inside this folder (or any subfolder). Keep it concise and under Antigravity's 24,000-byte per-file rule cap.
- **`.agents/skills/*/SKILL.md`** are discovered automatically and loaded on demand via progressive disclosure based on each skill's `name` and `description` frontmatter.
- **Live MCP config** stays in `C:\Users\condr\.gemini\antigravity\mcp_config.json` (pointing at `C:\Users\condr\.local\share\affinity-mcp-bridge\bridge.mjs`). The copy in `settings/` is a versionable reference.

## Experience-Learning Loop

Whenever a session solves a non-obvious Affinity SDK quirk, rendering pitfall, or bridge issue:

1. Call Affinity's `add_sdk_hint` tool so the MCP server's `preamble` retains the tip across sessions.
2. Add a concise, dated entry to `## Learned Experience & Known Quirks` -> `### Experience Log` in [GEMINI.md](./GEMINI.md) (or refine the matching skill in `.agents/skills/`).
3. Save finalized reusable scripts to Affinity's library with `save_script_to_library` when approved by the user.
