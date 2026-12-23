import { MODULE_ID, USER_FLAGS } from "../constants.js";

const DEFAULT_TOP = 12;
const DRAG_THRESHOLD = 10;
export const SCREEN_MARGIN = 8;

/**
 * The panel's vertical position: keeps it on the screen, lets the user drag it by its icons and remembers where.
 */
export class PanelPosition {
    #app;
    #drag = null;
    #suppressNextClick = false;
    /** Where the user dropped the panel in this session: known before the flag has made its way to the server */
    #droppedTop = null;
    #onMove = this.#onDragMove.bind(this);
    #onEnd = this.#onDragEnd.bind(this);

    /** @param {ApplicationV2} app */
    constructor(app) {
        this.#app = app;
    }

    get #element() {
        return this.#app.element;
    }

    /** The interface scale. Mouse positions are in screen pixels, `top` is in unscaled ones. */
    get scale() {
        const height = this.#element?.offsetHeight;
        if (!height) return 1;
        return this.#element.getBoundingClientRect().height / height || 1;
    }

    get #currentTop() {
        return parseFloat(this.#element?.style.top) || 0;
    }

    get #savedTop() {
        return this.#droppedTop ?? game.user.getFlag(MODULE_ID, USER_FLAGS.TOP_POSITION) ?? DEFAULT_TOP;
    }

    /** Puts the panel where it belongs: under the mouse during a drag, otherwise at its saved position. */
    apply() {
        this.#setTop(this.#drag?.dragging ? this.#currentTop : this.#savedTop);
    }

    #setTop(top) {
        const element = this.#element;
        if (!element) return;
        // A list taller than the screen wraps into more columns to the left, instead of running off the bottom.
        // The panel moves up first, so it only wraps once it no longer fits at all.
        const available = element.parentElement?.clientHeight || window.innerHeight;
        const container = element.querySelector(".effects-panel-container");
        if (container) container.style.maxHeight = `${Math.max(0, available - SCREEN_MARGIN)}px`;
        const maxTop = Math.max(0, available - element.offsetHeight);
        element.style.top = `${Math.min(Math.max(0, top), maxTop)}px`;
    }

    /** @param {PointerEvent} event  Pointer down on an effect icon */
    startDrag(event) {
        this.#suppressNextClick = false;
        if (event.button !== 0 || this.#drag) return;
        this.#drag = { startY: event.clientY, startTop: this.#currentTop, scale: this.scale, dragging: false };
        window.addEventListener("pointermove", this.#onMove);
        window.addEventListener("pointerup", this.#onEnd);
        window.addEventListener("pointercancel", this.#onEnd);
    }

    #onDragMove(event) {
        const drag = this.#drag;
        if (!drag) return;
        const deltaY = event.clientY - drag.startY;
        if (!drag.dragging && Math.abs(deltaY) < DRAG_THRESHOLD) return;

        drag.dragging = true;
        this.#element?.classList.add("dragging");
        this.#setTop(drag.startTop + deltaY / drag.scale);
    }

    #onDragEnd(event) {
        const dragged = this.#drag?.dragging;
        this.stopDrag();
        if (!dragged) return;
        if (event.type === "pointercancel") {
            this.apply();
            return;
        }
        // Releasing the mouse after a drag also fires a click, which must not open an effect's details
        this.#suppressNextClick = true;
        this.#droppedTop = Math.round(this.#currentTop);
        game.user.setFlag(MODULE_ID, USER_FLAGS.TOP_POSITION, this.#droppedTop);
    }

    stopDrag() {
        this.#drag = null;
        this.#element?.classList.remove("dragging");
        window.removeEventListener("pointermove", this.#onMove);
        window.removeEventListener("pointerup", this.#onEnd);
        window.removeEventListener("pointercancel", this.#onEnd);
    }

    /** Whether the click that just arrived is only the end of a drag. True once per drag. */
    consumeDragClick() {
        const suppressed = this.#suppressNextClick;
        this.#suppressNextClick = false;
        return suppressed;
    }
}
