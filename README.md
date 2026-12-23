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
  - Conditions and concentration can't be disabled, only deleted. A double-click asks before it deletes them, and the dialog only offers to delete them.
- **Temporary and passive effects**: Temporary effects have square icons, passive effects round ones. A line between them keeps the two groups apart.
- **Disabled and expired effects**: Shown greyed out with a striped overlay at the bottom of the panel. Expired effects also get an orange clock and an **Expired** tag in their details. Both can be hidden in the settings.
- **Conditions a creature is immune to** (D&D 5e): The system keeps such a condition on the creature but switches it off. The panel shows it with the disabled effects, with a blue shield and a **Suppressed: Immune** tag, also when disabled effects are hidden.
- **Duration badges**: A small clock or infinity sign on each icon shows at a glance whether an effect runs out.
- **Stays next to the sidebar**: The panel follows the sidebar when it opens or closes, the camera dock and the UI scale. Drag it up or down to move it. Each player's position is remembered. If there are more effects than fit on the screen, the panel continues in another column to the left.
- **Unidentified items** (D&D 5e): Players see neither the effects nor the real description of an item that isn't identified yet.
- **Keyboard**: Assign a key to **Focus Effects Panel** in Foundry's **Configure Controls** to jump to the first effect. From there, <kbd>Tab</kbd> reaches the other effects, <kbd>Enter</kbd> or <kbd>Space</kbd> opens the details and <kbd>Escape</kbd> closes them.

---

## ⚙️ Settings

- **For each player**:
  - Icon size (16 to 100 px).
  - Whether to show disabled and expired effects, duration badges and the line between temporary and passive effects.
  - Which passive effects to show: **Never**, **If Always Visible** (respects the effect's "Show Icon?" setting) or **Always**.
  - What double-click, right-click and <kbd>Shift</kbd> + right-click do: open the dialog, delete or disable.
- **For GMs**: The minimum role needed to see the panel, to see effect details (including the effect's sheet) and to use right-click and double-click actions. Set any of them to **None** to turn the feature off for everyone.

---

## 🤝 Compatibility

- **Game systems**: Works with any system that uses Foundry's active effects.
- **Disabled game canvas**: Players who turned off the game canvas still get the panel, showing their own character.
- **[Aura Effects](https://foundryvtt.com/packages/auraeffects)**: A token with an aura never shows the copy it applies to itself. The aura itself is a passive effect, so whether it is shown depends on the **Show Passive Effects** setting. Tokens inside someone else's aura show it once, even if they received it more than once.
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

Requires **Foundry VTT 14.371** or newer. The last version for v13 is [14.3.0](https://github.com/nschoenwald/niks-effects-panel/releases/tag/14.3.0).

---

## Modules by Nik

All modules by Nik, with what they do: **[nschoenwald.github.io](https://nschoenwald.github.io/)**

---

## 📜 License

MIT License. See [LICENSE](LICENSE).

Based on **[DFreds Effects Panel](https://github.com/DFreds/dfreds-effects-panel)** by Derek Fredrickson (DFreds), who created the original effects panel for Foundry VTT. Not affiliated with Foundry Gaming LLC.
