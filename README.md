# Nik's Effects Panel

[![Foundry VTT](https://img.shields.io/badge/Foundry%20VTT-V14-orange.svg)](https://foundryvtt.com)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Latest Release](https://img.shields.io/github/v/release/nschoenwald/niks-effects-panel?color=purple)](https://github.com/nschoenwald/niks-effects-panel/releases/latest)
[![Latest Downloads](https://img.shields.io/github/downloads/nschoenwald/niks-effects-panel/latest/module.zip?label=latest%20downloads)](https://github.com/nschoenwald/niks-effects-panel/releases/latest)
[![Total Downloads](https://img.shields.io/github/downloads/nschoenwald/niks-effects-panel/module.zip?label=total%20downloads)](https://github.com/nschoenwald/niks-effects-panel/releases)

A floating panel next to the sidebar that shows the active effects of the selected token in **Foundry VTT v14**. Check, inspect, disable or remove effects without opening the character sheet.

---

## ✨ Features

- **Follows your selection**: Shows the selected token's effects. With nothing selected, it shows your own character.
- **Effect details**: Hover an icon to see the effect's name. Click it to see its description, its remaining duration and the item it comes from. Effects without a description of their own show the description of their item instead, including effects that a spell or feature applied to the character. Click it again, or anywhere else, to close it. The details stay open and keep their scroll position while the panel updates, until you select another token.
- **Quick actions**:
  - Double-click an effect to disable or enable it.
  - Right-click an effect to open a dialog with the actions that are possible for it: delete, disable or enable, and for an expired effect **Restart**, which starts its duration over as if it had just been applied. <kbd>Enter</kbd> picks Restart or Disable/Enable, never Delete unless that is the only choice.
  - <kbd>Shift</kbd> + right-click to delete it right away.
  - <kbd>Shift</kbd> + double-click to open the effect's sheet.
  - Effects that come from an item are never deleted. They are disabled instead, and the dialog only offers to disable them.
  - Conditions and concentration are never disabled. They are deleted instead, and the dialog only offers to delete them.
- **Temporary and passive effects**: Temporary effects have square icons, passive effects round ones. A line between them keeps the two groups apart.
- **Disabled and expired effects**: Shown greyed out with a striped overlay at the bottom of the panel. Expired effects also get an orange clock and an **Expired** tag in their details. Both can be hidden in the settings.
- **Duration badges**: A small clock or infinity sign on each icon shows at a glance whether an effect runs out.
- **Stays next to the sidebar**: The panel follows the sidebar when it opens or closes, the camera dock and the UI scale. Drag it up or down to move it. Each player's position is remembered. If there are more effects than fit on the screen, the panel continues in another column to the left.
- **Keyboard**: Reach effect icons with <kbd>Tab</kbd> and press <kbd>Enter</kbd> or <kbd>Space</kbd> to open their details.

---

## ⚙️ Settings

- **For each player**:
  - Icon size (16 to 100 px).
  - Whether to show disabled and expired effects, duration badges and the line between temporary and passive effects.
  - Which passive effects to show: **Never**, **If Always Visible** (respects the effect's "Show Icon?" setting) or **Always**.
  - What double-click, right-click and <kbd>Shift</kbd> + right-click do: open the dialog, delete or disable.
- **For GMs**: The minimum role needed to see the panel, to see effect details and to use right-click and double-click actions. Set any of them to **None** to turn the feature off for everyone.

---

## 🤝 Compatibility

- **Game systems**: Works with any system that uses Foundry's active effects.
- **Disabled game canvas**: Players who turned off the game canvas still get the panel, showing their own character.
- **[Aura Effects](https://foundryvtt.com/packages/auraeffects)**: A token with an aura shows the aura once, not once more for the copy it applies to itself. Tokens inside someone else's aura show it once, even if they received it more than once.
- **Shadow of the Demon Lord**: Special durations such as "End of the Round" or "Next Attack Roll" are shown as the effect's duration.

---

## 🌐 Languages

🇬🇧 English · 🇩🇪 Deutsch · 🇫🇷 Français (thanks Kameleau)

---

## 📦 Installation

In Foundry, go to **Add-on Modules → Install Module** and paste this manifest URL:
```
https://github.com/nschoenwald/niks-effects-panel/releases/latest/download/module.json
```

Requires **Foundry VTT v14**. The last version for v13 is [14.3.0](https://github.com/nschoenwald/niks-effects-panel/releases/tag/14.3.0).

---

## Modules by Nik

### 🧩 Nik's Tweaks
* **[Nik's Foundry Tweaks](https://github.com/nschoenwald/niks-foundry-tweaks)** – System-independent quality-of-life tweaks and the shared settings dashboard of Nik's Tweaks modules.

### 🎲 D&D 5e Specific
* **[Nik's DnD5e Tweaks](https://github.com/nschoenwald/niks-dnd5e-tweaks)** – Consolidated collection of quality-of-life enhancements and combat automation tweaks for DnD5e.
* **[Nik's Give & Take](https://github.com/nschoenwald/niks-give-and-take)** – Players hand items and money to other characters and the party, and take them from the party's stash.

### ⚔️ Combat & Token Tools
* **[Nik's Action HUD](https://github.com/nschoenwald/niks-action-hud)** – Sleek, modern canvas-docked Action HUD for quick access to attacks, spells, inventory, and utility rolls.
* **[Nik's Effects Panel](https://github.com/nschoenwald/niks-effects-panel)** – Floating panel next to the sidebar that shows the selected token's active effects, to check, disable or remove them without opening the character sheet.
* **[Nik's Token Tags](https://github.com/nschoenwald/niks-token-tags)** – Automatically numbers duplicate combatant NPCs (A, B, C…) with color-coded letter overlays.
* **[Nik's Shared NPC Initiative](https://github.com/nschoenwald/niks-shared-npc-initiative)** – Groups NPCs of the same type in combat so they share a single initiative roll.
* **[Nik's Movement Control](https://github.com/nschoenwald/niks-movement-control)** – GM controls to toggle player movement and automatically restrict/allow movement on combat start and end.
* **[Nik's Token Motion](https://github.com/nschoenwald/niks-token-motion)** – Tokens hop square by square like miniatures, lift and set down like chess pieces, or glide smoothly, and long moves no longer crawl across the map.
* **[Nik's Tiny Change Logs](https://github.com/nschoenwald/niks-tiny-changelogs)** – Compact, single-line chat messages logging token HP and Temp HP changes.

### 🎨 Visuals & Display
* **[Nik's Dynamic Roll Area](https://github.com/nschoenwald/niks-dynamic-roll-area)** – Dynamically restricts Dice So Nice 3D dice rolling area to exclude the sidebar / chat log across all screen resolutions and window sizes.

### ⚙️ Utilities & System Management
* **[Nik's Settings Locks](https://github.com/nschoenwald/niks-settings-locks)** – Soft-lock and hard-lock client settings and keybindings across all connected players.
* **[Nik's Compendium Search Tweaks](https://github.com/nschoenwald/niks-compendium-search-tweaks)** – Configure which compendium packs are included or excluded from native sidebar search.
* **[Nik's Copy Environment](https://github.com/nschoenwald/niks-copy-environment)** – Copy the list of systems, modules, and versions, and export/import game and player settings.
* **[Nik's Show & Tell](https://github.com/nschoenwald/niks-show-and-tell)** – Share popout images to chat and paste image files directly into chat messages.
* **[Nik's Zoom / Pan Options](https://github.com/nschoenwald/niks-zoom-pan-options)** – Touchpad and scroll wheel pan/zoom controls and canvas navigation enhancements.
* **[Nik's Scene Transformations](https://github.com/nschoenwald/niks-scene-transformations)** – Rotate scenes or add playable space around them, with tokens, walls, lights, tiles and regions moved along so everything stays in place.
* **[Nik's Wall Height](https://github.com/nschoenwald/niks-wall-height)** – Give walls a bottom and top elevation, so tokens, lights and sounds above or below a wall ignore it.
* **[Nik's Scene Defaults](https://github.com/nschoenwald/niks-scene-defaults)** – Set your own defaults for new scenes (grid, vision, fog, lighting, background and more), so you don't have to change them on every scene.

---

## 📜 License

MIT License. See [LICENSE](LICENSE).

Based on **[DFreds Effects Panel](https://github.com/DFreds/dfreds-effects-panel)** by Derek Fredrickson (DFreds), who created the original effects panel for Foundry VTT. Not affiliated with Foundry Gaming LLC.
