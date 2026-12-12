import test from "node:test";
import assert from "node:assert/strict";
import { RUNWAY, crowdPeople, edgeAt, runwaySvg } from "../src/ui/runway.js";

function balanced(svg) {
  const stack = [];
  for (const [, closing, name, , self] of svg.matchAll(/<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g)) {
    if (self) continue;
    if (closing) assert.equal(stack.pop(), name);
    else stack.push(name);
  }
  assert.deepEqual(stack, []);
}

test("the runway svg is well formed, has no NaN, and its gradients resolve", () => {
  const svg = runwaySvg(3);
  balanced(svg);
  assert.ok(!/NaN|undefined|Infinity/.test(svg));
  const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, ref] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(ref), ref);
  assert.match(svg, /preserveAspectRatio="xMidYMax slice"/);
});

test("the catwalk edges widen towards the viewer", () => {
  const far = edgeAt(RUNWAY.top);
  const near = edgeAt(RUNWAY.h);
  assert.ok(near.right - near.left > far.right - far.left);
  assert.equal(edgeAt(0).left, RUNWAY.topL, "clamped above the far end");
});

test("nobody stands on the catwalk, there is a crowd, and some hold phones", () => {
  for (const seed of [1, 2, 9]) {
    const people = crowdPeople(seed);
    assert.ok(people.length > 40, `crowd of ${people.length}`);
    assert.ok(people.some((p) => p.phone));
    for (const p of people) {
      const e = edgeAt(p.y);
      assert.ok(p.x < e.left || p.x > e.right, `person at ${p.x},${p.y} is on the runway`);
      assert.ok(p.r > 4 && p.r < 30);
    }
  }
  assert.deepEqual(crowdPeople(4), crowdPeople(4));
});
