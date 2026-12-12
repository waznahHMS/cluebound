// Evidence puzzles use curated case-specific material, not an external service.
export const labs = {
 'road-to-war': {
  title:'Reconstruct the July Crisis', prompt:'Put the simplified investigation sequence in order, from the immediate trigger to escalation. This is a causal reconstruction, not a claim that every decision happened in a strict sequence.',
  cards:[{id:'mobilize',text:'Mobilization and military preparations narrow options for diplomacy.'},{id:'trigger',text:'The Sarajevo assassination triggers the July Crisis.'},{id:'spread',text:'Alliance commitments and strategic interests draw in other powers.'}],
  order:['trigger','spread','mobilize'], orderFeedback:'Start with the immediate trigger; then consider the widening conflict and how military preparations increased pressure.',
  matchTitle:'Connect cause and effect', matchPrompt:'Select an evidence card, then select the interpretation it supports.',
  concepts:[{id:'pressure',text:'Diplomatic options narrow'},{id:'spark',text:'Immediate trigger'},{id:'network',text:'Conflict spreads through strategic relationships'}],
  matches:{e1:'spark',e2:'network',e3:'pressure'}, matchFeedback:'Think about the difference between the immediate trigger, the network of commitments and pressure on diplomacy.'
 },
 'vanishing-energy': {
  title:'Rebuild the energy pathway', prompt:'Arrange the steps from the stored energy to the energy transfers in the laboratory.',
  cards:[{id:'outputs',text:'Energy is transferred to light, motion and thermal energy.'},{id:'store',text:'Energy is stored chemically inside the battery.'},{id:'circuit',text:'The circuit transfers energy from the battery to the devices.'}],
  order:['store','circuit','outputs'], orderFeedback:'Begin at the energy store, then trace the circuit and finally the outputs.',
  matchTitle:'Track the missing energy', matchPrompt:'Select an evidence card, then select the concept it demonstrates.',
  concepts:[{id:'conserve',text:'Energy is conserved'},{id:'heat',text:'Energy is transferred to the surroundings as heat'},{id:'chemical',text:'Chemical energy is the original store'}],
  matches:{e1:'chemical',e2:'heat',e3:'conserve'}, matchFeedback:'Separate the original energy store, the thermal transfer and the conservation principle.'
 }
};
export const findLab=id=>labs[id];
export function available(state,c){return !!(c&&(state.completed[c.id]||(state.active?.id===c.id && state.active.unlocked.length===c.stages.length)));}
export function evaluateOrder(id,selection){const l=findLab(id);return !!l&&Array.isArray(selection)&&selection.length===l.order.length&&selection.every((v,i)=>v===l.order[i]);}
export function evaluateMatches(id,selection){const l=findLab(id);return !!l&&selection&&Object.keys(l.matches).every(k=>selection[k]===l.matches[k])&&Object.keys(selection).length===Object.keys(l.matches).length;}
export function markLab(state,c,kind,selection){if(!available(state,c)||!['order','match'].includes(kind))return {state,ok:false};const ok=kind==='order'?evaluateOrder(c.id,selection):evaluateMatches(c.id,selection);if(!ok)return {state,ok:false};return {state:{...state,labs:{...state.labs,[c.id]:{...state.labs?.[c.id],[kind]:true}}},ok:true};}
export function labCount(state){return Object.values(state.labs||{}).filter(l=>l.order&&l.match).length;}
