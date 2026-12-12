import {readDocumentCases} from './document-case.js';
import { energyCase } from './case-energy.js';
// Add cases with unique IDs and evidence IDs. No external API is required.
export const cases = [
  {
    id: 'road-to-war', number: '001', title: 'The Road to War', subject: 'History',
    difficulty: 'Beginner', duration: '8–12 min',
    summary: 'Investigate how a regional crisis escalated into World War I.',
    briefing: 'Europe is on the brink of a wider conflict. Examine three pieces of historical evidence and explain why a local crisis escalated into a world war.',
    objectives: ['Identify the immediate trigger of the July Crisis.', 'Explain how alliances and mobilization widened the conflict.', 'Distinguish an immediate trigger from underlying causes.'],
    stages: [
      { id:'trigger', label:'Recall and identify', question:'Which event triggered the July Crisis of 1914?',
        choices:['The assassination of Archduke Franz Ferdinand','The signing of the Treaty of Versailles','The Russian Revolution','The invasion of Poland'], correct:0,
        hint:'Focus on the incident in Sarajevo in June 1914.',
        rationale:'The assassination on 28 June 1914 triggered the July Crisis. It was an immediate trigger, not the sole cause.',
        evidence:{id:'e1', title:'The trigger', text:'The assassination of Archduke Franz Ferdinand in Sarajevo on 28 June 1914 triggered the July Crisis.', note:'Distinguish a trigger from longer-term causes.'}},
      { id:'alliances', label:'Analyze relationships', question:'Why did alliances matter as the July Crisis developed?',
        choices:['They prevented all other powers from becoming involved.','They made a regional conflict more likely to involve other powers.','They automatically ended every diplomatic negotiation.','They were created only after World War I.'], correct:1,
        hint:'Consider how commitments and strategic interests connect different countries.',
        rationale:'Alliance commitments and strategic interests helped broaden the crisis; they did not make every decision automatic.',
        evidence:{id:'e2',title:'Alliance systems',text:'Military alliances and strategic interests shaped which powers became involved in the conflict.',note:'A network of commitments can make a local conflict spread.'}},
      { id:'mobilization', label:'Connect cause and effect',question:'How did military mobilization contribute to escalation?',
        choices:['It permanently ended tensions.','It removed the need for governments to make decisions.','Military preparations increased pressure and narrowed diplomatic options.','It happened only after the war ended.'], correct:2,
        hint:'Think about the effect of preparations for war on the time available for diplomacy.',
        rationale:'Mobilization decisions and preparations contributed to escalation and compressed the time available to negotiate.',
        evidence:{id:'e3',title:'Mobilization',text:'Military mobilization and decisions contributed to escalation during the crisis.',note:'Escalation developed through choices as well as structural pressures.'}}
    ],
    verdict:{question:'What best explains the escalation?', choices:['The assassination alone caused the war.','A local trigger interacted with alliances, mobilization and tensions.','The war began because all states agreed to fight.'],correct:1,required:['e1','e2','e3'],feedback:'The immediate trigger does not explain the whole process. Revisit the alliance and mobilization evidence.', explanation:'The assassination triggered the July Crisis, while alliance commitments, mobilization and tensions contributed to its escalation.'},
    sourceNote:'Curated learning summary. The text is a simplified synthesis, not a primary-source quotation.',
    reading:[{label:'Imperial War Museums — 4 August 1914 factsheet',url:'https://www.iwm.org.uk/sites/default/files/press-release/4_August_1914_Factsheet.pdf'},{label:'Annika Mombauer — July Crisis 1914 (International Encyclopedia of the First World War)',url:'https://encyclopedia.1914-1918-online.net/wp-content/uploads/2023/01/ams/959198/pdf/1914-1918-Online-july_crisis_1914-2017-01-06.pdf'}]
  },
  energyCase,
  ...readDocumentCases()
];
export const findCase = id => cases.find(c => c.id === id);

export function registerCase(c){if(!findCase(c.id))cases.push(c);return findCase(c.id);}
