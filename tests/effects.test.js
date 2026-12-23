import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { Effect, reset, settings } from "./foundry.js";
import { findEffect, getActorEffects, getItemDescription, getParentItem, isStatusEffect } from "../scripts/effects/effects.js";
import { getTimeLabel } from "../scripts/effects/duration.js";
import { buildPanelData, cssUrlPath, hasContent } from "../scripts/effects/panel-data.js";

let actor;
beforeEach(() => { actor = reset(); });

const names = (effects) => effects.map((e) => e.name);

test("effects of two copies of an item share their id and are still told apart", () => {
    const belts = ["a", "b"].map((id) => new Item({ id, name: id, parent: actor }));
    const [first, second] = belts.map((parent) => new Effect({ id: "same", parent }));
    assert.equal(findEffect(actor, first.uuid), first);
    assert.equal(findEffect(actor, second.uuid), second);
    const uuids = buildPanelData(actor).passiveEffects.map((e) => e.uuid);
    assert.equal(new Set(uuids).size, 2);
});

test("concealed effects are not shown", () => {
    new Effect({ id: "secret", parent: actor, isConcealed: true });
    new Effect({ id: "plain", parent: actor });
    assert.deepEqual(names(buildPanelData(actor).passiveEffects), ["plain"]);
});

test("an item's description follows the path the system allows the user to read", () => {
    const system = { description: { value: "cursed" }, unidentified: { description: "a ring" } };
    const item = new Item({ id: "ring", parent: actor, system });
    assert.equal(getItemDescription(item), "cursed");
    system.embeddedDescriptionKeyPath = "unidentified.description";
    assert.equal(getItemDescription(item), "a ring");
    assert.equal(getItemDescription(null), "");
});

test("nothing is collected for users who may not see the panel", () => {
    new Effect({ id: "plain", parent: actor });
    settings.viewPermission = 4;
    const data = buildPanelData(actor);
    assert.equal(data.canViewEffectsPanel, false);
    assert.deepEqual(data.passiveEffects, []);
});

test("effects are grouped by duration and by whether they apply", () => {
    actor.system = { traits: { ci: { value: new Set(["blinded"]) } } };
    new Effect({ id: "temporary", parent: actor, isTemporary: true });
    new Effect({ id: "passive", parent: actor });
    new Effect({ id: "off", parent: actor, disabled: true });
    new Effect({ id: "expired", parent: actor, isTemporary: true, isSuppressed: true, duration: { expired: true } });
    new Effect({ id: "immune", parent: actor, isSuppressed: true, statuses: new Set(["blinded"]) });
    new Effect({ id: "unattuned", parent: actor, isSuppressed: true });

    let data = buildPanelData(actor);
    assert.deepEqual(names(data.temporaryEffects), ["temporary"]);
    assert.deepEqual(names(data.passiveEffects), ["passive"]);
    assert.deepEqual(names(data.disabledTemporaryEffects), ["expired"]);
    assert.deepEqual(names(data.disabledPassiveEffects), ["off", "immune"]);

    settings.showDisabledEffects = false;
    data = buildPanelData(actor);
    assert.deepEqual(names(data.disabledTemporaryEffects), []);
    assert.deepEqual(names(data.disabledPassiveEffects), ["immune"]);
});

test("passive effects follow their setting", () => {
    new Effect({ id: "conditional", parent: actor });
    new Effect({ id: "always", parent: actor, showIcon: 2 });
    settings.showPassiveEffects = "alwaysIcon";
    assert.deepEqual(names(buildPanelData(actor).passiveEffects), ["always"]);
    settings.showPassiveEffects = "never";
    assert.deepEqual(names(buildPanelData(actor).passiveEffects), []);
});

test("an effect applied by an activity belongs to that activity's item, if the user may see it", () => {
    const npc = new Actor({ id: "npc" });
    const item = new Item({ id: "spell", parent: npc });
    const effect = new Effect({ id: "applied", parent: actor, system: { origin: { item: item.uuid } } });
    assert.equal(getParentItem(effect), item);
    item.observable = false;
    assert.equal(getParentItem(effect), null);
});

test("only effects on the actor with a registered status are conditions", () => {
    const statuses = new Set(["concentrating"]);
    const item = new Item({ id: "item", parent: actor });
    assert.equal(isStatusEffect(new Effect({ id: "a", parent: actor, statuses })), true);
    assert.equal(isStatusEffect(new Effect({ id: "b", parent: item, statuses })), false);
    assert.equal(isStatusEffect(new Effect({ id: "c", parent: actor, statuses: new Set(["custom"]) })), false);
});

test("auras: no copy on the source itself, one copy on others", () => {
    const paladin = new Actor({ id: "paladin" });
    const aura = new Effect({ id: "aura", parent: paladin, type: "auraeffects.aura" });
    const flags = { auraeffects: { fromAura: aura.uuid } };
    new Effect({ id: "own-copy", parent: paladin, flags });
    assert.deepEqual(names(getActorEffects(paladin)), ["aura"]);

    new Effect({ id: "copy1", parent: actor, flags });
    new Effect({ id: "copy2", parent: actor, flags: { auraeffects: { fromAura: true } }, origin: aura.uuid });
    assert.deepEqual(names(getActorEffects(actor)), ["copy1"]);
});

test("time labels", () => {
    const label = (data) => getTimeLabel({ duration: {}, flags: {}, ...data });
    assert.equal(label({ duration: { label: "2 rounds" } }), "2 rounds");
    assert.equal(label({ duration: { label: "None" } }), "EffectsPanel.Unlimited");
    game.system.id = "demonlord";
    const flags = (specialDuration) => ({ flags: { demonlord: { specialDuration } } });
    assert.equal(label(flags("NextD20Roll")), "EffectsPanel.NextD20Roll");
    assert.equal(label(flags("TurnEndSource")), "EffectsPanel.TurnEnd []");
    assert.equal(label(flags("Custom")), "Custom");
    assert.equal(label(flags("None")), "EffectsPanel.Unlimited");
});

test("empty markup has no content, image paths are safe in CSS", () => {
    assert.equal(hasContent("<p>&nbsp;</p>"), false);
    assert.equal(hasContent("<p>x</p>"), true);
    assert.equal(hasContent('<img src="a.webp">'), true);
    assert.equal(cssUrlPath("Hunter's Mark.webp"), "Hunter%27s Mark.webp");
});
