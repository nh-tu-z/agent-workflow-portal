# Workspace Agent Instructions & Skills

## Required Agent Skills

This frontend project uses **Impeccable** (`pbakaus/impeccable`) for UI/UX design, refinement, audit, and slop detection.
Because `.agents/skills/impeccable/` is git-ignored to keep the repository clean, developers (or AI coding agents) cloning this repo must ensure it is installed locally.

### Auto-Check for AI Agents
Before executing frontend UI design, styling, or audit tasks, verify whether `.agents/skills/impeccable/SKILL.md` exists:
- If `.agents/skills/impeccable/SKILL.md` is **missing**, inform the developer or run:
  ```bash
  npm run skills:install
  ```
  *(or `npx impeccable install` / `npx skills add pbakaus/impeccable -y`)* to install the skill into `.agents/skills/impeccable/`.
