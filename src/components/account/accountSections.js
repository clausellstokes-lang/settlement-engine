/**
 * account/accountSections.js: THE PARTS OF THE ACCOUNT, by their ids and the names the rail prints. The rail (AccountNav.jsx) draws them
 * and the site's search (lib/siteSearch/siteIndex.js) finds them. A leaf but for the one order of names.
 */
import { orderByName } from '../../design/organic/lookOrder.js';

/**
 * The canonical section order. Profile leads (the default landing section), then A to Z by the words printed (LISTS 153).
 * @type {{id:string,label:string}[]}
 */
export const ACCOUNT_SECTIONS = [
  { id: 'profile', label: 'Profile' },
  ...orderByName([
    { id: 'security', label: 'Security' },
    { id: 'subscription', label: 'Subscription' },
    { id: 'messages', label: 'Messages' },
    { id: 'support', label: 'Support' },
    { id: 'data', label: 'Data and privacy' },
    { id: 'preferences', label: 'Preferences' },
    { id: 'ai', label: 'AI provider and keys' },
  ], (s) => s.label),
];
