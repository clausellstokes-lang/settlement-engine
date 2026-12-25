/**
 * components/NotFoundPage.jsx: THE PAGE A VISITOR MEETS WHEN THERE IS NO SUCH PAGE.
 *
 * NOT FOUND 1, unit (n1), by the owner's word of 2026-12-16 ("And don't forget to create the this page does not exist
 * and other related pages as well!"), which replaces ODQ 934.24 (c)'s small notice over Create. An address the site
 * has no page for keeps its address as typed (App.jsx no longer rewrites it to /create) and shows this page: the reading
 * sheet in About's grammar, its title, one line and one gold main button. App.jsx gives it About's painting and About's
 * paper outline (config/pageBackgrounds.js, the view `not-found`) and its head (lib/seo.js: "Page not found", robots
 * noindex, no canonical link).
 *
 * ONE COMPONENT, TWO DOORS: it takes its button's words and address. With none it is the site's own page, "Go to Home"
 * to /home; the Gallery's unknown collection (unit (n2), components/gallery/GalleryHubPage.jsx) hands it "Browse the
 * Gallery" and /gallery. Its words are the copy registry's (copy/en.js, `notFound`). It sets no height of its own: the
 * sheet is as tall as its text.
 *
 * @enforced-by tests/components/notFoundPage.test.jsx
 */
import '../styles/siteGrammar.css';
import '../styles/siteWash.css';
import '../styles/wash/wash-about.css';
import Button from './primitives/Button.jsx';
import { navigatePath } from '../hooks/useRoute.js';
import { t } from '../copy/index.js';

/**
 * @param {object} props
 * @param {string} [props.action] the gold button's words (default: the copy's "Go to Home")
 * @param {string} [props.to]     the address the button goes to (default: /home)
 * @param {string} [props.title]  the heading, and (props.body) the one line, of another page drawn as this one (StaffOnlyPage.jsx)
 * @param {string} [props.body]
 * @param {string} [props.role]   'alert' where the page is a refusal
 */
export default function NotFoundPage({ action = t('notFound.toHome'), to = '/home', title = t('notFound.title'), body = t('notFound.body'), role }) {
  return (
    <div className="sg" data-not-found="" role={role}>
      <div className="sg-sheet sg-sheet--reading">
        <div className="sg-head">
          <h1>{title}</h1>
        </div>
        <div className="sg-prose">
          <p>{body}</p>
        </div>
        <p className="sg-actions">
          {/* `primary` is the main action's gold blot (primitives/Button.jsx BLOTS); `gold` there is drawn sepia. */}
          <Button variant="primary" size="lg" onClick={() => navigatePath(to)}>{action}</Button>
        </p>
      </div>
    </div>
  );
}
