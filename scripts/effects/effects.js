import { deduplicateAuraEffects } from "./auras.js";

/*
 * Reading effects: which ones an actor has, what they belong to and what they are. Nothing here changes documents.
 */

/**
 * All effects that apply to an actor, including those of its items.
 * @param {Actor|null} actor
 * @returns {ActiveEffect[]}
 */
export function getActorEffects(actor) {
    return actor ? deduplicateAuraEffects(Array.from(actor.allApplicableEffects()), actor) : [];
}

/**
 * Effects are identified by uuid: copies of an item keep the ids of its effects, so an actor with two of the same
 * magic item has two effects with the same id.
 * @param {Actor|null} actor
 * @param {string} uuid
 * @returns {ActiveEffect|null}
 */
export function findEffect(actor, uuid) {
    return getActorEffects(actor).find((effect) => effect.uuid === uuid) ?? null;
}

export function getEffectName(effect) {
    return effect.name || game.i18n.localize("EffectsPanel.UnknownEffect");
}

export function isExpired(effect) {
    return effect.duration?.expired === true;
}

export function isItemEffect(effect) {
    return effect.parent instanceof Item;
}

/**
 * Conditions and concentration: effects on the actor that carry a registered status effect.
 * Concentration counts because the dnd5e concentration effect carries the "concentrating" status.
 * Item effects are excluded, since they can't be deleted and toggling is their only option.
 */
export function isStatusEffect(effect) {
    if (isItemEffect(effect) || !effect.statuses?.size) return false;
    return Object.values(CONFIG.statusEffects).some((status) => effect.statuses.has(status.id));
}

/**
 * Whether an effect is suppressed because the creature is immune to its condition. D&D 5e (`system.traits.ci`)
 * keeps such a condition on the actor but suppresses it. Other systems have no condition immunities, so this is
 * always false there.
 * @param {ActiveEffect} effect
 * @param {Actor} actor
 * @returns {boolean}
 */
export function isSuppressedByImmunity(effect, actor) {
    if (!effect.isSuppressed || isExpired(effect) || !effect.statuses?.size) return false;
    const immunities = actor.system?.traits?.ci?.value;
    return (immunities instanceof Set) && [...effect.statuses].some((status) => immunities.has(status));
}

/**
 * The item an effect belongs to: the item it sits on, or for effects applied to the actor (spells, features,
 * concentration) the item it was applied from. dnd5e records that in `system.origin`; `effect.origin` is the
 * generic fallback. Items of other actors only count if the user may observe them, so an NPC's feature
 * descriptions stay hidden from players.
 * @param {ActiveEffect} effect
 * @returns {Item|null}
 */
export function getParentItem(effect) {
    if (isItemEffect(effect)) return effect.parent;

    const origin = effect.system?.origin ?? {};
    for (const uuid of [origin.item, origin.activity, effect.origin]) {
        const item = resolveItem(uuid, effect);
        if (!item) continue;
        if (item.actor === effect.parent) return item;
        return item.testUserPermission(game.user, "OBSERVER") ? item : null;
    }
    return null;
}

function resolveItem(uuid, effect) {
    if (!uuid) return null;
    let doc;
    try {
        doc = fromUuidSync(uuid, { relative: effect, strict: false });
    } catch {
        return null;
    }
    if (!doc || doc instanceof Item) return doc ?? null;
    // An activity, or an effect on an item (e.g. the concentration effect's own origin)
    const item = doc.item ?? doc.parent;
    return item instanceof Item ? item : null;
}

/**
 * The item description the user may read. dnd5e's `embeddedDescriptionKeyPath` points players to the unidentified
 * description while an item isn't identified.
 * @param {Item|null} item
 * @returns {string}
 */
export function getItemDescription(item) {
    if (!item?.system) return "";
    const path = item.system.embeddedDescriptionKeyPath || "description.value";
    const description = foundry.utils.getProperty(item.system, path);
    return typeof description === "string" ? description : "";
}
