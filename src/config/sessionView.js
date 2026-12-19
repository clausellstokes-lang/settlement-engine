/**
 * config/sessionView.js: THE SWITCH of the session view on a settlement's page (CURES AFTER 1, job (A); the owner's word of about
 * 23:25 UTC on 2026-12-16: "I think you should remove the session view", and at about 23:33 UTC: "I agree with you").
 *
 * While the switch is false neither way into the session view is offered on a settlement's page: "Session mode" in the bookmark's
 * Actions (`src/components/SettlementDetail.jsx` hands no opener, so `session/SessionMode.jsx` never mounts) and the tonight press
 * at the head of the Overview tab, which opens the phone's table view (`src/components/OutputContainer.jsx` hands the Overview no
 * opener and mounts no `TableView.jsx`, whatever the store holds). Their files, their data, the printed dossier's tonight chapter
 * and the journal page are unchanged. It is a constant of the code, not a flag of the flag registry, so that no address and no
 * stored setting can turn it on. Turning the switch true brings both ways back exactly as they stood.
 */
export const SESSION_VIEW_SHOWN = false;
