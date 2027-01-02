import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { kindLabel, projects } from "../src/lib/work.ts";

const root = path.resolve(process.env.PORTFOLIO_STATIC_DIR || "public");

function imageSize(bytes) {
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
  }
  assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
  assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
  for (let offset = 12; offset + 8 <= bytes.length;) {
    const type = bytes.toString("ascii", offset, offset + 4);
    const size = bytes.readUInt32LE(offset + 4);
    const start = offset + 8;
    if (type === "VP8X") return [bytes.readUIntLE(start + 4, 3) + 1, bytes.readUIntLE(start + 7, 3) + 1];
    if (type === "VP8L") {
      assert.equal(bytes[start], 0x2f);
      const bits = bytes.readUInt32LE(start + 1);
      return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1];
    }
    if (type === "VP8 ") return [bytes.readUInt16LE(start + 6) & 0x3fff, bytes.readUInt16LE(start + 8) & 0x3fff];
    offset = start + size + (size & 1);
  }
  assert.fail("Missing WebP image data");
}

for (const project of projects) {
  test(`${project.name} portfolio images`, async () => {
    for (const shot of [project.cover, ...project.shots]) {
      let file = root;
      for (const part of shot.src.split("/").filter(Boolean)) {
        assert.ok((await readdir(file)).includes(part), `Missing or incorrectly cased path: ${shot.src}`);
        file = path.join(file, part);
      }
      const bytes = await readFile(file);
      assert.deepEqual(imageSize(bytes), [shot.width, shot.height], shot.src);
    }
  });
}

test("Tutorials is a website demo in the Education sector", () => {
  const project = projects.find((item) => item.slug === "tutorials");
  assert.ok(project);
  assert.equal(kindLabel[project.kind], "Website Demo");
  assert.equal(project.category, "Education");
  assert.equal(project.shots.length, 4);
});
