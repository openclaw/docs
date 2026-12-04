import assert from "node:assert/strict";
import test from "node:test";
import { glimmRuntime } from "./glimm-runtime.mjs";

test("the published Glimm asset loads alone and exposes the native sweep API", async () => {
  const runtime = await import(`data:text/javascript;base64,${Buffer.from(glimmRuntime).toString("base64")}`);
  assert.equal(typeof runtime.createShader, "function");
  assert.equal(typeof runtime.playSweep, "function");
  assert.equal(typeof runtime.travelVector, "function");
});
