import test from "node:test";
import assert from "node:assert/strict";
import { CAMERAS } from "../js/cameras.js";

test("as quatro câmaras têm identificadores e vídeos únicos", () => {
  assert.equal(Object.keys(CAMERAS).length, 4);
  const codes = Object.values(CAMERAS).map(camera => camera.code);
  const videos = Object.values(CAMERAS).map(camera => camera.video);
  assert.equal(new Set(codes).size, 4);
  assert.equal(new Set(videos).size, 4);
  for (const camera of Object.values(CAMERAS)) {
    assert.match(camera.video, /^assets\/cameras\/pt-00[1-4]-[a-z-]+\.mp4$/);
  }
});

test("cada câmara mantém os dados necessários à interface", () => {
  for (const camera of Object.values(CAMERAS)) {
    assert.ok(camera.title);
    assert.ok(camera.short);
    assert.ok(camera.coords);
    assert.ok(Number.isFinite(camera.lat));
    assert.ok(Number.isFinite(camera.lng));
  }
});
