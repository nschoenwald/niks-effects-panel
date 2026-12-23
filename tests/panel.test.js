import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { Effect, callHook, reset } from "./foundry.js";
import { EffectsPanelAppV2 } from "../scripts/app/effects-panel-app-v2.js";
import { CombatHooks } from "../scripts/hooks/combat.js";
import { UserHooks } from "../scripts/hooks/user.js";

CombatHooks.listen();
UserHooks.listen();

let actor;
let panel;
beforeEach(() => {
    actor = reset();
    panel = new EffectsPanelAppV2();
    game.modules.get("niks-effects-panel").effectsPanel = panel;
});

const settled = () => new Promise((resolve) => setImmediate(resolve));

test("renders only when something shown has changed", async () => {
    const effect = new Effect({ id: "e", parent: actor });
    await panel.render();
    panel.refresh();
    await settled();
    assert.equal(panel.renders, 1);

    effect.name = "New name";
    panel.refresh();
    await settled();
    assert.equal(panel.renders, 2);
});

test("a turn change recalculates the durations shown, which Foundry only does for the GM", async () => {
    let turns = 3;
    const effect = new Effect({ id: "e", parent: actor, isTemporary: true, duration: { label: "3 turns" } });
    effect.updateDuration = () => { effect.duration.label = `${turns} turns`; };
    await panel.render();

    for (const hook of ["updateCombat", "createCombatant"]) {
        turns--;
        callHook(hook);
        await settled();
        assert.equal(effect.duration.label, `${turns} turns`);
    }
    assert.equal(panel.renders, 3);
});

test("a new role shows or hides the panel", async () => {
    game.user.role = 0;
    new Effect({ id: "e", parent: actor });
    await panel.render();
    game.user.role = 1;
    callHook("updateUser", { id: "someone-else" }, { role: 1 });
    await settled();
    assert.equal(panel.renders, 1);
    callHook("updateUser", game.user, { role: 1 });
    await settled();
    assert.equal(panel.renders, 2);
});

test("only the shown actor counts, not its siblings", () => {
    const base = new Actor({ id: "goblin" });
    const make = (n) => new Actor({ id: "goblin", uuid: `Scene.s.Token.${n}.Actor.goblin`, isToken: true, token: { baseActor: base } });
    const [shown, sibling] = [make(1), make(2)];
    canvas.tokens.controlled = [{ actor: shown }];
    assert.equal(panel.isShownActor(shown), true);
    assert.equal(panel.isShownActor(base), true);
    assert.equal(panel.isShownActor(sibling), false);
    assert.equal(panel.isShownActor(null), false);
    canvas.tokens.controlled = [];
});
