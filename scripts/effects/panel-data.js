import { PASSIVE_EFFECT_MODE } from "../constants.js";
import { SETTINGS, getSetting, hasRoleFor } from "../settings.js";
import {
    getActorEffects,
    getEffectName,
    getItemDescription,
    getParentItem,
    isExpired,
    isSuppressedByImmunity,
} from "./effects.js";
import { getTimeLabel } from "./duration.js";

const WHITE = 0xFFFFFF;

/**
 * Everything the template shows, as plain data. Its JSON is the signature that tells whether a render is needed.
 * @param {Actor|null} actor
 * @returns {object}
 */
export function buildPanelData(actor) {
    const iconSize = getSetting(SETTINGS.ICON_SIZE);
    const data = {
        actorUuid: actor?.uuid ?? null,
        temporaryEffects: [],
        passiveEffects: [],
        disabledTemporaryEffects: [],
        disabledPassiveEffects: [],
        canViewEffectsPanel: hasRoleFor(SETTINGS.VIEW_PERMISSION),
        canViewEffectDetails: hasRoleFor(SETTINGS.VIEW_DETAILS_PERMISSION),
        showDurationOverlays: getSetting(SETTINGS.SHOW_DURATION_OVERLAYS),
        separateTemporaryAndPassive: getSetting(SETTINGS.SEPARATE_TEMPORARY_AND_PASSIVE),
        iconSize,
        itemSize: iconSize + 8,
        badgeSize: Math.max(8, Math.round(iconSize * (15 / 42))),
    };
    if (!actor || !data.canViewEffectsPanel) return data;

    const showDisabled = getSetting(SETTINGS.SHOW_DISABLED_EFFECTS);
    const passiveMode = getSetting(SETTINGS.SHOW_PASSIVE_EFFECTS);

    for (const effect of getActorEffects(actor)) {
        // dnd5e hides some effects from the user, e.g. those of unidentified items from players
        if (effect.isConcealed) continue;

        const expired = isExpired(effect);
        const immune = isSuppressedByImmunity(effect, actor);
        // V14 also counts expired effects as suppressed, but those stay visible with the expired clock. Conditions
        // the creature is immune to stay visible too, marked with a shield
        if (effect.isSuppressed && !expired && !immune) continue;
        // Expired effects and immune conditions no longer apply, so they are grouped with the disabled ones. Immune
        // conditions are always shown: otherwise nothing tells that the condition was applied but has no effect
        const inactive = effect.disabled || expired || immune;
        if (inactive && !showDisabled && !immune) continue;
        if (!effect.isTemporary && !isPassiveShown(effect, passiveMode)) continue;

        const group = effect.isTemporary
            ? (inactive ? data.disabledTemporaryEffects : data.temporaryEffects)
            : (inactive ? data.disabledPassiveEffects : data.passiveEffects);
        group.push(toViewData(effect, { expired, immune }));
    }
    return data;
}

function isPassiveShown(effect, mode) {
    if (mode === PASSIVE_EFFECT_MODE.ALWAYS) return true;
    return mode === PASSIVE_EFFECT_MODE.ALWAYS_ICON && effect.showIcon === CONST.ACTIVE_EFFECT_SHOW_ICON.ALWAYS;
}

/**
 * The plain data the template needs for one effect, instead of cloning the whole document.
 * Descriptions are enriched later, when the effect's details are opened.
 */
function toViewData(effect, { expired, immune }) {
    const parentItem = getParentItem(effect);
    return {
        uuid: effect.uuid,
        name: getEffectName(effect),
        img: effect.img ?? "",
        // Only a real tint gets the overlay: V14 gives every effect a white tint, which changes nothing
        tint: getTintColor(effect),
        maskUrl: cssUrlPath(effect.img),
        isTemporary: effect.isTemporary,
        disabled: effect.disabled,
        expired,
        immune,
        overlay: !!effect.flags?.core?.overlay,
        timeLabel: getTimeLabel(effect),
        hasDescription: hasContent(effect.description),
        parentName: parentItem?.name ?? "",
        hasParentDescription: hasContent(getItemDescription(parentItem)),
        // Not shown, but an edited description must still change the signature
        stamp: `${effect._stats?.modifiedTime ?? ""}:${parentItem?._stats?.modifiedTime ?? ""}`,
    };
}

/** The effect's tint as a CSS color, or "" when it has none (white, which multiplies to no change). */
function getTintColor(effect) {
    const tint = effect.tint;
    return (!tint?.valid || Number(tint) === WHITE) ? "" : tint.css;
}

/**
 * Whether a description has anything to show. Editors leave markup such as `<p></p>` behind when a description is
 * cleared, which counts as empty.
 * @param {string} [html]
 * @returns {boolean}
 */
export function hasContent(html) {
    if (!html) return false;
    if (/<(img|video|iframe|table|hr)\b/i.test(html)) return true;
    return html.replace(/<[^>]*>/g, "").replace(/&nbsp;|\s/g, "").length > 0;
}

/**
 * Makes an image path safe inside the template's quoted CSS `url('…')`. The browser decodes Handlebars' `&#x27;`
 * back to `'` in the style attribute, so a file name such as "Hunter's Mark.webp" would end the CSS string.
 * @param {string} [path]
 * @returns {string}
 */
export function cssUrlPath(path) {
    return (path ?? "").replace(/['"\\]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
}
