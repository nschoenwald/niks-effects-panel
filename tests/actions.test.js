import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { Effect, calls, reset } from "./foundry.js";
import { performClickBehavior } from "../scripts/effects/actions.js";

const at = { x: 500, y: 100 };
let actor;
beforeEach(() => { actor = reset(); });

const condition = () => new Effect({ id: "blinded", parent: actor, statuses: new Set(["blinded"]) });

test("disabling a condition asks before deleting it", async () => {
    const effect = condition();
    calls.confirmAnswer = false;
    await performClickBehavior(effect, "disable", at);
    assert.equal(calls.dialogs.length, 1);
    assert.equal(effect.deleted, false);

    calls.confirmAnswer = null; // Closed
    await performClickBehavior(effect, "disable", at);
    assert.equal(effect.deleted, false);

    calls.confirmAnswer = true;
    await performClickBehavior(effect, "disable", at);
    assert.equal(effect.deleted, true);
});

test("the delete behavior deletes right away", async () => {
    const effect = condition();
    await performClickBehavior(effect, "delete", at);
    assert.equal(calls.dialogs.length, 0);
    assert.equal(effect.deleted, true);
});

test("effects of items are toggled, never deleted", async () => {
    const effect = new Effect({ id: "e", parent: new Item({ id: "item", parent: actor }) });
    await performClickBehavior(effect, "delete", at);
    assert.equal(effect.deleted, false);
    assert.deepEqual(effect.updates, [{ disabled: true }]);
    assert.equal(calls.notifications.length, 1);
});

test("the dialog offers what is possible, and Delete is not its default", async () => {
    const actions = async (effect) => {
        await performClickBehavior(effect, "dialog", at);
        const { buttons } = calls.dialogs.at(-1);
        return [buttons.map((b) => b.action), buttons.find((b) => b.default)?.action];
    };
    const item = new Item({ id: "item", parent: actor });
    const expired = { duration: { expired: true } };
    assert.deepEqual(await actions(new Effect({ id: "a", parent: actor })), [["delete", "disable"], "disable"]);
    assert.deepEqual(await actions(new Effect({ id: "b", parent: item })), [["disable"], "disable"]);
    assert.deepEqual(await actions(condition()), [["delete"], undefined]);
    assert.deepEqual(await actions(new Effect({ id: "c", parent: actor, ...expired })),
        [["delete", "disable", "restart"], "restart"]);
});

test("a dialog button does what it says, and nothing if the effect is gone", async () => {
    const effect = new Effect({ id: "e", parent: actor });
    await performClickBehavior(effect, "dialog", at);
    const button = calls.dialogs[0].buttons.find((b) => b.action === "disable");
    effect.disabled = true; // By someone else, while the dialog is open
    await button.callback();
    assert.deepEqual(effect.updates, [{ disabled: true }]);

    await effect.delete();
    await button.callback();
    assert.equal(effect.updates.length, 1);
});
