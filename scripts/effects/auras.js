/*
 * Support for the Aura Effects module (`auraeffects`): a source aura is an effect of the type "auraeffects.aura",
 * the copies it applies to creatures carry the source's uuid in `flags.auraeffects.fromAura`.
 */

/**
 * Leaves out the copy an aura applies to its own creature, and repeated copies of one aura.
 * @param {ActiveEffect[]} effects
 * @param {Actor} actor
 * @returns {ActiveEffect[]}
 */
export function deduplicateAuraEffects(effects, actor) {
    const ownAuraUuids = new Set(effects.filter((e) => e.type === "auraeffects.aura").map((e) => e.uuid));
    const seen = new Set();

    return effects.filter((effect) => {
        const sourceUuid = getAuraSourceUuid(effect);
        if (!sourceUuid) return true;
        if (ownAuraUuids.has(sourceUuid) || isFromActor(sourceUuid, actor)) return false;
        if (seen.has(sourceUuid)) return false;
        seen.add(sourceUuid);
        return true;
    });
}

function getAuraSourceUuid(effect) {
    // getFlag throws when the Aura Effects module is not active
    const fromAura = effect.flags?.auraeffects?.fromAura;
    if (!fromAura) return null;
    // Old copies only have `true`, with the source as their origin
    return typeof fromAura === "string" ? fromAura : (effect.origin || null);
}

function isFromActor(sourceUuid, actor) {
    if (actor.uuid && sourceUuid.startsWith(actor.uuid)) return true;
    if (actor.token?.uuid && sourceUuid.startsWith(actor.token.uuid)) return true;

    let source;
    try {
        source = fromUuidSync(sourceUuid);
    } catch {
        return false;
    }
    const parent = source?.parent;
    const sourceActor = source?.actor ?? (parent instanceof Actor ? parent : parent?.actor);
    return !!sourceActor && (sourceActor === actor || sourceActor.uuid === actor.uuid);
}
