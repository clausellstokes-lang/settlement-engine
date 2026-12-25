/**
 * useSupportPictures.js: the pictures chosen for one message to Support, from the choosing to the sending.
 *
 * `form` is spread on the element around the message: a picture dropped or pasted anywhere in it is taken. `send(write)` puts the
 * pictures up, hands their names to `write` and lets those go once it has answered; one that came in meanwhile stays. Where either fails
 * it throws, and all of them stand; where it was the pictures that did not go up, `pictures` on what it throws is the sentence that says so.
 */
import { useEffect, useRef, useState } from 'react';
import { PICTURE_WORDS } from '../copy/supportPictures.js';
import { MOST_PICTURES, PICTURE_TYPES, nothingWritten, remakePicture, uploadPictures } from '../lib/supportPictures.js';

const filesOf = (transfer) => [...(transfer?.files ?? [])];
const holdsFiles = (transfer) => [...(transfer?.types ?? [])].includes('Files');

export function useSupportPictures() {
  const [pictures, setPictures] = useState(/** @type {Array<{ id: string, name: string, blob: Blob, url: string }>} */ ([]));
  const [problem, setProblem] = useState(/** @type {string | null} */ (null));
  const [reading, setReading] = useState(false);
  // what stands now, for the acts that wait: a second choice made while the first is still being read counts it
  const held = useRef(pictures);
  const queue = useRef(Promise.resolve());

  const hold = (next) => { held.current = next; setPictures(next); };
  useEffect(() => () => { for (const { url } of held.current) URL.revokeObjectURL(url); held.current = []; }, []);

  const take = async (files) => {
    let refused = null;
    for (const file of files) {
      if (held.current.length >= MOST_PICTURES) { refused = PICTURE_WORDS.tooMany; break; }
      if (!PICTURE_TYPES.includes(file.type)) { refused ??= PICTURE_WORDS.wrongKind(file.name); continue; }
      try {
        const blob = await remakePicture(file);
        hold([...held.current, { id: crypto.randomUUID(), name: file.name, blob, url: URL.createObjectURL(blob) }]);
      } catch { refused ??= PICTURE_WORDS.notRead(file.name); }
    }
    setProblem(refused);
  };
  /** @param {File[]} files */
  const add = (files) => {
    if (!files.length) return;
    setReading(true);
    const turn = queue.current.then(() => take(files));
    queue.current = turn;
    turn.finally(() => { if (queue.current === turn) setReading(false); });
  };
  const remove = (id) => {
    const gone = held.current.find((p) => p.id === id);
    if (gone) URL.revokeObjectURL(gone.url);
    hold(held.current.filter((p) => p.id !== id));
    setProblem(null);
  };
  /** @param {Array<{ id: string, url: string }>} gone */
  const letGo = (gone) => {
    for (const { url } of gone) URL.revokeObjectURL(url);
    const ids = new Set(gone.map((p) => p.id));
    hold(held.current.filter((p) => !ids.has(p.id)));
    setProblem(null);
  };
  const clear = () => letGo(held.current);

  /** @template T @param {(names: string[]) => Promise<T>} write @returns {Promise<T>} */
  const send = async (write) => {
    const going = held.current;
    let names = [];
    if (going.length) {
      try { names = await uploadPictures(going); } catch (cause) {
        throw Object.assign(new Error('the pictures did not go up', { cause }), { pictures: cause?.dayFull ? PICTURE_WORDS.dayFull : PICTURE_WORDS.notSent });
      }
    }
    try {
      const answer = await write(names);
      letGo(going);
      return answer;
    } catch (error) {
      // Refused, and nothing written: the files that are up serve the next try. Else the message may have been written and its answer lost,
      // and a picture is of one message: the next try sends them under new names.
      if (!nothingWritten(error)) hold(held.current.map((p) => ({ ...p, id: crypto.randomUUID() })));
      throw error;
    }
  };

  const form = {
    onDragOver: (e) => { if (holdsFiles(e.dataTransfer)) e.preventDefault(); },
    onDrop: (e) => {
      if (!holdsFiles(e.dataTransfer)) return;
      e.preventDefault(); // else the browser leaves the page for the file
      add(filesOf(e.dataTransfer));
    },
    onPaste: (e) => {
      // words copied from a document can bring a picture of themselves: the words are what was meant
      const files = [...(e.clipboardData?.types ?? [])].includes('text/plain') ? [] : filesOf(e.clipboardData);
      if (!files.length) return;
      e.preventDefault();
      add(files);
    },
  };

  return { pictures, problem, reading, add, remove, clear, send, form };
}
