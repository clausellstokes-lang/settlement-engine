/**
 * useSupportPictures.js: the pictures chosen for one message to Support, from the choosing to the sending.
 *
 * `form` is spread on the element around the message: a picture dropped or pasted anywhere in it is taken. `send(write)` puts the
 * pictures up, hands their names to `write` and lets them go once it has answered; where either fails it throws, and all of them stand.
 */
import { useEffect, useRef, useState } from 'react';
import { t } from '../copy/index.js';
import { MOST_PICTURES, PICTURE_TYPES, remakePicture, uploadPictures } from '../lib/supportPictures.js';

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
      if (held.current.length >= MOST_PICTURES) { refused = t('supportPictures.tooMany'); break; }
      if (!PICTURE_TYPES.includes(file.type)) { refused ??= t('supportPictures.wrongKind', { name: file.name }); continue; }
      try {
        const blob = await remakePicture(file);
        hold([...held.current, { id: crypto.randomUUID(), name: file.name, blob, url: URL.createObjectURL(blob) }]);
      } catch { refused ??= t('supportPictures.notRead', { name: file.name }); }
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
  const clear = () => {
    for (const { url } of held.current) URL.revokeObjectURL(url);
    hold([]);
    setProblem(null);
  };

  /** @template T @param {(names: string[]) => Promise<T>} write @returns {Promise<T>} */
  const send = async (write) => {
    const going = held.current;
    let names = [];
    if (going.length) {
      try { names = await uploadPictures(going); } catch (cause) { throw Object.assign(new Error('the pictures did not go up', { cause }), { pictures: true }); }
    }
    try {
      const answer = await write(names);
      clear();
      return answer;
    } catch (error) {
      // The message may have been written and its answer lost, and a picture is of one message: the next try sends them under new names.
      hold(held.current.map((p) => ({ ...p, id: crypto.randomUUID() })));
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
