/**
 * supportPictures.ts: the pictures of a message to Support, on the server (migration 268).
 *
 * The bucket is private and no client reads it. A picture is seen through a link made HERE, for whoever the database says may read
 * the ticket (list_support_pictures, asked as the caller), and the link ends after five minutes whatever the page asks for.
 * Files leave through the storage server's own interface alone: a row deleted in SQL would leave the file behind.
 */
export const SUPPORT_PICTURES_BUCKET = "support-pictures";
export const MAX_PICTURES = 4;
const LINK_SECONDS = 300;
const MAX_NAME_CHARS = 100;
const PAGE = 200;
const MOST_PAGES = 5;

type Failure = { message: string; status?: number; statusCode?: string } | null;

/** The storage calls this module makes, and no more. */
export type PictureStorage = {
  from: (bucket: string) => {
    list: (folder: string, options: { limit: number }) => PromiseLike<{ data: Array<{ name: string }> | null; error: Failure }>;
    remove: (names: string[]) => PromiseLike<{ data: unknown[] | null; error: Failure }>;
    createSignedUrls: (
      names: string[],
      seconds: number,
    ) => PromiseLike<{ data: Array<{ path: string | null; signedUrl: string | null }> | null; error: Failure }>;
  };
};
type Rpc = (fn: string, args: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { message: string } | null }>;

/** The pictures a request names: none where it names none, null where what it names is no list of at most four names. */
export function picturesAsked(value: unknown): string[] | null {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.length > MAX_PICTURES) return null;
  return value.every((name) => typeof name === "string" && name.length > 0 && name.length <= MAX_NAME_CHARS) ? value : null;
}

/**
 * A thread's lines, each with the links to its pictures. `asCaller` is the caller's own client: the database decides. A thread is told
 * without its pictures where they cannot be read, and `failed` hears of it.
 */
export async function threadWithPictures(
  asCaller: { rpc: Rpc },
  storage: PictureStorage,
  ticketId: string,
  events: unknown,
  failed: (message: string) => void,
): Promise<Array<Record<string, unknown>>> {
  const lines = (Array.isArray(events) ? events : []) as Array<Record<string, unknown>>;
  if (lines.length === 0) return lines;
  try {
    const { data, error } = await asCaller.rpc("list_support_pictures", { p_id: ticketId });
    if (error) throw new Error(error.message);
    const rows = (Array.isArray(data) ? data : []) as Array<{ message_id: string; name: string }>;
    if (rows.length === 0) return lines;
    const signed = await storage.from(SUPPORT_PICTURES_BUCKET).createSignedUrls(rows.map((row) => row.name), LINK_SECONDS);
    if (signed.error) throw new Error(signed.error.message);
    const links = new Map((signed.data ?? []).map((link) => [link.path, link.signedUrl]));
    return lines.map((line) => {
      const pictures = rows.filter((row) => row.message_id === line.id).map((row) => links.get(row.name)).filter(Boolean);
      return pictures.length ? { ...line, pictures } : line;
    });
  } catch (error) {
    failed(`support pictures were not read: ${error instanceof Error ? error.message : String(error)}`);
    return lines;
  }
}

/** Before migration 268 there is no bucket, and so nothing to remove. */
const noBucket = (error: NonNullable<Failure>) => error.status === 404 || error.statusCode === "404" || /bucket not found/i.test(error.message);

/** Remove these files; a storage server that answers and removes none is a failure, never a success. */
async function remove(storage: PictureStorage, names: string[]): Promise<number> {
  const { data, error } = await storage.from(SUPPORT_PICTURES_BUCKET).remove(names);
  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error("the storage server removed nothing");
  return data.length;
}

/** Every file in one account's folder, for an account that is being deleted. Throws where one may be left, so that the job is run again. */
export async function removeAccountPictures(storage: PictureStorage, userId: string): Promise<number> {
  if (!userId) throw new Error("no account");
  let removed = 0;
  while (true) {
    const { data, error } = await storage.from(SUPPORT_PICTURES_BUCKET).list(userId, { limit: PAGE });
    if (error && noBucket(error)) return removed;
    if (error) throw new Error(error.message);
    if (!data?.length) return removed;
    removed += await remove(storage, data.map((file) => `${userId}/${file.name}`));
  }
}

/** The files that have stood a day with no message: a send that failed after its pictures were up, or a ticket that was deleted. */
export async function removeStrayPictures(client: { rpc: Rpc; storage: PictureStorage }): Promise<number> {
  let removed = 0;
  for (let page = 0; page < MOST_PAGES; page += 1) {
    const { data, error } = await client.rpc("support_pictures_without_message", { p_limit: PAGE });
    if (error) throw new Error(error.message);
    const names = Array.isArray(data) ? data as string[] : [];
    if (names.length === 0) break;
    removed += await remove(client.storage, names);
    if (names.length < PAGE) break;
  }
  return removed;
}
