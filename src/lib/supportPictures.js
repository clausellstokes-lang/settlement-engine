/**
 * supportPictures.js: the pictures of a message to Support, on their way out of the browser (migration 268).
 *
 * EVERY PICTURE IS MADE ANEW: it is drawn on a canvas and written as a JPEG of at most 2000 px, so what is sent holds no place, no
 * camera and no other word of the file, by construction. There is no way past that for a file that is small enough already.
 * THE SERVER HOLDS THE RULES (type, size, number, folder, day); what stands here lets a person hear of a refusal beside the field.
 */
import { decodeImageSource } from './avatarUpload.js';
import { isConfigured, supabase } from './supabase.js';

export const SUPPORT_PICTURES_BUCKET = 'support-pictures';
/** The most pictures one message carries, and the types a person may choose; both as 268 and the page's words say. */
export const MOST_PICTURES = 4;
export const PICTURE_TYPES = Object.freeze(['image/png', 'image/jpeg', 'image/webp']);
const LONGEST_SIDE = 2000;
/** The bucket's own limit. */
const MOST_BYTES = 3 * 1024 * 1024;
/** Tried in turn until the picture is within the limit. */
const QUALITIES = [0.9, 0.75, 0.5, 0.3];

/** The size a picture is drawn at: its own, or smaller by one measure until its long side is 2000. */
export function fittedSize(width, height) {
  const scale = Math.min(1, LONGEST_SIDE / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** A chosen file as the plain picture that is sent. Throws where the file cannot be read as a picture. */
export async function remakePicture(file, { decode = decodeImageSource } = {}) {
  const source = /** @type {any} */ (await decode(file));
  const { width, height } = fittedSize(source.naturalWidth || source.width, source.naturalHeight || source.height);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  // what was see-through in the file stands on white: a JPEG would show it black
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(source, 0, 0, width, height);
  source.close?.();
  for (const quality of QUALITIES) {
    const blob = /** @type {Blob | null} */ (await new Promise((done) => { canvas.toBlob(done, 'image/jpeg', quality); }));
    if (blob?.size && blob.size <= MOST_BYTES) return blob;
  }
  throw new Error('no picture came of it');
}

/** The file is there already: an earlier try put it up and its answer was lost. */
const isThere = (error) => String(error?.statusCode ?? error?.status) === '409' || /already exists/i.test(error?.message || '');

/** Whether the bucket's rule refused a file because the day is full: it refuses an account that stands for nothing else. Never throws. */
async function dayFull(user, error) {
  if (!/row-level security/i.test(error?.message || '')) return false;
  try {
    const { data } = await supabase.rpc('account_is_active', { p_uid: user });
    return data === true;
  } catch { return false; }
}

/**
 * Whether the server ANSWERED that it wrote nothing: an edge function by a status of the 400s, the database by a code of its own. Not so
 * where a picture is of another message already (23505: an earlier try was written) or is there no more (22023), and not where no answer came.
 */
export function nothingWritten(error) {
  const status = error?.context?.status;
  if (status) return status >= 400 && status < 500 && status !== 408;
  return typeof error?.code === 'string' && error.code !== '' && !['23505', '22023'].includes(error.code);
}

/**
 * Put the pictures up, each under the name kept for it, and give the names as the server wants them. Throws where one did not go.
 * @param {Array<{ id: string, blob: Blob }>} pictures `id` is a random UUID, made when the picture was chosen
 */
export async function uploadPictures(pictures) {
  if (!isConfigured || !supabase) throw new Error('no server is set up');
  const { data } = await supabase.auth.getSession();
  const user = data?.session?.user?.id;
  if (!user) throw new Error('nobody is signed in');
  return Promise.all(pictures.map(async ({ id, blob }) => {
    const name = `${user}/${id}.jpg`;
    const { error } = await supabase.storage.from(SUPPORT_PICTURES_BUCKET).upload(name, blob, { contentType: 'image/jpeg', cacheControl: '60', upsert: false });
    if (error && !isThere(error)) throw Object.assign(new Error('a picture did not go up', { cause: error }), { dayFull: await dayFull(user, error) });
    return name;
  }));
}
