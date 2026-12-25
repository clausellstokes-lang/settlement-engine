// deno-lint-ignore-file no-import-prefix
/**
 * supportPictures.test.ts: the pictures of a message to Support, on the server (268): what a request may name, whose links are made and how
 * long they last, and that a file which could not be removed is told as a failure, never as done.
 */
import { assertEquals, assertRejects } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { picturesAsked, removeAccountPictures, removeStrayPictures, threadWithPictures } from "./supportPictures.ts";
import { pictureStorage } from "./pictureStorageStub.ts";

const caller = (data: unknown, error: { message: string } | null = null) => {
  const asked: Array<[string, unknown]> = [];
  return { asked, rpc: (fn: string, args: Record<string, unknown>) => (asked.push([fn, args]), Promise.resolve({ data, error })) };
};

Deno.test("a request names four pictures at most, each by a short name", () => {
  assertEquals(picturesAsked(undefined), []);
  assertEquals(picturesAsked([]), []);
  assertEquals(picturesAsked(["a", "b", "c", "d"]), ["a", "b", "c", "d"]);
  for (const bad of [["a", "b", "c", "d", "e"], "a", { 0: "a" }, ["a", 1], ["a", null], [""], ["x".repeat(101)]]) assertEquals(picturesAsked(bad), null);
});

Deno.test("a thread's lines carry links to their own pictures, for the caller's own right to read, ended after five minutes", async () => {
  const me = caller([{ message_id: "t", name: "u/1.jpg" }, { message_id: "t", name: "u/2.jpg" }, { message_id: "e", name: "u/3.jpg" }, { message_id: "e", name: "u/gone.jpg" }]);
  const files = pictureStorage(["u/1.jpg", "u/2.jpg", "u/3.jpg"]);
  const lines = [{ id: "t", body: "a" }, { id: "x", body: "b" }, { id: "e", body: "c" }];
  const out = await threadWithPictures(me, files.storage, "t", lines, () => { throw new Error("nothing failed"); });
  assertEquals(out, [
    { id: "t", body: "a", pictures: ["https://files/u/1.jpg?token=t", "https://files/u/2.jpg?token=t"] },
    { id: "x", body: "b" },
    { id: "e", body: "c", pictures: ["https://files/u/3.jpg?token=t"] },
  ]);
  assertEquals(me.asked, [["list_support_pictures", { p_id: "t" }]]);
  assertEquals(files.calls, [["sign", "support-pictures", ["u/1.jpg", "u/2.jpg", "u/3.jpg", "u/gone.jpg"], 300]]);
});

Deno.test("no picture, no link asked; no line, nothing asked at all", async () => {
  const files = pictureStorage();
  const none = caller([]);
  assertEquals(await threadWithPictures(none, files.storage, "t", [{ id: "t" }], () => {}), [{ id: "t" }]);
  const empty = caller([{ message_id: "t", name: "u/1.jpg" }]);
  assertEquals(await threadWithPictures(empty, files.storage, "t", null, () => {}), []);
  assertEquals([empty.asked, files.calls], [[], []]);
});

Deno.test("a thread is told without its pictures where they cannot be read, and the log hears of it", async () => {
  const lines = [{ id: "t", body: "a" }];
  const heard: string[] = [];
  const row = [{ message_id: "t", name: "u/1.jpg" }];
  assertEquals(await threadWithPictures(caller(null, { message: "no such function" }), pictureStorage().storage, "t", lines, (m) => heard.push(m)), lines);
  assertEquals(await threadWithPictures(caller(row), pictureStorage([], { sign: "down" }).storage, "t", lines, (m) => heard.push(m)), lines);
  assertEquals(heard, ["support pictures were not read: no such function", "support pictures were not read: down"]);
});

Deno.test("an account's folder is emptied, page by page, and no other folder", async () => {
  const files = pictureStorage([...Array.from({ length: 450 }, (_, i) => `u/${i}.jpg`), "v/1.jpg", "uu/1.jpg"]);
  assertEquals(await removeAccountPictures(files.storage, "u"), 450);
  assertEquals(files.held(), ["uu/1.jpg", "v/1.jpg"]);
  assertEquals(await removeAccountPictures(files.storage, "u"), 0);
  assertEquals(await removeAccountPictures(pictureStorage([], { list: "Bucket not found" }).storage, "u"), 0);
});

Deno.test("a folder that could not be emptied is a failure", async () => {
  await assertRejects(() => removeAccountPictures(pictureStorage(["u/1.jpg"], { list: "down" }).storage, "u"), Error, "down");
  await assertRejects(() => removeAccountPictures(pictureStorage(["u/1.jpg"], { remove: "down" }).storage, "u"), Error, "down");
  await assertRejects(() => removeAccountPictures(pictureStorage(["u/1.jpg"], { silent: true }).storage, "u"), Error, "removed nothing");
  await assertRejects(() => removeAccountPictures(pictureStorage(["u/1.jpg"]).storage, ""), Error, "no account");
});

Deno.test("the files with no message are removed, two hundred at a time and a thousand in a run", async () => {
  const files = pictureStorage(Array.from({ length: 1300 }, (_, i) => `u/${i}.jpg`));
  const client = { storage: files.storage, rpc: (_fn: string, args: Record<string, unknown>) => Promise.resolve({ data: files.held().slice(0, args.p_limit as number), error: null }) };
  assertEquals(await removeStrayPictures(client), 1000);
  assertEquals(await removeStrayPictures(client), 300);
  assertEquals(files.held(), []);
  await assertRejects(() => removeStrayPictures({ storage: files.storage, rpc: caller(null, { message: "down" }).rpc }), Error, "down");
});
