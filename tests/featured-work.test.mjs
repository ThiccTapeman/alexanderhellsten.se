import { test } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { migrate } from "../scripts/migrations.mjs";
import { contentStore } from "../src/lib/content-store.mjs";
import { collections, emptyRecord } from "../src/lib/content-schema.mjs";
import { featuredProjects } from "../src/lib/featured-work.mjs";

test("featured work references existing projects, inherits current data and preserves overrides", async () => {
  const db = await PGlite.create();
  try {
    await migrate(db);
    const store = contentStore(db);
    const projects = await store.list("projects");
    const seeded = await store.list("featured_work");
    assert.equal(seeded.length, 2);
    const mea = featuredProjects(seeded, projects)[0];
    assert.equal(mea.title, "Mea Culpa");
    assert.equal(mea.highlight, "9th / 96");
    const { id, version, ...source } = projects[0];
    const entry = { ...emptyRecord("featured_work", 10), projectId: id };
    assert.equal(await store.save("featured_work", entry), true);
    const created = (await store.list("featured_work")).at(-1);
    const view = async () => featuredProjects(await store.list("featured_work"), await store.list("projects")).at(-1);
    assert.equal((await view()).title, source.projectName);
    assert.equal((await view()).projectImage, source.projectImage);
    assert.equal((await view()).primaryUrl, source.projectHomepage);
    await store.save("projects", { ...source, projectName: "Updated source project" }, id, version);
    assert.equal((await view()).title, "Updated source project");
    await store.save("featured_work", { ...entry, description: "Homepage-specific description" }, created.id, created.version);
    assert.equal((await view()).description, "Homepage-specific description");
    await migrate(db);
    assert.equal((await view()).description, "Homepage-specific description");
    const updated = (await store.list("featured_work")).at(-1);
    await store.remove("featured_work", updated.id, updated.version);
    assert.ok(await store.project(id), "Removing featured work must not delete project");
    await store.save("featured_work", entry);
    await store.remove("projects", id, version + 1);
    assert.equal((await store.list("featured_work")).some((row) => row.projectId === id), false);
    await assert.rejects(store.save("featured_work", entry), /foreign key/i);
  } finally { await db.close(); }
});

test("standalone entries require real content and evidence links are validated", () => {
  const record = emptyRecord("featured_work");
  const schema = collections.featured_work.schema;
  assert.equal(schema.safeParse(record).success, false);
  assert.equal(schema.safeParse({ ...record, title: "Create", description: "Open source work" }).success, true);
  assert.equal(schema.safeParse({ ...record, projectId: 1 }).success, true);
  assert.equal(schema.safeParse({ ...record, projectId: 1, evidence: [{ title: "Bad", label: "", url: "javascript:alert(1)", status: "" }] }).success, false);
});
