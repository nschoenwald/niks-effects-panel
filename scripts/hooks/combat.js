import { getEffectsPanel } from "../utils/gets.js";

export const CombatHooks = {
    listen: () => {
        // Only duration labels depend on combat, and only temporary effects have them. Joining, leaving and a changed
        // initiative count too: durations are measured from the creature's combatant and the turn order.
        const handleCombatChange = () => {
            const panel = getEffectsPanel();
            if (panel?.showsTemporaryEffects) panel.refreshDurations();
        };

        for (const hook of ["updateCombat", "deleteCombat", "createCombatant", "updateCombatant", "deleteCombatant"]) {
            Hooks.on(hook, handleCombatChange);
        }
    },
};
