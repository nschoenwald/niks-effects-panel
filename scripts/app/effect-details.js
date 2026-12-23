import { findEffect, getItemDescription, getParentItem } from "../effects/effects.js";
import { SCREEN_MARGIN } from "./panel-position.js";

/** How long a click waits for a second one, so that a double-click doesn't flash the details */
const DOUBLE_CLICK_DELAY = 200;

/**
 * The details overlay of the effects: at most one is open. It survives renders, which rebuild its element.
 */
export class EffectDetails {
    #app;
    #openUuid = null;
    #openTimer = null;
    #scrollTop = null;
    /** The enriched description that is shown: `{key, stamp, html}`. Only reused when a render rebuilds it. */
    #description = null;

    /** @param {EffectsPanelAppV2} app */
    constructor(app) {
        this.#app = app;
    }

    #getItemElement(uuid) {
        return this.#app.element?.querySelector(`.effect-item[data-effect-uuid="${CSS.escape(uuid)}"]`) ?? null;
    }

    /**
     * Opens an effect's details, or closes them if they are open.
     * @param {string} uuid
     * @param {object} [options]
     * @param {boolean} [options.delay]  Wait for a possible double-click before opening
     */
    toggle(uuid, { delay = false } = {}) {
        const wasOpen = this.#openUuid === uuid;
        this.hide();
        if (wasOpen) return;
        if (delay) this.#openTimer = setTimeout(() => this.#show(uuid), DOUBLE_CLICK_DELAY);
        else this.#show(uuid);
    }

    /** Closes the details, and cancels details that are about to open. Returns whether any were open. */
    hide() {
        const wasOpen = !!this.#openUuid;
        clearTimeout(this.#openTimer);
        this.#openTimer = null;
        this.#openUuid = null;
        for (const info of this.#app.element?.querySelectorAll(".effect-info.visible") ?? []) {
            info.classList.remove("visible");
        }
        return wasOpen;
    }

    /** Before a render: remember the reader's place in a long description. */
    saveState() {
        this.#scrollTop = this.#app.element?.querySelector(".effect-info.visible")?.scrollTop ?? null;
    }

    /** After a render: open the details again if their effect is still shown. */
    restoreState() {
        const scrollTop = this.#scrollTop;
        this.#scrollTop = null;
        if (this.#openUuid) this.#show(this.#openUuid, { scrollTop, reuse: true });
    }

    async #show(uuid, { scrollTop = null, reuse = false } = {}) {
        this.hide();
        const item = this.#getItemElement(uuid);
        const info = item?.querySelector(".effect-info");
        if (!info) return;

        info.classList.add("visible");
        this.#openUuid = uuid;
        this.#fit(info);

        const container = info.querySelector(".effect-description");
        const effect = container && findEffect(this.#app.actor, uuid);
        if (!effect) return;
        const html = await this.#getDescription(effect, container.dataset.source, reuse);
        // Another render or another effect may have replaced it while the description was prepared
        if (!container.isConnected) return;
        container.innerHTML = html;
        if (!info.classList.contains("visible")) return;
        this.#fit(info);
        if (scrollTop) info.scrollTop = scrollTop;
    }

    /** Moves the overlay up when it would run past the bottom of the screen. */
    #fit(info) {
        info.style.top = "";
        const rect = info.getBoundingClientRect();
        const overflow = rect.bottom - (window.innerHeight - SCREEN_MARGIN);
        if (overflow <= 0) return;
        const shift = Math.min(overflow, Math.max(0, rect.top - SCREEN_MARGIN));
        info.style.top = `${-shift / this.#app.scale}px`;
    }

    async #getDescription(effect, source, reuse) {
        const item = source === "parent" ? getParentItem(effect) : null;
        const doc = item ?? effect;
        const raw = item ? getItemDescription(item) : effect.description;

        const key = `${effect.uuid}:${source}`;
        const stamp = `${doc._stats?.modifiedTime}:${raw}`;
        const shown = this.#description;
        if (reuse && shown?.key === key && shown.stamp === stamp) return shown.html;

        // Not every system gives effects roll data of their own
        const rollData = () => doc.getRollData?.() ?? this.#app.actor?.getRollData?.() ?? {};
        const { TextEditor } = foundry.applications.ux;
        const html = await TextEditor.implementation.enrichHTML(game.i18n.localize(raw ?? ""), {
            relativeTo: doc,
            rollData: rollData(),
        });
        this.#description = { key, stamp, html };
        return html;
    }
}
