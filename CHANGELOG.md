# Changelog

All notable changes to **Nik's Effects Panel (`niks-effects-panel`)** are documented in this file.

## [14.12.0] - 2026-12-23
### Added
- **Safer deleting**: Double-clicking a condition or concentration no longer deletes it right away. The panel now asks first, and <kbd>Enter</kbd> cancels. <kbd>Shift</kbd> + right-click still deletes without asking.
- **Keyboard**: New key assignment **Focus Effects Panel** in Foundry's Configure Controls (no key by default). It jumps to the first effect; <kbd>Tab</kbd>, <kbd>Enter</kbd>, <kbd>Space</kbd> and <kbd>Escape</kbd> then work inside the panel.

### Fixed
- **Two of the same item**: With two copies of an item, or items such as two different Belts of Giant Strength, clicking one effect could show or disable the effect of the other item.
- **Unidentified items** (D&D 5e): Players no longer see the effects or the real description of items that aren't identified yet.
- **Pausing the game**: Pressing <kbd>Space</kbd> after clicking an effect no longer opens or closes its details, and opening details with <kbd>Space</kbd> no longer pauses the game.
- **Durations in combat**: Players now see the current number of turns left after every turn, and after combatants join or leave. Before, it could stay at an old value.
- **Double-click**: The details no longer flash open during a double-click.
- **Moving the panel**: The panel no longer jumps back while you drag it if an effect changes at that moment.
- **Descriptions**: Dice rolls in effect descriptions that use the character's values now work.
- **Permissions**: Users who may not see effect details can no longer open the effect's sheet from the panel. A changed user role takes effect right away.

### Changed
- **Performance**: The panel does less work, and none at all for users who may not see it.

## [14.11.0] - 2026-12-18
### Added
- **Immune conditions** (D&D 5e): A condition applied to a creature that is immune to it no longer disappears from the panel. It is shown greyed out with a blue shield and a **Suppressed: Immune** tag, so you can see it was applied but has no effect.

## [14.10.4] - 2026-12-17
### Fixed
- **Effect icons**: An effect's icon no longer shows up empty (just the border and the clock badge) until the token is selected again.

### Changed
- **Foundry 14.371**: Needs Foundry 14.371 or newer.

## [14.10.3] - 2026-12-06
### Changed
- **French translation**: The last 2 strings were reviewed by Kameleau. Thank you!

## [14.10.2] - 2026-11-30
### Changed
- **Foundry 14.371**: Verified with Foundry 14.371. Nothing else changes.

## [14.10.1] - 2026-11-30
### Changed
- **French translation**: The last 3 strings were reviewed by Kameleau, including the updated Show Disabled and Expired Effects setting. Thank you!

## [14.10.0] - 2026-11-28
### Added
- **German translation**: The module is now available in German.
- **Long effect lists**: When a character has more effects than fit on the screen, the panel continues in a second column to the left instead of running off the bottom.

### Changed
- **Right-click dialog**:
  - The dialog now only shows the actions that are possible for the effect, and asks "What should happen to …?".
  - Pressing <kbd>Enter</kbd> in the dialog no longer deletes the effect. It disables or enables it, or restarts it if it has expired. Only for conditions and concentration, where deleting is the only choice, does <kbd>Enter</kbd> delete.
- **Effect details**:
  - An open description keeps its scroll position when the panel updates, e.g. when hit points change or the turn advances in combat.
  - Details no longer close when the GM deletes some other token.
- **Performance**: The panel only redraws when something it shows has actually changed. Hit point changes, or changes to other tokens of the same monster, no longer redraw it.

### Fixed
- The panel now also appears for players who have disabled the game canvas. It shows their own character's effects.
- Effect icons whose image file name contains an apostrophe (e.g. "Hunter's Mark.webp") now show up.

## [14.9.0] - 2026-11-25
### Changed
- **Effect Descriptions**:
  - Effects without a description of their own now also show the description of the spell or feature that applied them, e.g. Bless cast by an ally or your own concentration. Before, this only worked for effects that come with an item you carry.
  - Effects of items on other characters only show that item's description if you are allowed to see the item, so monster features stay hidden from players.
  - A description that was cleared in the editor and left empty no longer shows as an empty box.

## [14.8.0] - 2026-11-22
### Added
- **French translation**: The module is now available in French, reviewed by Kameleau. Thank you!

## [14.7.1] - 2026-11-21
### Changed
- **Performance**: The panel no longer redraws when a token moves, or when something changes in the world while it has no character to show.

## [14.7.0] - 2026-11-19
### Changed
- **Expired Effects**:
  - Expired effects now sit greyed out at the bottom of the panel together with disabled effects, since they no longer do anything. They keep the orange clock, and their details show an **Expired** tag.
  - The "Show Disabled Effects" setting is now called "Show Disabled and Expired Effects" and hides or shows both.

## [14.6.0] - 2026-11-13
### Added
- **Restart Expired Effects**:
  - Right-clicking an expired effect now also offers **Restart**. It starts the effect's duration over from now, so it works again for its full duration, without using the item again or editing the effect.

## [14.5.0] - 2026-11-09
### Changed
- **Conditions and Concentration**:
  - Conditions and concentration can no longer be disabled from the panel, only deleted. A click action set to disable deletes them instead, and the right-click dialog only offers to delete them.
  - Conditions that are already disabled can still be enabled again.

## [14.4.0] - 2026-10-28
### Removed
- **Foundry v13 Support**:
  - The module now requires Foundry v14. Foundry v13 users can keep using [14.3.0](https://github.com/nschoenwald/niks-effects-panel/releases/tag/14.3.0).
  - Removed the code that only existed to run on v13: the passive effect fallback, the round/turn duration labels outside of combat and the expired-clock workaround.
- **Code Cleanup**:
  - Removed unreachable code and unused styles.
  - Changing click or permission settings no longer redraws the panel when it isn't needed.

### Changed
- **Allow Click Actions**:
  - The "Allow Right-Click" setting is now called "Allow Click Actions" and also applies to double-click. Players below the chosen role can no longer delete or disable effects by double-clicking. Shift + double-click still opens the effect sheet.

### Fixed
- **Panel Without Aura Effects**:
  - Fixed the panel failing to show for tokens with effects when the Aura Effects module isn't active.
- **Expired Effects**:
  - Effects whose time has run out stay in the panel with the orange expired clock, instead of disappearing. You can now remove them from the panel.

## [14.3.0] - 2026-10-26
### Added
- **Effect Names on Hover**:
  - Hovering an effect icon shows the effect's name, so you can tell effects apart without opening them.
- **Keyboard Support**:
  - Effect icons can be reached with <kbd>Tab</kbd>. Press <kbd>Enter</kbd> or <kbd>Space</kbd> to open or close an effect's details.

### Changed
- **Panel Placement**:
  - The panel now sits in Foundry's own interface, right next to the sidebar. It moves along when the sidebar is opened or closed, when the camera dock is on the right, and when the UI is scaled, without any delay or animation.
  - Works with UI modules that change the sidebar's width.
  - If you use a UI scale other than 100%, your saved panel height may shift slightly once. Drag it back where you want it.
- **Effect Details**:
  - The "Temporary" and "Passive" tags are now translated like the rest of the panel.
  - Details that would run past the bottom of the screen now open further up, so they stay fully visible.
  - Effects without a description of their own only show "From …" when they come from an item that has a description.
- **Performance Improvements**:
  - Effect descriptions are only prepared when you open an effect's details, and are remembered until the effect changes. Before, every description was prepared again on every update.
  - Updating the panel no longer copies every effect.
  - The panel no longer updates on every combat turn or world time change when it shows no temporary effects.
  - The panel no longer updates whenever any token on the scene is hovered, moved or redrawn. It only updates when something changes for the token it shows.
  - Effect changes on other actors no longer update the panel.
  - The panel no longer looks up each effect's source every time it updates, and no longer saves its default position to your user data before you've moved it.
- **Effect Order**:
  - Temporary and passive effects keep the order they have on the actor.
- **Code Cleanup**:
  - Replaced the bundled drag library and jQuery with a few lines of plain code.
  - Permission settings are now stored as numbers. Existing worlds keep their settings.
  - Removed unused code, styles and translation strings left over from earlier versions.
  - The module's changelog is now linked from its package information.

### Fixed
- **Shift + Double-Click: Open Effect Sheet**:
  - Shift + double-clicking an effect now opens its sheet as described. Before, it did the same as a normal double-click.
- **Dragging the Panel**:
  - Releasing the mouse after dragging the panel no longer opens or closes the details of the effect under the cursor.
  - Fixed the panel saving its position several times per drag after it had updated a few times.
  - Fixed the panel jumping back to its old spot when dragged after the sidebar was opened or closed.
  - The panel can't be dragged past the bottom of the screen, also after the browser window was resized.
- **Durations**:
  - Effects without a duration now always show "Unlimited", also when Foundry is set to a language other than English.
  - Foundry v13: Effects that last a number of rounds or turns now show that duration outside of combat, instead of "Unlimited".
  - Foundry v13: Effects whose time has run out now get the orange expired clock.
- **Delete Dialog: Effect Names**:
  - Effects without a name are now called "Unknown Effect" in the dialog, instead of showing a raw translation key.
  - Effect names are shown as plain text in the dialog.
- **Shadow of the Demon Lord: Source Token Names**:
  - "Turn End" and "Turn Start" durations no longer show a wrong or empty token name when the effect's source can't be found.

## [14.2.0] - 2026-10-07
### Fixed
- **Aura Effects: Duplicate Icons**:
  - A token with a self-applying aura from the Aura Effects module no longer shows the aura twice. The copy applied to the token is hidden in favor of the aura itself.
  - Disabling or deleting the shown aura still updates the aura and everyone inside it, and Shift + double-click opens the full aura sheet.
  - Tokens that received the same aura more than once show it only once.

## [14.1.2] - 2026-07-26
### Added
- **Releases**:
  - New releases are now built and published automatically on GitHub.

## [14.0.8] - 2026-07-26
### Fixed
- **Deleted Tokens**:
  - Fixed the panel staying on screen after its token was deleted, until another token was selected.
  - The panel now also updates when tokens, actors, items, combats or a player's assigned character change.
  - An open effect description closes when its effect or token is removed.
  - Switching scenes no longer creates a second panel.

## [14.0.7]
### Added
- **Separate Temporary and Passive Effects**:
  - New setting to show or hide the line between temporary and passive effects.

### Changed
- **Disabled Effects: Clearer Look**:
  - Disabled effects are now greyed out with a subtle white stripe pattern, while keeping their frame, so the icon stays easy to recognize.

## [14.0.6]
### Fixed
- **Panel Above Windows**:
  - The panel no longer appears above character sheets and other windows. It is only raised while an effect description is open.

## [14.0.5]
### Fixed
- **Panel Off-Screen**:
  - The panel can no longer be dragged off the bottom of the screen.
  - A saved position is moved back on screen when the browser window is smaller than before.

## [14.0.4]
### Changed
- **Show Passive Effects: Three Options**:
  - The setting is now a dropdown:
    - **Never**: Passive effects are always hidden.
    - **If Always Visible** *(default)*: Shows passive effects whose "Show Icon?" is set to "Always" in Foundry v14. On v13, all passive effects are shown.
    - **Always**: All passive effects are shown.

### Removed
- **Translations**:
  - Removed the Italian, Spanish, Portuguese and Romanian translations.

## [14.0.3]
### Fixed
- **Effect Descriptions**:
  - Clicking outside the panel now closes the effect description.
  - The description now shows above HUD elements such as the dnd5e calendar.
- **Delete / Disable Dialog**:
  - The dialog now opens closer to the effect you clicked.

## [14.0.2]
### Fixed
- **Stability**:
  - Fixed errors that could break the panel while it was updating or being moved, including together with lib-wrapper.

## [14.0.1]
### Changed
- **Foundry v14 Support**:
  - Rebuilt for Foundry v14 on the new application framework.
  - The panel moves to the right place when the browser window is resized.
