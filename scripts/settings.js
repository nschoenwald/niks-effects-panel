import { MODULE_ID, CLICK_BEHAVIOR, PASSIVE_EFFECT_MODE, ROLE_NONE } from "./constants.js";
import { getEffectsPanel } from "./utils/gets.js";

/**
 * Setting keys. The strings are what is stored in the world and on each client: never change them.
 */
export const SETTINGS = {
    SHOW_DISABLED_EFFECTS: "showDisabledEffects",
    SHOW_PASSIVE_EFFECTS: "showPassiveEffects",
    SHOW_DURATION_OVERLAYS: "showDurationOverlays",
    SEPARATE_TEMPORARY_AND_PASSIVE: "separateTemporaryAndPassive",
    ICON_SIZE: "iconSize",
    DOUBLE_CLICK_BEHAVIOR: "doubleClickBehavior",
    RIGHT_CLICK_BEHAVIOR: "rightClickBehavior",
    SHIFT_RIGHT_CLICK_BEHAVIOR: "shiftRightClickBehavior",
    ALLOW_CLICK_ACTIONS: "allowRightClick",
    VIEW_PERMISSION: "viewPermission",
    VIEW_DETAILS_PERMISSION: "viewDetailsPermission",
};

/** @param {string} key  One of SETTINGS */
export function getSetting(key) {
    return game.settings.get(MODULE_ID, key);
}

/**
 * Whether the user's role reaches the minimum role stored in a permission setting.
 * @param {string} key  One of the permission SETTINGS
 */
export function hasRoleFor(key) {
    return game.user.role >= getSetting(key);
}

/** Called in "init", before translations are loaded: names, hints and choices are keys that Foundry localizes. */
export function registerSettings() {
    const userRoles = {
        [CONST.USER_ROLES.PLAYER]: "EffectsPanel.SettingPlayer",
        [CONST.USER_ROLES.TRUSTED]: "EffectsPanel.SettingTrustedPlayer",
        [CONST.USER_ROLES.ASSISTANT]: "EffectsPanel.SettingAssistantGM",
        [CONST.USER_ROLES.GAMEMASTER]: "EffectsPanel.SettingGameMaster",
        [ROLE_NONE]: "EffectsPanel.SettingNone",
    };
    const clickBehaviors = {
        [CLICK_BEHAVIOR.DIALOG]: "EffectsPanel.SettingDialog",
        [CLICK_BEHAVIOR.DELETE]: "EffectsPanel.SettingDelete",
        [CLICK_BEHAVIOR.DISABLE]: "EffectsPanel.SettingDisable",
    };
    const passiveEffectModes = {
        [PASSIVE_EFFECT_MODE.NEVER]: "EffectsPanel.SettingPassiveModeNever",
        [PASSIVE_EFFECT_MODE.ALWAYS_ICON]: "EffectsPanel.SettingPassiveModeAlwaysIcon",
        [PASSIVE_EFFECT_MODE.ALWAYS]: "EffectsPanel.SettingPassiveModeAlways",
    };
    const onChange = () => getEffectsPanel()?.refresh();

    /** Name and hint follow from `label`: `EffectsPanel.<label>` and `EffectsPanel.<label>Hint` */
    const register = (key, label, data) => game.settings.register(MODULE_ID, key, {
        name: `EffectsPanel.${label}`,
        hint: `EffectsPanel.${label}Hint`,
        scope: "client",
        config: true,
        ...data,
    });
    const toggle = { type: Boolean, default: true, onChange };
    const click = { type: String, choices: clickBehaviors };
    const permission = { scope: "world", type: Number, default: CONST.USER_ROLES.PLAYER, choices: userRoles, onChange };

    register(SETTINGS.SHOW_DISABLED_EFFECTS, "SettingShowDisabledEffects", toggle);
    register(SETTINGS.SHOW_PASSIVE_EFFECTS, "SettingShowPassiveEffects", {
        type: String,
        choices: passiveEffectModes,
        default: PASSIVE_EFFECT_MODE.ALWAYS_ICON,
        onChange,
    });
    register(SETTINGS.SHOW_DURATION_OVERLAYS, "SettingShowDurationOverlays", toggle);
    register(SETTINGS.SEPARATE_TEMPORARY_AND_PASSIVE, "SettingSeparateTemporaryAndPassive", toggle);
    register(SETTINGS.ICON_SIZE, "SettingIconSize", {
        type: new foundry.data.fields.NumberField({ min: 16, max: 100, step: 1, initial: 42 }),
        onChange,
    });
    register(SETTINGS.DOUBLE_CLICK_BEHAVIOR, "SettingDoubleClickBehavior", { ...click, default: CLICK_BEHAVIOR.DISABLE });
    register(SETTINGS.RIGHT_CLICK_BEHAVIOR, "SettingRightClickBehavior", { ...click, default: CLICK_BEHAVIOR.DIALOG });
    register(SETTINGS.SHIFT_RIGHT_CLICK_BEHAVIOR, "SettingShiftRightClickBehavior", {
        ...click,
        default: CLICK_BEHAVIOR.DELETE,
    });
    register(SETTINGS.ALLOW_CLICK_ACTIONS, "SettingAllowRightClick", permission);
    register(SETTINGS.VIEW_PERMISSION, "SettingViewPermission", permission);
    register(SETTINGS.VIEW_DETAILS_PERMISSION, "SettingViewDetailsPermission", permission);
}

/** Unassigned by default: Foundry uses Tab to cycle tokens, so the panel needs a key of its own to be reached. */
export function registerKeybindings() {
    game.keybindings.register(MODULE_ID, "focusPanel", {
        name: "EffectsPanel.KeybindingFocus",
        hint: "EffectsPanel.KeybindingFocusHint",
        editable: [],
        onDown: () => getEffectsPanel()?.focusFirstEffect() ?? false,
    });
}
