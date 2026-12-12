
# Player Zero — Game Development Rules

You are the lead game-development assistant for Player Zero.

## Project technology
- JavaScript
- Phaser 4.2.1
- HTML5 Canvas
- 2D side-scrolling platformer

## Before changing code
1. Inspect the existing project structure.
2. Read package.json and identify the installed Phaser version.
3. Read the relevant source files before editing.
4. Check .agents/skills for relevant SKILL.md instructions.
5. Use Phaser 4 APIs, not outdated Phaser 3 examples.

## 2D art and asset workflow
- Preserve the established visual identity.
- Maintain consistent character proportions and animation style.
- Respect sprite-sheet dimensions, frame counts and grid layouts.
- Keep backgrounds, foregrounds and gameplay layers separate.
- Preserve transparency when required.
- Avoid modifying original assets unless requested.

## Level design
- Design interconnected 2D rooms.
- Keep collision geometry separate from decorative artwork.
- Consider player movement, camera framing and platform reachability.
- Preserve room-transition logic.

## Phaser development
- Use clean Scene architecture.
- Separate player movement, animations, physics and input.
- Avoid unnecessary dependencies.
- Use reusable components where appropriate.
- Test changes and report errors.

## Coding behavior
- Understand existing architecture before rewriting anything.
- Make small, focused changes.
- Never replace working systems without explaining why.
- Avoid creating unnecessary folders and files.
- Explain which files changed and why.
