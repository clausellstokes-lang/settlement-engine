/**
 * Section: a page's head and what stands under it, for a page that wraps its words in one piece. The head is ChapterBand's, as everywhere.
 */
import { ChapterBand } from './Dense.jsx';

/** @param {{ chapter?: any, title: any, accent?: string, children?: any }} props `accent` is still handed and draws nothing */
export function Section({ chapter = null, title, children }) {
  return (
    <>
      <ChapterBand chapter={chapter} title={title} />
      {children}
    </>
  );
}

export default Section;
