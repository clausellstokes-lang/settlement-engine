/** WorldTables.jsx - what the Realm records, from its older reports. Drawn only while the Realm's door is open. */
import OlderTable from './OlderTable.jsx';

const REPORTS = [
  { action: 'get_pulse_mutations', heading: 'World changes', columns: ['effect_kind', 'subject_kind', 'genesis', 'apply_mode', 'n'] },
  { action: 'get_stressor_genesis', heading: 'Where crises begin', columns: ['stressor_type', 'genesis', 'source', 'n'] },
  { action: 'get_proposal_decisions', heading: 'Proposals applied and dismissed', columns: ['resolution', 'proposal_type', 'subject_kind', 'n'] },
  { action: 'get_regional_impacts', heading: 'Regional impacts', columns: ['resolution', 'impact_kind', 'channel_type', 'was_dm_action', 'n'] },
  { action: 'get_channel_funnel', heading: 'Channels, suggested and confirmed', columns: ['to_status', 'provenance', 'channel_type', 'was_dm_action', 'n'] },
  { action: 'get_regional_arcs', heading: 'Realm arcs', columns: ['arc_kind', 'signature_key', 'scope', 'n'] },
  { action: 'get_regional_propagation', heading: 'Spread between settlements', columns: ['trigger_genesis', 'events', 'total_impacts', 'direct_impacts', 'wave_impacts', 'max_wave_depth'] },
];
const NUMBERS = ['n', 'events', 'total_impacts', 'direct_impacts', 'wave_impacts', 'max_wave_depth'];

export default function WorldTables() {
  return REPORTS.map((r) => <OlderTable key={r.action} {...r} numbers={NUMBERS} what="Events the Realm records, counted by kind." />);
}
