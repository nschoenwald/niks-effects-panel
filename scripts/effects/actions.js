import { CLICK_BEHAVIOR } from "../constants.js";
import { getEffectName, isExpired, isItemEffect, isStatusEffect } from "./effects.js";

const DIALOG_WIDTH = 300;
/** A third button needs more room */
const WIDE_DIALOG_WIDTH = 360;

/**
 * Does what a click behavior setting says to an effect, as far as that is possible for it: effects of items are never
 * deleted, conditions and concentration are never disabled.
 * @param {ActiveEffect} effect
 * @param {string} behavior  One of CLICK_BEHAVIOR
 * @param {{x: number, y: number}} position  Where the user clicked, dialogs open next to it
 */
export async function performClickBehavior(effect, behavior, position) {
    switch (behavior) {
        case CLICK_BEHAVIOR.DIALOG:
            return openActionsDialog(effect, position);
        case CLICK_BEHAVIOR.DELETE:
            if (!isItemEffect(effect)) return deleteEffect(effect);
            ui.notifications.info("EffectsPanel.ItemEffectProtected", { localize: true });
            return toggleEffect(effect);
        case CLICK_BEHAVIOR.DISABLE:
            if (canToggle(effect)) return toggleEffect(effect);
            // The user asked to disable it, so deleting it instead needs their consent
            return confirmDelete(effect, position);
    }
}

/** Conditions can only be deleted. A condition that is already disabled may still be enabled again. */
function canToggle(effect) {
    return effect.disabled || !isStatusEffect(effect);
}

async function openActionsDialog(effect, position) {
    const canRestart = isExpired(effect);

    // Only what is possible is offered. The default button (Enter) is never Delete unless that is all there is.
    const buttons = [];
    if (!isItemEffect(effect)) {
        buttons.push({
            action: "delete",
            label: "EffectsPanel.Delete",
            icon: "fa-solid fa-trash",
            callback: () => deleteEffect(effect),
        });
    }
    if (canToggle(effect)) {
        // Decided now: the button must do what it says, even if someone else toggles the effect in the meantime
        const disabled = !effect.disabled;
        buttons.push({
            action: "disable",
            label: disabled ? "EffectsPanel.Disable" : "EffectsPanel.Enable",
            icon: disabled ? "fa-solid fa-xmark" : "fa-solid fa-check",
            default: !canRestart,
            callback: () => toggleEffect(effect, disabled),
        });
    }
    if (canRestart) {
        buttons.push({
            action: "restart",
            label: "EffectsPanel.Restart",
            icon: "fa-solid fa-arrow-rotate-right",
            default: true,
            callback: () => restartDuration(effect),
        });
    }

    const width = buttons.length > 2 ? WIDE_DIALOG_WIDTH : DIALOG_WIDTH;
    await foundry.applications.api.DialogV2.wait({
        ...dialogOptions(effect, "EffectsPanel.EffectActionsContent", position, width),
        buttons,
    });
}

async function confirmDelete(effect, position) {
    // "No" is the default button of a confirmation, so Enter doesn't delete
    const confirmed = await foundry.applications.api.DialogV2.confirm({
        ...dialogOptions(effect, "EffectsPanel.ConfirmDeleteContent", position, WIDE_DIALOG_WIDTH),
        yes: { label: "EffectsPanel.Delete", icon: "fa-solid fa-trash" },
        no: { label: "COMMON.Cancel" },
    });
    if (confirmed) await deleteEffect(effect);
}

function dialogOptions(effect, contentKey, { x, y }, width) {
    const content = game.i18n.format(contentKey, { effect: foundry.utils.escapeHTML(getEffectName(effect)) });
    return {
        window: { title: "EffectsPanel.EffectActions", controls: [] },
        position: { width, top: y + 20, left: x - width - 42 },
        content: `<p>${content}</p>`,
    };
}

/** The effect as it is now, or null if it was removed, e.g. while a dialog was open. */
function getCurrent(effect) {
    return effect.parent?.effects?.get(effect.id) ?? null;
}

async function deleteEffect(effect) {
    await getCurrent(effect)?.delete();
}

async function toggleEffect(effect, disabled = !effect.disabled) {
    await getCurrent(effect)?.update({ disabled });
}

/**
 * Start an expired effect's duration over from now. Foundry measures the remaining duration from the effect's
 * start, so a new start (current time, combat, round and turn) gives it its original duration back. Clearing
 * `duration.expired` makes it active again, and the update registers it for expiry tracking once more.
 */
async function restartDuration(effect) {
    const start = effect.constructor.getEffectStart();
    await getCurrent(effect)?.update({ start, "duration.expired": false });
}
