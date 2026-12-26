/**
 * usageCodes.js - every code the five general events may carry, with its plain name.
 *
 * Read by the developer page, which can then also list what nobody uses, and by tests/lint/usageCodes.walker.test.js,
 * which holds this list against the calls in the source. Nothing else reads it.
 *
 * Beside `name` and `acts` a tool may hold `parts` (the codes of its `part`) and `closedActs` (the acts whose door is
 * closed now); an entry whose whole door is closed says `closed: true`. `surfaces` names the codes of `surface`.
 */

const PARTS = Object.freeze({
  founding: 'Founding', event: 'Past event', tension: 'Tension', person: 'NPC', tie: 'Tie', quarrel: 'Conflict', arrival: 'Arrival', origin: 'Origin',
  pressure: 'Pressure', character: 'Character', power: 'Power', recent_conflict: 'Recent conflict', power_tie: 'Tie between powers', guard: 'Guard',
  order: 'Order', crime_pattern: 'Crime pattern', income: 'Income source', outlook_hook: 'Hook on Outlook', defense_hook: 'Hook on Defence',
  npc: 'NPC', institution: 'Institution', faction: 'Power', government: 'Government', conflict: 'Conflict', relationship: 'Relationship',
  tab: 'Whole page', block: 'Block of a page', other: 'Something else',
});

const SEND = Object.freeze({
  limit: 'Limit of saves reached', offline: 'No connection', too_many: 'Too many tries', not_allowed: 'Not allowed', server: 'The server failed', other: 'Something else',
});

const AUTH = Object.freeze({
  ...SEND, wrong_password: 'Wrong email or password', not_confirmed: 'Email not confirmed', email_taken: 'Email already has an account',
  weak_password: 'Password too weak', human_check: 'The human check failed',
});

const FORMATS = Object.freeze({
  pdf: 'PDF of a settlement', foundry: 'Foundry module', image: 'Image', campaign_pdf: 'PDF of a campaign', campaign_book: 'Book of a campaign',
});

/** @type {Readonly<{ tools: Record<string, { name: string, acts: Record<string, string>, parts?: Record<string, string>, closed?: boolean, closedActs?: readonly string[] }>, actions: Record<string, { name: string, reasons: Record<string, string>, closed?: boolean }>, pages: Record<string, string>, speeds: Record<string, string>, surfaces: Record<string, string> }>} */
export const USAGE_CODES = Object.freeze({
  tools: {
    bookmark: {
      name: 'Bookmark',
      acts: {
        open: 'Opened', close: 'Closed', section: 'Went to a section', top: 'Pages', below: 'Went below the page',
        save: 'Save', canonize: 'Canonize', send_to_realm: 'Send to the Realm', apply_event: 'Apply an event', session: 'Session mode', edit: 'Full editor',
        polish: 'Enhance', regenerate: 'Enhance again', export: 'Export dossier', open_realm: 'Open the Realm',
        edit_generate: 'Enhance, while editing', edit_regenerate: 'Enhance again, while editing', edit_stop: 'Stop editing', edit_revert: 'Revert, while editing',
        edit_phase: 'Change of phase, while editing', edit_session: 'Session mode, while editing', edit_export: 'Export, while editing', edit_buy: 'Buy, while editing',
        remove_narration: 'Remove enhancement', marks: 'Hide marks or Show marks', undo: 'Undo or Redo',
        ek_page_save: 'Save, on an editing page', ek_page_cancel: 'Cancel, on an editing page', town_page_save: 'Save, on an Add or Change page', town_page_cancel: 'Cancel, on an Add or Change page',
        town_add_institution: 'Change institutions', town_add_trade: 'Change trade goods', town_add_crisis: 'Change crises', town_add_person: 'Add NPC',
        town_add_rumours_add: 'Add rumour', town_add_powers: 'Change powers', town_add_place: 'Change settlement', town_add_resources: 'Change resources',
        ms_share: 'Share or Update', ms_stop: 'Stop sharing', ms_preview: 'Preview as reader',
        version_preview: 'Preview, on Versions', version_take: 'Take a snapshot', version_exit: 'Exit preview, of a version', version_restore: 'Restore',
        gv_import: 'Import', gv_vote: 'Like', gv_copy: 'Share, on a shared page', other: 'Another line',
      },
      parts: { sections: 'Jump to', actions: 'Actions' },
      closedActs: Object.freeze(['save', 'canonize', 'polish', 'export', 'send_to_realm', 'apply_event', 'open_realm', 'session', 'edit', 'edit_generate', 'edit_regenerate', 'edit_stop', 'edit_revert', 'edit_phase', 'edit_session', 'edit_export', 'edit_buy', 'gv_import']),
    },
    eyes: { name: 'Eyes', acts: { hide: 'Hid a part', show: 'Showed a part', failed: 'Was not carried out' }, parts: { ...PARTS, rumour: 'Rumour' } },
    marks: { name: 'Marks', acts: { hide: 'Hide marks', show: 'Show marks' } },
    editing_page: { name: 'Editing page', acts: { open: 'Opened', save: 'Saved', cancel: 'Cancelled', delete: 'Deleted' }, parts: PARTS },
    hash_names: { name: 'Names by "#"', acts: { open: 'List opened', chosen: 'Name chosen' } },
    suggestions: { name: 'Suggestions', acts: { chosen: 'Suggestion chosen', others: 'Show other suggestions' } },
    town_page: {
      name: 'Add and Change pages',
      acts: { open: 'Opened', save: 'Saved', cancel: 'Cancelled', name_rolled: 'Regenerate name', people_rolled: 'Regenerate population' },
      parts: {
        institution: 'Change institutions', trade: 'Change trade goods', crisis: 'Change crises', person_new: 'Add NPC', person: 'NPC', rumour_new: 'Add rumour', rumour: 'Rumour',
        powers: 'Change powers', backs: 'Backs', place: 'Change settlement', resources: 'Change resources', other: 'Something else',
      },
    },
    backing: { name: 'Backs', acts: { moved: 'Moved a slider', saved: 'Saved' } },
    powers: { name: 'Change powers', acts: { ruler_chosen: 'Chose who rules', government_chosen: 'Chose the government', names_changed: 'Renamed a power', government_renamed: 'Renamed the government' } },
    messages: {
      name: 'Private messages',
      acts: {
        sent: 'Message sent', answered: 'Message answered', forwarded: 'Message forwarded', switched_on: 'Turned on', switched_off: 'Turned off',
        blocked: 'Person blocked', reported: 'Message reported', unblocked: 'Person unblocked',
      },
    },
    comments: {
      name: 'Comments',
      acts: {
        posted: 'Comment posted', replied: 'Reply posted', deleted: 'Deleted', pinned: 'Pinned', unpinned: 'Unpinned', liked: 'Like, given or taken back', reported: 'Reported',
        refused: 'Was refused', failed: 'Was not carried out',
      },
    },
    shared_page: {
      name: 'Shared settlement',
      acts: {
        liked: 'Like, given or taken back', phrase_picked: 'Phrase, picked or taken back', link_passed: 'Shared or copied its link', reported: 'Reported', maker_copied: 'Its maker copied the link',
        cover_set: 'Cover image chosen', failed: 'Was not carried out',
      },
    },
    account: {
      name: 'Account',
      acts: {
        name_saved: 'Display name changed', public_name_saved: 'Public name changed', picture_saved: 'Profile image changed', picture_removed: 'Profile image removed',
        password_changed: 'Password changed', reset_link_sent: 'Reset link sent', way_link_begun: 'Began to link a sign-in method', way_unlinked: 'Sign-in method unlinked',
        signed_out_everywhere: 'Signed out everywhere', questions_saved: 'Recovery questions saved', email_on: 'Kind of email turned on', email_off: 'Kind of email turned off',
        bookmarks_side: 'Side of the bookmarks chosen', look_light: 'Light chosen', look_dark: 'Dark chosen', look_auto: 'Automatic chosen', id_copied: 'Account ID copied', deletion_asked: 'Asked for the account’s deletion', all_settlements_deleted: 'All settlements deleted',
        refused: 'Was refused', failed: 'Was not carried out',
      },
    },
    page_filter: { name: 'Filters on a page of a settlement', acts: { relationships: 'Kinds of relationship', settlements: 'Other settlements', trade: 'Trade and services' } },
    founding_worlds: { name: 'Sample settlements', acts: { visit: 'Visited one' } },
    support: { name: 'Support', acts: { message_sent: 'Message sent', ticket_opened: 'Ticket opened', ticket_answered: 'Ticket answered', failed: 'Was not carried out' } },
    last_change: { name: 'Undo and Redo', acts: { undo: 'Undo', redo: 'Redo', failed: 'Was not carried out' } },
    dossier_search: { name: 'Search in a dossier', acts: { open: 'Began a search', found: 'Opened the best result', nothing_found: 'Nothing found' } },
    notes: { name: 'GM’s Tab', acts: { saved: 'Saved', failed: 'Not saved' } },
    versions: { name: 'Versions', acts: { chosen: 'Chose a version', preview: 'Previewed a version', preview_end: 'Left the preview', saved: 'Took a snapshot', restored: 'Restored a version', failed: 'Was not carried out' }, parts: { before: 'Before enhancing', enhanced: 'Enhanced' } },
    chronicle: {
      name: 'Chronicle',
      acts: {
        open: 'Opened an entry', close: 'Closed an entry', kind: 'Filtered by kind', dates: 'Chose the dates', clear: 'Took the filters off', older: 'Showed older entries',
        go: 'Went to the card an entry names',
      },
      parts: {
        settlement: 'Settlement', institutions: 'Institutions', goods: 'Trade goods', crises: 'Crises', powers: 'Powers', people: 'NPCs', history: 'History', texts: 'Texts',
        sharing: 'Sharing', versions: 'Versions', other: 'Something else',
      },
    },
    sharing: { name: 'Sharing', acts: { private_link: 'Made a private link', public_link: 'Shared in the Gallery', updated: 'Updated the shared page', new_link: 'New link', stopped: 'Stop sharing' } },
    gallery: { name: 'Gallery', acts: { search: 'Searched', sort: 'Sorted', filter: 'Filtered', open: 'Opened a settlement', import: 'Imported a settlement' }, closedActs: Object.freeze(['import']) },
    library: {
      name: 'Library',
      acts: {
        visit: 'Visit', picture: 'Opened by the picture or the name', delete: 'Delete', delete_kept: 'Kept after all',
        search: 'Searched', sort: 'Sorted', filter: 'Filtered', several: 'Chose several', move: 'Added to a campaign',
      },
    },
    forge_form: {
      name: 'Forge form',
      acts: { name_rolled: 'Regenerate name', change: 'Changed a choice', basic: 'Basic', advanced: 'Advanced' },
      parts: {
        sett_type: 'Size', population: 'Population', culture: 'Culture', trade_route_access: 'Trade route', terrain_override: 'Terrain', monster_threat: 'Regional threat',
        magic_exists: 'Magic', selected_stresses: 'Crises', nearby_resources: 'Resources', nearby_resources_state: 'State of the resources', content_profile: 'Themes', content_boundaries: 'Themes allowed',
        settlement_age_mode: 'Age', settlement_age_years: 'Custom years', priority_economy: 'Economy', priority_military: 'Military', priority_magic: 'Magic priority',
        priority_religion: 'Religion', priority_criminal: 'Crime', archetype: 'Archetype', custom_name: 'Name', use_custom_content: 'Custom content',
        target_campaign_id: 'Campaign', primary_deity_ref: 'Deity', institutions: 'Institutions', services: 'Services', goods: 'Exports', other: 'Something else',
      },
    },
    sign_in_way: { name: 'Ways to sign in', acts: { password: 'Password', link: 'Link by email', reset: 'Reset password', google: 'Google', discord: 'Discord', github: 'GitHub', other: 'Another way' }, closedActs: Object.freeze(['github']) },
  },
  actions: {
    forge: {
      name: 'Forge',
      reasons: {
        daily_cap: 'Limit of the day reached', tier: 'Size too large for the account', tier_too_small: 'Size too small for the account', resolved_tier: 'Size drawn too large for the account',
        generation_failed: 'The forging failed', stale_build: 'An older version of the site was open', engine_version_retired: 'The engine has a newer version', engine_rate_limited: 'Too many tries', engine_signed_out_busy: 'Too many without an account',
        engine_unavailable: 'The engine did not answer', engine_unsupported: 'The engine cannot do this', pre_gen_locked: 'Choices closed to the account', auth_required: 'Not signed in',
        account_inactive_forge: 'Account not active', session_moved: 'Signed in on another device', other: 'Something else',
      },
    },
    save: { name: 'Save to Library', reasons: { ...SEND, signed_out: 'Not signed in' } },
    save_changes: { name: 'Save changes', reasons: { ...SEND, no_edit: 'No change was open', change_in_flight: 'Another save was running', saved_town_moved: 'Changed somewhere else', canon_locked: 'The settlement is canon', save_failed: 'Not saved' } },
    share: { name: 'Share', reasons: { ...SEND, faults_found: 'Faults in the settlement' } },
    export: { name: 'Export', reasons: FORMATS },
    import: { name: 'Import', reasons: { ...SEND, gallery: 'From the Gallery', signed_out: 'Not signed in' } },
    sign_in: { name: 'Sign in', reasons: AUTH },
    sign_up: { name: 'Create account', reasons: AUTH },
    sign_out: { name: 'Sign out', reasons: AUTH },
    narration: { name: 'Enhance', reasons: { credits: 'Not enough credits', incomplete: 'Most parts were missing', moved_on: 'Left the page or stopped it', aborted: 'Broken off', server: 'The server failed', network: 'No connection', other: 'Something else' } },
    checkout: { name: 'Checkout', closed: true, reasons: { ...SEND, closed: 'Purchases are closed', signed_out: 'Not signed in', turned_back: 'Came back without buying' } },
  },
  pages: {
    generate: 'Forge', home: 'Home', settlements: 'Library', realm: 'Realm', map: 'Map', compendium: 'Compendium', about: 'About', about_what_this_is: 'What this is', about_guide: 'Guide',
    howto: 'How to use', workshop: 'Workshop', account: 'Account', admin: 'Admin panel', pricing: 'Pricing', gallery: 'Gallery', founders: 'The Founders’ Hall', first_hundred: 'The First Hundred',
    roadmap: 'Roadmap', terms: 'Terms of service', privacy: 'Privacy policy', refunds: 'Refunds', feedback: 'Support', search: 'Search', covenant: 'Covenant', bounty: 'Bounty', screen: 'DM Screen',
    compare: 'Compare', compare_chatgpt: 'Compare: ChatGPT', compare_worldographer: 'Compare: Worldographer', compare_kanka: 'Compare: Kanka', signin: 'Sign in', register: 'Create account',
    reset_password: 'Reset password', set_new_password: 'Set a new password', verify_email: 'Verify your email', confirm_email: 'Confirm your email', dossier_success: 'After buying a dossier',
    not_found: 'Page not found', other: 'Another page',
    dossier_overview: 'Overview', dossier_crisis: 'Crisis', dossier_substrate: 'Foundations', dossier_plot_hooks: 'Plot hooks', dossier_dm_compass: 'Guidance', dossier_institutions: 'Institutions',
    dossier_services: 'Services', dossier_economics: 'Economics', dossier_resources: 'Resources', dossier_power: 'Power', dossier_defense: 'Defence', dossier_magic: 'Magic',
    dossier_viability: 'Outlook', dossier_npcs: 'NPCs', dossier_relationships: 'Relationships', dossier_daily_life: 'Daily life', dossier_traditions: 'Traditions', dossier_history: 'History',
    dossier_rumors: 'Rumours', dossier_war: 'War', dossier_faith: 'Faith', dossier_chronicle: 'Chronicle', dossier_dm_notes: 'GM notes', dossier_ai_notes: 'Enhancement',
    dossier_exports: 'Exports', dossier_versions: 'Versions', dossier_community_sharing: 'Sharing', dossier_community_comments: 'Comments', dossier_community_description: 'Description',
    dossier_community_maker: 'By this maker', dossier_other: 'Another page of a settlement',
  },
  speeds: { first_page: 'First page ready', dossier_page: 'A page of a settlement drawn', forge: 'Forging', save: 'Saving to the Library', save_changes: 'Saving changes' },
  surfaces: { own: 'The maker’s own page', reader: 'A reader’s page' },
});
