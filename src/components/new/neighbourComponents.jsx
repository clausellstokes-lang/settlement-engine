import { useState } from 'react';
import { FS, swatch, MUTED, seenThrough } from '../theme.js';
import {Ti, serif, Tag, PlotHook} from './Primitives';
import EntityLink from '../primitives/EntityLink.jsx';
import { useDossierEntities } from '../dossier/DossierEntityContext.jsx';
import { useEntityFocus } from '../dossier/useEntityFocus.js';
import { MentionText } from '../ProseParagraph.jsx';
import { entityAnchor, neighbourIdFor, localNpcId } from '../../domain/dossier/entityLinks.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';

export function NeighbourLinkCard({link,settlement,styleFor}) {
  const [open,setOpen]=useState(false);
  // THE PHONE PROSE FLOOR — the shared history, the cause, the diplomatic
  // status, each tension and opportunity, each connection's description and the
  // reciprocity rows. The neighbour's name, the relationship tag, the section
  // eyebrows and the NPC name/role lines keep their own steps.
  const mobile = useIsMobile();
  // This card IS the neighbour's relationship card (its own anchor), so its
  // header stays the expand/collapse toggle rather than a self-link. The
  // index is read to cross-link the LOCAL NPC in each npcConnection to its
  // card on the NPCs tab (rename-safe; foreign contacts degrade to text).
  const { index } = useDossierEntities();
  const relType=link.relationshipType||link.relationshipLabel||'neutral';
  const st=styleFor(relType.toLowerCase().replace(/\s+/g,'_'));
  const label=(relType||'linked').replace(/_/g,' ');

  // Dossier hyperlink SINK. A trade-partner / relationship link resolves to
  // this card's neighbour id and navigates here; this card declares the
  // matching anchor and, on focus, force-opens + scrolls itself into view. The
  // id is computed with the SAME neighbourIdFor the index keys neighbour
  // entries by (id → else `neighbour.<slug(name)>`), so identity matches by id,
  // never by name. Focus only forces OPEN — a manual collapse afterward still
  // works. Keyed on focus `ts` so a repeat click of the same link re-fires.
  // The one convention every card follows (X-20 (c); components/dossier/useEntityFocus.js).
  const neighbourId = neighbourIdFor(link);
  const { ref: cardRef, isFocused } = useEntityFocus(neighbourId, () => setOpen(true));

  return (
    <div ref={cardRef} id={entityAnchor('neighbour', { id: neighbourId, name: link.neighbourName||link.name })} style={{border:`1px solid ${st.border}`,borderLeft:`3px solid ${st.color}`,overflow:'hidden',outline:isFocused?`2px solid ${seenThrough(st.color, '55')}`:'none'}}>
      <button type="button" aria-expanded={open} onClick={()=>setOpen(v=>!v)} style={{width:'100%',display:'flex',alignItems:'center',gap:10,padding:'10px 14px',background:open?st.bg:'#faf8f4',border:'none',cursor:'pointer',textAlign:'left',WebkitTapHighlightColor:'transparent'}}>
        <div style={{flex:1}}>
          <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
            <span style={{...serif,fontSize:FS.lg,fontWeight:700,color:swatch.inkMag}}>{link.neighbourName||link.name}</span>
            <span style={{fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:700,color:st.color,background:seenThrough(st.color, '15'),border:`1px solid ${seenThrough(st.color, '40')}`,padding:'1px 8px'}}>{label}</span>
            {link.neighbourTier&&<span style={{fontSize:chromeFontSize(FS.xs, mobile),color:MUTED}}>{link.neighbourTier}</span>}
          </div>
          {link.sharedHistory&&<p style={{fontSize:proseFontSize(FS.sm,mobile),color:swatch.inkMag3,margin:'4px 0 0',lineHeight:1.4}}>{link.sharedHistory}</p>}
        </div>
        <span style={{fontSize:chromeFontSize(FS.xs, mobile),color:MUTED,flexShrink:0}}>{open?'▾':'▴'}</span>
      </button>
      {open&&<div style={{padding:'12px 14px',background:swatch['#FAF8F4'],borderTop:`1px solid ${st.border}`}}>
        {link.cause&&<div style={{marginBottom:10}}>
          <div style={{fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:700,color:swatch.inkMag3,marginBottom:4}}>Cause</div>
          <p style={{fontSize:proseFontSize(FS.sm,mobile),color:swatch.inkMag2,lineHeight:1.5,margin:0}}><MentionText text={link.cause} selfId={neighbourId}/></p>
        </div>}
        {link.diplomaticStatus&&<div style={{marginBottom:10}}>
          <div style={{fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:700,color:swatch.inkMag3,marginBottom:4}}>Diplomatic status</div>
          <p style={{fontSize:proseFontSize(FS.sm,mobile),color:swatch.inkMag2,lineHeight:1.5,margin:0}}><MentionText text={link.diplomaticStatus} selfId={neighbourId}/></p>
        </div>}
        {(link.tensions?.length>0||link.opportunities?.length>0)&&<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:10,marginBottom:10}}>
          {link.tensions?.length>0&&<div style={{background:swatch['#FAF8F4'],border:'1px solid #e8c0c0',padding:'8px 10px'}}>
            <div style={{fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:700,color:swatch.danger,marginBottom:5}}>Tensions</div>
            {link.tensions.map((t,i)=><div key={i} style={{fontSize:proseFontSize(FS.sm,mobile),color:swatch.inkMag2,marginBottom:3,lineHeight:1.4}}>• <MentionText text={t} selfId={neighbourId}/></div>)}
          </div>}
          {link.opportunities?.length>0&&<div style={{background:swatch['#FAF8F4'],border:'1px solid #e0d0b0',padding:'8px 10px'}}>
            <div style={{fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:700,color:swatch.inkMag,marginBottom:5}}>Opportunities</div>
            {link.opportunities.map((o,i)=><div key={i} style={{fontSize:proseFontSize(FS.sm,mobile),color:swatch.inkMag,marginBottom:3,lineHeight:1.4}}>• <MentionText text={o} selfId={neighbourId}/></div>)}
          </div>}
        </div>}
        {link.npcConnections?.length>0&&<div>
          <div style={{fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:700,color:swatch.info,marginBottom:6}}>NPC connections</div>
          {link.npcConnections.map((conn,i)=>(
            <div key={i} style={{background:swatch['#FAF8F4'],border:'1px solid #c0c8e8',borderLeft:'3px solid #2a3a7a',padding:'10px 12px',marginBottom:6}}>
              <div style={{display:'flex',alignItems:'flex-start',gap:8,marginBottom:8,flexWrap:'wrap'}}>
                <div style={{background:swatch['#FAF8F4'],border:'1px solid #c0c8e8',padding:'5px 9px',flexShrink:0}}>
                  <div style={{fontSize:chromeFontSize(FS.xs, mobile),fontWeight:700,color:swatch.inkMag}}>
                    {(() => {
                      // The primary side is a LOCAL NPC -> link to its card
                      // (rename-safe). neighbourNPCName stays plain (foreign).
                      const lid = localNpcId(index, conn.primaryNPCName);
                      return lid
                        ? <EntityLink id={lid} type="npc" fallback={conn.primaryNPCName} style={{fontSize:'inherit',fontWeight:700}} />
                        : conn.primaryNPCName;
                    })()}
                  </div>
                  <div style={{fontSize:chromeFontSize(FS.xxs, mobile),color:swatch.inkMag3}}>{copiedRoleAsHeld(peopleShownOf(settlement),{name:conn.primaryNPCName},conn.primaryNPCRole)}{settlement?.name?` · ${settlement.name}`:''}</div>
                </div>
                <span style={{fontSize: FS['14'],color:MUTED,padding:'4px 0',flexShrink:0}}>↔</span>
                <div style={{background:swatch['#EEF0FF'],border:'1px solid #c0c8e8',padding:'5px 9px',flexShrink:0}}>
                  <div style={{fontSize:chromeFontSize(FS.xs, mobile),fontWeight:700,color:swatch.info}}>{conn.neighbourNPCName||`Contact in ${link.neighbourName}`}</div>
                  <div style={{fontSize:chromeFontSize(FS.xxs, mobile),color:swatch['#5A6A9A']}}>{conn.neighbourNPCRole?`${conn.neighbourNPCRole} · `:''}  {link.neighbourName}</div>
                </div>
              </div>
              {conn.description&&<p style={{fontSize:proseFontSize(FS.sm,mobile),color:swatch.inkMag,lineHeight:1.5,margin:0}}><MentionText text={conn.description} selfId={neighbourId}/></p>}
            </div>
          ))}
        </div>}
        {link.tradeGoods?.length>0&&<div style={{marginTop:8}}>
          <div style={{fontSize:chromeFontSize(FS.xxs, mobile),fontWeight:700,color:swatch.inkMag3,marginBottom:5}}>Trade goods:</div>
          <div style={{display:'flex',flexWrap:'wrap',gap:4}}>{link.tradeGoods.map((g,i)=><Tag key={i} color="#1b1408">{g}</Tag>)}</div>
        </div>}
        {link.plotHooks?.length>0&&<div style={{marginTop:8}}>
          {link.plotHooks.map((h,i)=><PlotHook key={i} text={typeof h==='string'?h:Ti(h)}/>)}
        </div>}
      </div>}
    </div>
  );
}
import { copiedRoleAsHeld } from '../../data/copiedRoleAsHeld.js'; // CULTURE-TRUE 127 (127-33, 127-34): the one print door of a person's office; at the end of the file, so no cited line moves
import { peopleShownOf } from '../../domain/seat/rulerTitleShown.js'; // R90: the ruler by the official title, never by the trade
