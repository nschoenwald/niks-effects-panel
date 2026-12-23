const DEMON_LORD_DURATIONS = {
    EndOfTheRound: "EffectsPanel.EndOfTheRound",
    NextAttackRoll: "EffectsPanel.NextAttackRoll",
    NextChallengeRoll: "EffectsPanel.NextChallengeRoll",
    NextD20Roll: "EffectsPanel.NextD20Roll",
    NextDamageRoll: "EffectsPanel.NextDamageRoll",
    RestComplete: "EffectsPanel.RestComplete",
    TurnEnd: "EffectsPanel.TurnEnd",
    TurnEndSource: "EffectsPanel.TurnEnd",
    TurnStart: "EffectsPanel.TurnStart",
    TurnStartSource: "EffectsPanel.TurnStart",
};

/**
 * The remaining duration as shown in the effect's details.
 * @param {ActiveEffect} effect
 * @returns {string}
 */
export function getTimeLabel(effect) {
    if (game.system.id === "demonlord") {
        const special = getDemonLordLabel(effect);
        if (special) return special;
    }

    // Foundry labels effects without a duration with its own, translated "None"
    const label = effect.duration?.label;
    const isNone = !label || label === "None" || label === game.i18n.localize("COMMON.None");
    return isNone ? game.i18n.localize("EffectsPanel.Unlimited") : label;
}

function getDemonLordLabel(effect) {
    const special = effect.flags?.demonlord?.specialDuration;
    if (!special || special === "None") return null;

    const key = DEMON_LORD_DURATIONS[special];
    if (!key) return special;
    const label = game.i18n.localize(key);
    return special.endsWith("Source") ? `${label} [${getSourceTokenName(effect)}]` : label;
}

function getSourceTokenName(effect) {
    const actorIndex = effect.origin?.indexOf(".Actor.") ?? -1;
    if (actorIndex < 0) return "";
    try {
        return fromUuidSync(effect.origin.substring(0, actorIndex))?.name ?? "";
    } catch {
        return "";
    }
}
