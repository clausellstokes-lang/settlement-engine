/** pictureStorageStub.ts: TEST-ONLY. The storage server of the edge suites: it holds names, and does what supportPictures.ts asks. */
export function pictureStorage(held: string[] = [], broken: { list?: string; remove?: string; sign?: string; silent?: boolean } = {}) {
  const files = new Set(held);
  const calls: Array<[string, string, unknown, number?]> = [];
  const fail = (message: string) => Promise.resolve({ data: null, error: { message } });
  const storage = {
    from: (bucket: string) => ({
      list: (folder: string, { limit }: { limit: number }) => {
        calls.push(["list", bucket, folder]);
        if (broken.list) return fail(broken.list);
        const names = [...files].filter((name) => name.startsWith(`${folder}/`)).slice(0, limit);
        return Promise.resolve({ data: names.map((name) => ({ name: name.slice(folder.length + 1) })), error: null });
      },
      remove: (names: string[]) => {
        calls.push(["remove", bucket, names]);
        if (broken.remove) return fail(broken.remove);
        const gone = broken.silent ? [] : names.filter((name) => files.delete(name));
        return Promise.resolve({ data: gone.map((name) => ({ name })), error: null });
      },
      createSignedUrls: (names: string[], seconds: number) => {
        calls.push(["sign", bucket, names, seconds]);
        if (broken.sign) return fail(broken.sign);
        return Promise.resolve({
          data: names.map((path) => files.has(path)
            ? { path, signedUrl: `https://files/${path}?token=t`, error: null }
            : { path, signedUrl: null, error: "Either the object does not exist or you do not have access to it" }),
          error: null,
        });
      },
    }),
  };
  return { storage, calls, held: () => [...files].sort() };
}
