/*
 * A small stand-in for the parts of Foundry the module uses. Import it before any module file.
 */

export const settings = {};
export const calls = { notifications: [], dialogs: [], confirmAnswer: true };
const documents = new Map();
const hooks = new Map();

const DEFAULT_SETTINGS = {
    showDisabledEffects: true,
    showPassiveEffects: "always",
    showDurationOverlays: true,
    separateTemporaryAndPassive: true,
    iconSize: 42,
    doubleClickBehavior: "disable",
    rightClickBehavior: "dialog",
    shiftRightClickBehavior: "delete",
    allowRightClick: 1,
    viewPermission: 1,
    viewDetailsPermission: 1,
};

class Doc {
    constructor(data) {
        Object.assign(this, { _stats: {}, flags: {} }, data);
        this.uuid ??= `${this.parent ? `${this.parent.uuid}.` : ""}${this.constructor.name}.${this.id}`;
        documents.set(this.uuid, this);
    }
}

globalThis.Item = class Item extends Doc {
    effects = new Map();
    system = { description: { value: "" } };
    observable = true;

    constructor(data) {
        super(data);
        Object.assign(this, data);
        this.parent?.items.push(this);
    }

    get actor() {
        return this.parent ?? null;
    }

    testUserPermission() {
        return this.observable;
    }
};

globalThis.Actor = class Actor extends Doc {
    effects = new Map();
    items = [];
    system = {};

    * allApplicableEffects() {
        yield* this.effects.values();
        for (const item of this.items) yield* item.effects.values();
    }
};

export class Effect extends Doc {
    updates = [];
    deleted = false;
    static getEffectStart = () => ({ time: 100 });

    constructor(data) {
        super({
            name: data.id, img: "icon.webp", description: "", disabled: false, isTemporary: false, isSuppressed: false,
            showIcon: 1, statuses: new Set(), system: {}, duration: { label: "None", expired: false }, ...data,
        });
        this.parent.effects.set(this.id, this);
    }

    async update(changes) {
        this.updates.push(changes);
        if ("disabled" in changes) this.disabled = changes.disabled;
    }

    async delete() {
        this.deleted = true;
        this.parent.effects.delete(this.id);
    }
}

class ApplicationV2 {
    rendered = false;
    renders = 0;
    async _onFirstRender() {}
    async _preRender() {}
    async _onRender() {}
    _onClose() {}

    async render() {
        const context = await this._prepareContext({});
        await this._preRender(context, {});
        this.rendered = true;
        this.renders++;
        await this._onRender(context, {});
        return this;
    }
}

const answerDialog = async (config, answer) => {
    calls.dialogs.push(config);
    return answer;
};

Object.assign(globalThis, {
    CONST: {
        USER_ROLES: { PLAYER: 1, TRUSTED: 2, ASSISTANT: 3, GAMEMASTER: 4 },
        ACTIVE_EFFECT_SHOW_ICON: { NEVER: 0, CONDITIONAL: 1, ALWAYS: 2 },
    },
    CONFIG: { statusEffects: [{ id: "blinded" }, { id: "concentrating" }] },
    Hooks: {
        on: (name, fn) => hooks.set(name, [...(hooks.get(name) ?? []), fn]),
        once: (name, fn) => hooks.set(name, [...(hooks.get(name) ?? []), fn]),
    },
    canvas: { tokens: { controlled: [] } },
    ui: { notifications: { info: (message) => calls.notifications.push(message) } },
    window: { addEventListener() {}, removeEventListener() {} },
    document: { addEventListener() {}, removeEventListener() {} },
    fromUuidSync: (uuid) => documents.get(uuid) ?? null,
    game: {
        user: { id: "me", role: 1, character: null, getFlag: () => undefined, setFlag: async () => {} },
        system: { id: "dnd5e" },
        i18n: {
            localize: (key) => key,
            format: (key, data) => `${key} ${JSON.stringify(data)}`,
        },
        modules: new Map([["niks-effects-panel", {}]]),
        settings: { get: (_module, key) => settings[key] },
    },
    foundry: {
        utils: {
            debounce: (fn) => fn,
            escapeHTML: (text) => text,
            getProperty: (object, path) => path.split(".").reduce((value, key) => value?.[key], object),
        },
        applications: {
            api: {
                ApplicationV2,
                HandlebarsApplicationMixin: (Base) => Base,
                DialogV2: {
                    wait: (config) => answerDialog(config, null),
                    confirm: (config) => answerDialog(config, calls.confirmAnswer),
                },
            },
        },
    },
});

export function callHook(name, ...args) {
    for (const fn of hooks.get(name) ?? []) fn(...args);
}

/** Back to a player who has a character without effects, with default settings (but all passive effects shown). */
export function reset() {
    documents.clear();
    Object.assign(settings, DEFAULT_SETTINGS);
    Object.assign(calls, { notifications: [], dialogs: [], confirmAnswer: true });
    game.system.id = "dnd5e";
    game.user.role = 1;
    game.user.character = new Actor({ id: "hero" });
    return game.user.character;
}
