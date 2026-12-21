/**
 * SiteNotices.jsx - where the site's notices are drawn (POP-UPS 6, unit (7); the ruling of 19:43 UTC on 2026-12-20: the
 * sync, stale-deploy and signed-out notices are a line in the page's flow at the top of the main column).
 *
 * App.jsx mounts <SiteNotices> as main's first child and hands it the notices. They are drawn into ONE node of this
 * file's own (`.sf-notices`), which stands at the top of main, or, where the page on screen names a place at the head of
 * its own sheet (<NoticeHead />: a settlement's page, whose paper starts under its dark bar; the landing, whose dark
 * hero lies over main's own layer), in that place. The node is
 * moved, never made again, so a notice the reader dismissed stays dismissed from page to page. While no notice is raised
 * the node is empty and takes no room.
 *
 * EAGER, AND SMALL: the stale-deploy notice is for a tab that can load no lazy chunk (components/StaleDeployNotice.jsx).
 */
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { CARD, SP } from './theme.js';
import IconButton from './primitives/IconButton.jsx';

/** The place the page on screen names, or null: { node, light }. */
let head = null;
const readers = new Set();
const subscribe = (f) => { readers.add(f); return () => { readers.delete(f); }; };
const setHead = (next) => { head = next; readers.forEach((f) => f()); };

const Light = createContext(false);
/** Whether the notices stand on a dark ground (the landing's hero): a notice hands its controls the light ink there. */
export const useNoticeLight = () => useContext(Light);

/**
 * A notice's icon control (POP-UPS 10, (f3)): on a dark head (the landing's hero) it takes the inverse (light) tone, as
 * the sync notice's control does; elsewhere the tone it is given.
 * @param {{ tone?: string } & Record<string, any>} props the IconButton's own props
 */
export function NoticeIconButton({ tone, ...rest }) {
  const light = useNoticeLight();
  return <IconButton tone={light ? 'inverse' : tone} {...rest} />;
}

/**
 * A page's own place for the site's notices, at the head of its paper. It draws nothing of its own.
 * @param {{ light?: boolean }} props light: the place stands on a dark ground, so the lines take the light ink.
 */
export function NoticeHead({ light = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const mine = { node: ref.current, light };
    setHead(mine);
    return () => { if (head === mine) setHead(null); };
  }, [light]);
  return <div ref={ref} data-notice-head="" />;
}

/** @param {{ children?: any }} props the notices */
export default function SiteNotices({ children }) {
  const home = useRef(null);
  const [node] = useState(() => {
    if (typeof document === 'undefined') return null;
    const n = document.createElement('div');
    n.className = 'sf-notices';
    n.style.display = 'grid';
    n.style.gap = `${SP.sm}px`;
    return n;
  });
  const place = useSyncExternalStore(subscribe, () => head, () => null);
  const light = !!place?.light;
  useEffect(() => {
    const to = place?.node || home.current;
    if (node && to && node.parentNode !== to) to.appendChild(node);
  }, [node, place]);
  useEffect(() => {
    if (!node) return;
    if (light) node.style.setProperty('--sf-notice-ink', CARD); else node.style.removeProperty('--sf-notice-ink');
  }, [node, light]);
  useEffect(() => () => { node?.remove(); }, [node]);
  return (
    <div ref={home} data-notices-home="" style={{ display: 'contents' }}>
      {node ? createPortal(<Light.Provider value={light}>{children}</Light.Provider>, node) : null}
    </div>
  );
}
