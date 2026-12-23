import { SETTINGS, getSetting, hasRoleFor } from "../settings.js";
import { performClickBehavior } from "../effects/actions.js";
import { findEffect, getActorEffects } from "../effects/effects.js";
import { buildPanelData } from "../effects/panel-data.js";
import { EffectDetails } from "./effect-details.js";
import { PanelPosition } from "./panel-position.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

export class EffectsPanelAppV2 extends HandlebarsApplicationMixin(ApplicationV2) {
    #position = new PanelPosition(this);
    #details = new EffectDetails(this);
    #resizeHandler = foundry.utils.debounce(() => this.#position.apply(), 200);
    #documentClickHandler = this.#onDocumentClick.bind(this);

    #showsTemporaryEffects = false;
    #durationsOutdated = false;
    #lastSignature = null;
    #renderingSignature = null;
    #renderedActorUuid = null;

    /** Renders the panel if something it shows has changed. Debounced, call it as often as needed. */
    refresh = foundry.utils.debounce(() => this.#refreshIfChanged(), 100);

    static DEFAULT_OPTIONS = {
        id: "effects-panel",
        window: {
            frame: false,
            positioned: false,
        },
    };

    static PARTS = {
        effectsPanel: {
            id: "content",
            template: "modules/niks-effects-panel/templates/effects-panel.hbs",
        },
    };

    /** The actor whose effects are shown: the selected token's, or the user's own character. */
    get actor() {
        return canvas.tokens?.controlled[0]?.actor ?? game.user?.character ?? null;
    }

    /**
     * Whether the panel shows temporary effects, whose duration labels depend on combat and world time.
     * @returns {boolean}
     */
    get showsTemporaryEffects() {
        return this.#showsTemporaryEffects;
    }

    /** The interface scale the panel is drawn with. */
    get scale() {
        return this.#position.scale;
    }

    /**
     * Whether a change to this actor can change what the panel shows: the shown actor itself, or the world actor of
     * a shown unlinked token (Foundry updates the token's synthetic actor from it without calling hooks for it).
     * Other unlinked tokens of the same world actor share its id, so ids alone are not enough.
     * @param {Actor|null|undefined} actor
     * @returns {boolean}
     */
    isShownActor(actor) {
        const shown = this.actor;
        if (!actor || !shown) return false;
        if (actor === shown || actor.uuid === shown.uuid) return true;
        return shown.isToken && actor === shown.token?.baseActor;
    }

    /**
     * Refreshes after a change in combat. On turn changes Foundry only recalculates durations on the active GM's
     * client, so the panel does it for the effects it shows.
     */
    refreshDurations() {
        this.#durationsOutdated = true;
        this.refresh();
    }

    hideInfo() {
        this.#details.hide();
    }

    /**
     * Moves the keyboard focus to the first effect.
     * @returns {boolean} Whether there was one
     */
    focusFirstEffect() {
        const icon = this.element?.querySelector(".effect-icon-container");
        icon?.focus();
        return !!icon;
    }

    // Rendering

    /**
     * Many hooks fire for changes that don't touch the panel (hit points, other tokens of the same actor), and every
     * render rebuilds the open effect details.
     */
    #refreshIfChanged() {
        if (!this.rendered) return;
        if (JSON.stringify(this.#buildContext()) !== this.#lastSignature) this.render();
    }

    #buildContext() {
        const actor = this.actor;
        if (this.#durationsOutdated) {
            this.#durationsOutdated = false;
            for (const effect of getActorEffects(actor)) {
                if (effect.isTemporary) effect.updateDuration();
            }
        }
        const context = buildPanelData(actor);
        this.#showsTemporaryEffects = context.temporaryEffects.length > 0 || context.disabledTemporaryEffects.length > 0;
        return context;
    }

    async _prepareContext(_options) {
        const context = this.#buildContext();
        this.#renderingSignature = JSON.stringify(context);
        return context;
    }

    /**
     * Inserts the panel next to the sidebar, so it follows the sidebar, the camera dock and the UI scale.
     */
    _insertElement(element) {
        const existing = document.getElementById(element.id);
        if (existing) {
            existing.replaceWith(element);
            return;
        }
        const column = document.getElementById("ui-right-column-1") ?? document.body;
        column.append(element);
    }

    async _onFirstRender(context, options) {
        await super._onFirstRender(context, options);

        // The root element survives re-renders, so these delegated listeners are bound once
        const listeners = {
            click: this.#onClick,
            dblclick: this.#onDoubleClick,
            contextmenu: this.#onRightClick,
            keydown: this.#onKeyDown,
            mousedown: this.#onMouseDown,
            pointerdown: this.#onPointerDown,
        };
        for (const [type, listener] of Object.entries(listeners)) {
            this.element.addEventListener(type, listener.bind(this));
        }
        window.addEventListener("resize", this.#resizeHandler);
        document.addEventListener("click", this.#documentClickHandler);
    }

    async _preRender(context, options) {
        await super._preRender(context, options);
        this.#details.saveState();
    }

    async _onRender(context, options) {
        await super._onRender(context, options);
        this.#lastSignature = this.#renderingSignature;
        if (context.actorUuid !== this.#renderedActorUuid) this.#details.hide();
        this.#renderedActorUuid = context.actorUuid;
        this.#position.apply();
        this.#details.restoreState();
    }

    _onClose(options) {
        super._onClose(options);
        this.#details.hide();
        this.#position.stopDrag();
        window.removeEventListener("resize", this.#resizeHandler);
        document.removeEventListener("click", this.#documentClickHandler);
    }

    // Interaction

    /** The uuid of the effect whose icon an event happened on, or null (e.g. inside the details). */
    #getEffectUuid(event) {
        const icon = event.target.closest(".effect-icon-container");
        return icon?.closest(".effect-item")?.dataset.effectUuid ?? null;
    }

    #onPointerDown(event) {
        if (this.#getEffectUuid(event)) this.#position.startDrag(event);
    }

    /**
     * Icons only take the focus from the keyboard. Otherwise Space, which pauses the game, would open the details
     * of the effect that was clicked last.
     */
    #onMouseDown(event) {
        if (!this.#getEffectUuid(event)) return;
        event.preventDefault();
        document.activeElement?.blur();
    }

    #onClick(event) {
        if (this.#position.consumeDragClick()) return;
        // The second click of a double-click
        if (event.detail > 1) return;
        const uuid = this.#getEffectUuid(event);
        if (uuid) this.#details.toggle(uuid, { delay: true });
    }

    #onDocumentClick(event) {
        if (event.target && !this.element?.contains(event.target)) this.#details.hide();
    }

    /**
     * Keys used here must not reach Foundry's keybindings: Space pauses the game, Tab selects the next token and
     * Escape opens the menu.
     */
    #onKeyDown(event) {
        const uuid = this.#getEffectUuid(event);
        if (!uuid) return;

        switch (event.key) {
            case "Enter":
            case " ":
                event.preventDefault();
                if (!event.repeat) this.#details.toggle(uuid);
                break;
            case "Escape":
                if (!this.#details.hide()) event.target.blur();
                break;
            case "Tab":
                break;
            default:
                return;
        }
        event.stopPropagation();
    }

    async #onRightClick(event) {
        const uuid = this.#getEffectUuid(event);
        if (!uuid) return;
        event.preventDefault();
        await this.#performAction(event, uuid,
            event.shiftKey ? SETTINGS.SHIFT_RIGHT_CLICK_BEHAVIOR : SETTINGS.RIGHT_CLICK_BEHAVIOR);
    }

    async #onDoubleClick(event) {
        const uuid = this.#getEffectUuid(event);
        if (!uuid) return;

        if (event.shiftKey) {
            if (!hasRoleFor(SETTINGS.VIEW_DETAILS_PERMISSION)) return;
            this.#details.hide();
            findEffect(this.actor, uuid)?.sheet?.render({ force: true });
            return;
        }
        await this.#performAction(event, uuid, SETTINGS.DOUBLE_CLICK_BEHAVIOR);
    }

    async #performAction(event, uuid, behaviorSetting) {
        if (!hasRoleFor(SETTINGS.ALLOW_CLICK_ACTIONS)) return;
        const effect = findEffect(this.actor, uuid);
        if (!effect) return;
        this.#details.hide();
        await performClickBehavior(effect, getSetting(behaviorSetting), { x: event.clientX, y: event.clientY });
    }
}
