/* =====================================================================
   SCHOOL ARENA — SPORT-SPECIFIC SCORECARD ENGINE
   Runtime dependency: competition-types.js (loaded first, when present).
   The app can still render scorecards if that registry is unavailable.
   ===================================================================== */
(function (global) {
  'use strict';

  const FORMATS = {
    'TEAM-FOOTBALL': { template:'periods', label:'Football match scorecard', unit:'Goals', periods:['First half','Second half','Extra time'], eventOptions:['Goal','Penalty goal','Own goal','Yellow card','Red card','Substitution'], detailLabel:'Additional match notes', detailHint:'Use the event log for goals, cards and substitutions.' },
    'TEAM-NETBALL': { template:'periods', label:'Netball match scorecard', unit:'Goals', periods:['1st quarter','2nd quarter','3rd quarter','4th quarter','Extra time'], eventOptions:['Goal','Missed shot','Intercept','Rebound','Centre pass','Substitution'], detailLabel:'Player and match notes', detailHint:'Use the event log for shooting and key match events.' },
    'TEAM-BASKETBALL': { template:'periods', label:'Basketball match scorecard', unit:'Points', periods:['1st quarter','2nd quarter','3rd quarter','4th quarter','Overtime 1','Overtime 2'], eventOptions:['2-point field goal','3-point field goal','Free throw','Rebound','Assist','Steal','Block','Foul'], detailLabel:'Player box-score notes', detailHint:'Use the event log for player contributions; include rebounds, assists, steals, blocks and fouls in notes.' },
    'TEAM-VOLLEYBALL': { template:'sets', label:'Volleyball match scorecard', unit:'Sets won', sets:5, detailLabel:'Rotation / match notes', detailHint:'Optional: set notes, service runs, blocks and substitutions.' },
    'TEAM-HOCKEY': { template:'periods', label:'Field hockey match scorecard', unit:'Goals', periods:['1st quarter','2nd quarter','3rd quarter','4th quarter','Extra time'], eventOptions:['Field goal','Penalty corner goal','Penalty stroke goal','Green card','Yellow card','Red card','Substitution'], detailLabel:'Additional match notes', detailHint:'Use the event log for goals, penalty corners, cards and substitutions.' },
    'TEAM-CRICKET': { template:'cricket', label:'Cricket innings scorecard', unit:'Runs', detailLabel:'Batting and bowling scorebook', detailHint:'Enter batter and bowler figures, extras and fall of wickets. Use one row per player in the notes.' },
    'TEAM-RUGBY': { template:'periods', label:'Rugby match scorecard', unit:'Points', periods:['First half','Second half','Extra time'], eventOptions:['Try','Conversion','Penalty goal','Drop goal','Yellow card','Red card','Substitution'], detailLabel:'Additional match notes', detailHint:'Use the event log for tries, conversions, penalty goals, drop goals and cards.' },
    'TEAM-CHESS': { template:'chess', label:'Chess team match scorecard', unit:'Board points', boards:8, detailLabel:'Match notes', detailHint:'Record board order, player names, colour and result for each board.' },
    'TEAM-ATHLETICS': { template:'athletics', label:'Athletics meet scorecard', unit:'Team points', rows:10, detailLabel:'Meet notes', detailHint:'Enter each event result and the points awarded under the meet rules.' },
    'TEAM-RACQUET-TARGET': { template:'racquet', label:'Racquet & target scorecard', unit:'Games / points', sets:5, ends:6, detailLabel:'Match notes', detailHint:'Choose the actual discipline first: tennis, badminton, table tennis, squash or archery.' },

    'CLB-CHESS': { template:'chess', label:'Chess club scorecard', unit:'Board points', boards:8, detailLabel:'Match notes', detailHint:'Record each board result.' },
    'CLB-DEBATE': { template:'rubric', label:'Debate adjudication scorecard', max:10, criteria:['Argument and evidence','Organisation','Rebuttal','Delivery and clarity','Teamwork','Time management'], detailLabel:'Adjudicator comments', detailHint:'Score each criterion for both teams using the same scale.' },
    'CLB-SPELL': { template:'rounds', label:'Spelling bee scorecard', unit:'Correct words', rounds:['Round 1','Round 2','Semi-final','Final'], detailLabel:'Words / tie-break notes', detailHint:'Record correct answers or points in each round.' },
    'CLB-GARDEN': { template:'rubric', label:'Garden project scorecard', max:10, criteria:['Plant health and yield','Soil and compost care','Water efficiency','Biodiversity','Teamwork','Record keeping'], detailLabel:'Judge comments', detailHint:'Score each criterion for both projects.' },
    'CLB-MUSIC': { template:'rubric', label:'Music performance scorecard', max:10, criteria:['Pitch and rhythm','Tone and technique','Ensemble / harmony','Interpretation','Stage presence','Preparation'], detailLabel:'Adjudicator comments', detailHint:'Score each criterion for both performances.' },
    'CLB-ART': { template:'rubric', label:'Creative art scorecard', max:10, criteria:['Concept and originality','Composition','Technique and craft','Use of materials','Communication','Presentation'], detailLabel:'Judge comments', detailHint:'Score each criterion for both entries.' },
    'CLB-DRAMA': { template:'rubric', label:'Drama performance scorecard', max:10, criteria:['Acting and character','Voice and diction','Direction and staging','Story and structure','Ensemble work','Audience impact'], detailLabel:'Adjudicator comments', detailHint:'Score each criterion for both performances.' },
    'CLB-READING': { template:'rubric', label:'Reading and writing challenge scorecard', max:10, criteria:['Comprehension','Interpretation','Evidence and detail','Vocabulary','Originality','Presentation'], detailLabel:'Judge comments', detailHint:'Score each criterion for both entries.' },
    'CLB-MEDIA': { template:'rubric', label:'Media project scorecard', max:10, criteria:['Story and purpose','Image / sound quality','Editing and craft','Ethics and consent','Creativity','Presentation'], detailLabel:'Judge comments', detailHint:'Score each criterion for both entries.' },
    'CLB-GAMES': { template:'rounds', label:'Board games match scorecard', unit:'Game points', rounds:['Game 1','Game 2','Game 3','Game 4','Game 5'], detailLabel:'Match notes', detailHint:'Enter points for each game or round.' },

    'SOC-STEM': { template:'rubric', label:'STEM and robotics challenge scorecard', max:10, criteria:['Problem solving','Design and build','Functionality','Testing and iteration','Teamwork','Presentation'], detailLabel:'Judge comments', detailHint:'Score each criterion for both teams.' },
    'SOC-ECO': { template:'rubric', label:'Eco challenge scorecard', max:10, criteria:['Environmental impact','Evidence and research','Practical action','Innovation','Community participation','Presentation'], detailLabel:'Judge comments', detailHint:'Score each criterion for both entries.' },
    'SOC-SCIENCE': { template:'rubric', label:'Science inquiry scorecard', max:10, criteria:['Question and hypothesis','Method and safety','Evidence and data','Scientific reasoning','Conclusion','Communication'], detailLabel:'Judge comments', detailHint:'Score each criterion for both projects.' },
    'SOC-SERVICE': { template:'rubric', label:'Community service scorecard', max:10, criteria:['Community need','Planning','Participation','Impact and evidence','Sustainability','Reflection'], detailLabel:'Judge comments', detailHint:'Score each criterion for both projects.' },
    'SOC-ENTERPRISE': { template:'rubric', label:'Enterprise challenge scorecard', max:10, criteria:['Product / service idea','Customer value','Budget and finance','Marketing','Operations','Pitch and presentation'], detailLabel:'Judge comments', detailHint:'Score each criterion for both teams.' },
    'SOC-HISTORY': { template:'rubric', label:'History and heritage scorecard', max:10, criteria:['Historical accuracy','Research and sources','Interpretation','Cultural respect','Creativity','Presentation'], detailLabel:'Judge comments', detailHint:'Score each criterion for both entries.' },
    'SOC-MUN': { template:'rubric', label:'Model UN delegate / resolution scorecard', max:10, criteria:['Policy knowledge','Diplomacy','Speaking and persuasion','Negotiation','Resolution quality','Procedure and teamwork'], detailLabel:'Chair / adjudicator comments', detailHint:'Score each delegation or resolution using the same scale.' },
    'SOC-WELLNESS': { template:'rubric', label:'Wellness challenge scorecard', max:10, criteria:['Wellbeing knowledge','Inclusivity','Safe practice','Participation','Practical impact','Communication'], detailLabel:'Judge comments', detailHint:'Score each team or activity entry.' }
  };

  const $ = (root, selector) => root.querySelector(selector);
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const val = (root, key) => { const el = $(root, `[data-sc="${key}"]`); return el ? String(el.value == null ? '' : el.value).trim() : ''; };
  const num = value => value === '' || value == null ? 0 : Number(value);
  const fmt = n => Number.isInteger(Number(n)) ? String(Number(n)) : (Number(n) === 0.5 ? '½' : Number(n).toFixed(1));
  const fmtOvers = s => s ? `${s} ov` : '';
  const teamName = (f, side) => side === 'home' ? (f.homeName || 'Home') : (f.awayName || 'Away');

  function getTemplate(f) {
    const cfg = FORMATS[f.activityId] || {template:'periods',label:'Match scorecard',unit:'Points',periods:['Period 1','Period 2'],detailLabel:'Match notes',detailHint:'Record key events and player contributions.'};
    let out = {...cfg};
    try {
      if (typeof getCompetitionType === 'function') {
        const comp = getCompetitionType(f.format || '');
        if (comp && comp.scoring === 'none') out = {template:'showcase',label:'Showcase / exhibition record',detailLabel:'Programme and awards',detailHint:'A showcase is recorded for participation and display; it does not create league points.'};
        else if (comp && comp.scoring === 'points_place' && f.activityId === 'TEAM-ATHLETICS') out = {...cfg,template:'athletics'};
        else if (comp && comp.scoring === 'judged' && cfg.template === 'periods') out = {...cfg,template:'rubric',criteria:['Knowledge and preparation','Quality of work','Technique','Creativity','Teamwork','Presentation'],max:10};
      }
    } catch (_) { /* keep the built-in activity format */ }
    return out;
  }

  function field(key, label, value, type='number', attrs='') {
    return `<label class="sc-field"><span>${esc(label)}</span><input type="${type}" data-sc="${esc(key)}" value="${esc(value == null ? '' : value)}" ${type==='number'?'min="0" step="0.5"':''} ${attrs}></label>`;
  }
  function textField(key, label, value, placeholder='') {
    return `<label class="sc-field"><span>${esc(label)}</span><input type="text" data-sc="${esc(key)}" value="${esc(value || '')}" placeholder="${esc(placeholder)}"></label>`;
  }
  function area(key, label, value, placeholder, hint='') {
    return `<label class="sc-field sc-wide"><span>${esc(label)}</span><textarea data-sc="${esc(key)}" rows="3" placeholder="${esc(placeholder || '')}">${esc(value || '')}</textarea>${hint?`<small>${esc(hint)}</small>`:''}</label>`;
  }
  function pairHeading(a, b) {
    return `<div class="sc-team-head"><b>${esc(a)}</b><span>·</span><b>${esc(b)}</b></div>`;
  }
  function eventLogForm(cfg,data,f) {
    const types=cfg.eventOptions||[];
    if(!types.length) return '';
    const rows=Array.from({length:10},(_,i)=>{const r=data.events?.[i]||{};return `<tr><th>${i+1}</th><td><select data-sc="event_${i}_period"><option value="">—</option>${(cfg.periods||[]).map(p=>`<option ${r.period===p?'selected':''}>${esc(p)}</option>`).join('')}</select></td><td><select data-sc="event_${i}_team"><option value="">—</option><option value="home" ${r.team==='home'?'selected':''}>${esc(teamName(f,'home'))}</option><option value="away" ${r.team==='away'?'selected':''}>${esc(teamName(f,'away'))}</option></select></td><td><input type="text" data-sc="event_${i}_player" value="${esc(r.player||'')}" placeholder="Player"></td><td><select data-sc="event_${i}_type"><option value="">—</option>${types.map(t=>`<option ${r.type===t?'selected':''}>${esc(t)}</option>`).join('')}</select></td><td><input type="text" data-sc="event_${i}_time" value="${esc(r.time||'')}" placeholder="Min"></td></tr>`;}).join('');
    return `<h4 class="sc-section-title">Scoring and match events</h4><div class="sc-table-wrap"><table class="sc-table sc-events"><thead><tr><th>#</th><th>Period</th><th>Team</th><th>Player</th><th>Event</th><th>Time</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  function periodForm(cfg, data, f) {
    const periods = cfg.periods || ['Period 1','Period 2'];
    return `${pairHeading(teamName(f,'home'),teamName(f,'away'))}<div class="sc-table-wrap"><table class="sc-table"><thead><tr><th>Period</th><th>${esc(teamName(f,'home'))}</th><th>${esc(teamName(f,'away'))}</th></tr></thead><tbody>${periods.map((p,i)=>`<tr><th>${esc(p)}</th><td><input type="number" min="0" step="1" data-sc="period_${i}_home" value="${esc(data.periods?.[i]?.home ?? '')}"></td><td><input type="number" min="0" step="1" data-sc="period_${i}_away" value="${esc(data.periods?.[i]?.away ?? '')}"></td></tr>`).join('')}</tbody></table></div>${eventLogForm(cfg,data,f)}${area('details',cfg.detailLabel || 'Match notes',data.details || '', 'Record additional player and match notes...',cfg.detailHint || '')}`;
  }
  function setsForm(cfg, data, f, racquet=false) {
    const sets = cfg.sets || 5;
    return `${pairHeading(teamName(f,'home'),teamName(f,'away'))}<p class="sc-hint">Enter the points in each set. The match score is calculated from sets won.</p><div class="sc-table-wrap"><table class="sc-table"><thead><tr><th>Set</th><th>${esc(teamName(f,'home'))}</th><th>${esc(teamName(f,'away'))}</th></tr></thead><tbody>${Array.from({length:sets},(_,i)=>`<tr><th>Set ${i+1}</th><td><input type="number" min="0" step="1" data-sc="set_${i}_home" value="${esc(data.sets?.[i]?.home ?? '')}"></td><td><input type="number" min="0" step="1" data-sc="set_${i}_away" value="${esc(data.sets?.[i]?.away ?? '')}"></td></tr>`).join('')}</tbody></table></div>${area('details',cfg.detailLabel || 'Match notes',data.details || '',racquet?'Record tie-breaks, service changes, penalties or match notes.':'Record rotations, substitutions, service runs and key player contributions.',cfg.detailHint || '')}`;
  }
  function cricketForm(data, f) {
    const side = (key,name) => {
      const batters=Array.from({length:11},(_,i)=>{const r=data[`${key}Batters`]?.[i]||{};return `<tr><th>${i+1}</th><td><input type="text" data-sc="${key}_batter_${i}_name" value="${esc(r.name||'')}" placeholder="Batter"></td><td><input type="number" min="0" data-sc="${key}_batter_${i}_runs" value="${esc(r.runs??'')}"></td><td><input type="number" min="0" data-sc="${key}_batter_${i}_balls" value="${esc(r.balls??'')}"></td><td><input type="number" min="0" data-sc="${key}_batter_${i}_fours" value="${esc(r.fours??'')}"></td><td><input type="number" min="0" data-sc="${key}_batter_${i}_sixes" value="${esc(r.sixes??'')}"></td><td><input type="text" data-sc="${key}_batter_${i}_dismissal" value="${esc(r.dismissal||'')}" placeholder="How out / not out"></td></tr>`;}).join('');
      const bowlers=Array.from({length:6},(_,i)=>{const r=data[`${key}Bowlers`]?.[i]||{};return `<tr><th>${i+1}</th><td><input type="text" data-sc="${key}_bowler_${i}_name" value="${esc(r.name||'')}" placeholder="Bowler"></td><td><input type="text" data-sc="${key}_bowler_${i}_overs" value="${esc(r.overs||'')}" placeholder="4.0"></td><td><input type="number" min="0" data-sc="${key}_bowler_${i}_maidens" value="${esc(r.maidens??'')}"></td><td><input type="number" min="0" data-sc="${key}_bowler_${i}_runs" value="${esc(r.runs??'')}"></td><td><input type="number" min="0" data-sc="${key}_bowler_${i}_wickets" value="${esc(r.wickets??'')}"></td></tr>`;}).join('');
      return `<section class="sc-inning"><h4>${esc(name)} innings</h4><div class="sc-grid3">${field(`${key}Runs`,'Runs',data[`${key}Runs`] ?? '')}${field(`${key}Wickets`,'Wickets',data[`${key}Wickets`] ?? '')}${textField(`${key}Overs`,'Overs',data[`${key}Overs`] ?? '','e.g. 20.0')}</div>${field(`${key}Extras`,'Extras',data[`${key}Extras`] ?? '')}<h4>Batting</h4><div class="sc-table-wrap"><table class="sc-table sc-cricket"><thead><tr><th>#</th><th>Batter</th><th>R</th><th>B</th><th>4s</th><th>6s</th><th>Dismissal</th></tr></thead><tbody>${batters}</tbody></table></div><h4>Bowling</h4><div class="sc-table-wrap"><table class="sc-table sc-cricket"><thead><tr><th>#</th><th>Bowler</th><th>O</th><th>M</th><th>R</th><th>W</th></tr></thead><tbody>${bowlers}</tbody></table></div></section>`;
    };
    return `${side('home',teamName(f,'home'))}${side('away',teamName(f,'away'))}${area('details','Innings notes',data.details || '', 'Record fall of wickets, powerplay scores, run-outs, extras or match conditions.')}`;
  }
  function chessForm(cfg, data, f) {
    const count = cfg.boards || 8;
    return `<p class="sc-hint">Award 1 point for a win, ½ for a draw and 0 for a loss. The team totals are calculated automatically.</p><div class="sc-table-wrap"><table class="sc-table sc-chess"><thead><tr><th>Board</th><th>${esc(teamName(f,'home'))} player</th><th>${esc(teamName(f,'away'))} player</th><th>Result</th></tr></thead><tbody>${Array.from({length:count},(_,i)=>{const b=data.boards?.[i]||{};return `<tr><th>${i+1}</th><td><input type="text" data-sc="board_${i}_home" value="${esc(b.home||'')}" placeholder="Player"></td><td><input type="text" data-sc="board_${i}_away" value="${esc(b.away||'')}" placeholder="Player"></td><td><select data-sc="board_${i}_result"><option value="">—</option><option value="1" ${String(b.result)==='1'?'selected':''}>Home wins</option><option value="0.5" ${String(b.result)==='0.5'?'selected':''}>Draw</option><option value="0" ${String(b.result)==='0'?'selected':''}>Away wins</option></select></td></tr>`;}).join('')}</tbody></table></div>${area('details',cfg.detailLabel || 'Match notes',data.details || '', 'Optional: colour, opening, time control, penalties or notes.')}`;
  }
  function athleticsForm(cfg, data, f) {
    const defaultTeams = f.kind === 'inter_house' ? ['Kudu House','Eagle House','Lion House','Baobab House'] : [teamName(f,'home'),teamName(f,'away'),'',''];
    const names = data.teamNames || defaultTeams;
    const teamFields = `<div class="sc-team-config"><h4>Meet teams / houses</h4><div class="sc-grid2">${names.map((n,i)=>textField(`team_${i}`,`Team ${i+1}`,n,`Team or house ${i+1}`)).join('')}</div></div>`;
    const rows = Array.from({length:cfg.rows||10},(_,i)=>{const r=data.events?.[i]||{};return `<tr><th>${i+1}</th><td><input type="text" data-sc="event_${i}_event" value="${esc(r.event||'')}" placeholder="100m / Long jump"></td><td><input type="text" data-sc="event_${i}_athlete" value="${esc(r.athlete||'')}" placeholder="Learner"></td><td><select data-sc="event_${i}_team"><option value="">—</option>${names.map((n,j)=>`<option value="${j}" ${String(r.team)===String(j)?'selected':''}>${esc(n || `Team ${j+1}`)}</option>`).join('')}</select></td><td><input type="text" data-sc="event_${i}_mark" value="${esc(r.mark||'')}" placeholder="12.4"></td><td><input type="text" data-sc="event_${i}_unit" value="${esc(r.unit||'')}" placeholder="s / m"></td><td><input type="number" min="1" step="1" data-sc="event_${i}_place" value="${esc(r.place??'')}" placeholder="1"></td><td><input type="number" min="0" step="0.5" data-sc="event_${i}_points" value="${esc(r.points??'')}" placeholder="5"></td></tr>`;}).join('');
    return `${teamFields}<p class="sc-hint">Add track, field or cross-country results. Points are entered according to the rules selected for this meet; the card totals every team separately.</p><div class="sc-table-wrap"><table class="sc-table sc-athletics"><thead><tr><th>#</th><th>Event</th><th>Athlete</th><th>Team / house</th><th>Mark</th><th>Unit</th><th>Place</th><th>Pts</th></tr></thead><tbody>${rows}</tbody></table></div>${area('details',cfg.detailLabel || 'Meet notes',data.details || '', 'Record age groups, heats, lane assignments, records or protests.')}`;
  }
  function racquetForm(cfg,data,f) {
    const d = data.discipline || 'Tennis';
    const names=['Tennis','Badminton','Table Tennis','Squash','Archery'];
    return `<label class="sc-field sc-wide"><span>Discipline</span><select data-sc="discipline">${names.map(n=>`<option ${d===n?'selected':''}>${n}</option>`).join('')}</select></label>
      <div class="sc-discipline-panel" data-panel="sets" ${d==='Archery'?'hidden':''}>${setsForm(cfg,{...data,sets:data.sets||[]},f,true)}<p class="sc-hint">Tennis is decided by sets. Badminton, table tennis and squash are decided by games; enter each game score above.</p></div>
      <div class="sc-discipline-panel" data-panel="archery" ${d!=='Archery'?'hidden':''}><p class="sc-hint">Enter each end's total points. Add the official number of ends used in this competition.</p><div class="sc-table-wrap"><table class="sc-table"><thead><tr><th>End</th><th>${esc(teamName(f,'home'))}</th><th>${esc(teamName(f,'away'))}</th></tr></thead><tbody>${Array.from({length:cfg.ends||6},(_,i)=>`<tr><th>${i+1}</th><td><input type="number" min="0" data-sc="end_${i}_home" value="${esc(data.ends?.[i]?.home??'')}"></td><td><input type="number" min="0" data-sc="end_${i}_away" value="${esc(data.ends?.[i]?.away??'')}"></td></tr>`).join('')}</tbody></table></div></div>
      ${area('details',cfg.detailLabel || 'Match notes',data.details || '', 'Record court, category, tie-breaks, target distance or officiating notes.')}`;
  }
  function rubricForm(cfg,data,f) {
    const criteria=cfg.criteria||['Accuracy','Technique','Creativity','Teamwork','Presentation','Overall quality'];
    return `${pairHeading(teamName(f,'home'),teamName(f,'away'))}<p class="sc-hint">Score each criterion from 0 to ${cfg.max||10}. Use the same scale for both entries. Total scores are calculated automatically.</p><div class="sc-table-wrap"><table class="sc-table"><thead><tr><th>Criterion</th><th>${esc(teamName(f,'home'))}</th><th>${esc(teamName(f,'away'))}</th></tr></thead><tbody>${criteria.map((c,i)=>`<tr><th>${esc(c)}<small> / ${cfg.max||10}</small></th><td><input type="number" min="0" max="${cfg.max||10}" step="0.5" data-sc="criterion_${i}_home" value="${esc(data.criteria?.[i]?.home??'')}"></td><td><input type="number" min="0" max="${cfg.max||10}" step="0.5" data-sc="criterion_${i}_away" value="${esc(data.criteria?.[i]?.away??'')}"></td></tr>`).join('')}</tbody></table></div>${area('details',cfg.detailLabel || 'Judge comments',data.details || '', 'Explain the strongest points and any deductions.')}`;
  }
  function roundsForm(cfg,data,f) {
    const rounds=cfg.rounds||['Round 1','Round 2','Final'];
    return `${pairHeading(teamName(f,'home'),teamName(f,'away'))}<div class="sc-table-wrap"><table class="sc-table"><thead><tr><th>Round</th><th>${esc(teamName(f,'home'))}</th><th>${esc(teamName(f,'away'))}</th></tr></thead><tbody>${rounds.map((r,i)=>`<tr><th>${esc(r)}</th><td><input type="number" min="0" step="1" data-sc="round_${i}_home" value="${esc(data.rounds?.[i]?.home??'')}"></td><td><input type="number" min="0" step="1" data-sc="round_${i}_away" value="${esc(data.rounds?.[i]?.away??'')}"></td></tr>`).join('')}</tbody></table></div>${area('details',cfg.detailLabel || 'Round notes',data.details || '', 'Record words, attempts, tie-breaks or the game played in each round.')}`;
  }
  function showcaseForm(data) {
    return `<div class="notice">This competition type is non-scoring. Use the record for programme notes, entries and awards only; it will not add points to league standings.</div>${area('participants','Entries / participants',data.participants || '', 'List teams, learners, performances, displays or exhibition entries.')}${area('details','Programme and awards',data.details || '', 'Record award recipients, commendations, display notes or participation.')}`;
  }

  function renderForm(f) {
    const cfg=getTemplate(f);
    const saved=f.scorecard || f.pending?.scorecard || {};
    const data=saved.data || {};
    let body='';
    if (cfg.template==='periods') body=periodForm(cfg,data,f);
    else if (cfg.template==='sets') body=setsForm(cfg,data,f);
    else if (cfg.template==='cricket') body=cricketForm(data,f);
    else if (cfg.template==='chess') body=chessForm(cfg,data,f);
    else if (cfg.template==='athletics') body=athleticsForm(cfg,data,f);
    else if (cfg.template==='racquet') body=racquetForm(cfg,data,f);
    else if (cfg.template==='rubric') body=rubricForm(cfg,data,f);
    else if (cfg.template==='rounds') body=roundsForm(cfg,data,f);
    else body=showcaseForm(data);
    return `<div class="sc-form" data-template="${esc(cfg.template)}" data-activity="${esc(f.activityId)}">
      <div class="sc-intro"><span class="tag dark">${esc(cfg.label)}</span><p>${esc(f.format || 'Competition result')} · ${esc(f.date || '')}</p><h3>${esc(f.homeName)} <span>vs</span> ${esc(f.awayName)}</h3></div>
      ${body}
      <hr><label class="sc-field sc-wide"><span>Result summary / official comments</span><textarea data-sc="summary" rows="2" placeholder="Optional summary of the result">${esc(saved.summary || f.summary || '')}</textarea></label>
      <div class="sc-validation" hidden></div>
      <div class="sc-total-preview" id="scLivePreview">Totals are calculated when you save the scorecard.</div>
      <button type="button" class="btn full gold" data-a="scsave" data-v="${esc(f.id)}">${f.status==='completed'?'Save scorecard update':'Save scorecard result'}</button>
      <p class="sc-footnote">${f.kind==='inter_house'?'Inter-house result':'Inter-school / activity result'} · ${esc(cfg.unit || (cfg.template==='rubric'?'Rubric points':'Score'))}. The administrator publishes results immediately; other roles submit for confirmation, as before.</p>
    </div>`;
  }

  function collect(f,root) {
    if (!root) return {error:'The scorecard form could not be found.'};
    const cfg=getTemplate(f), type=cfg.template, data={};
    const summary=val(root,'summary');
    let home=0,away=0,displayHome='',displayAway='',displaySummary='';
    const pairRows=(prefix,labels)=>{
      const rows=[]; let entered=false;
      labels.forEach((label,i)=>{
        const h=val(root,`${prefix}_${i}_home`),a=val(root,`${prefix}_${i}_away`);
        if(h!==''||a!=='') entered=true;
        if((h==='') !== (a==='')) throw new Error(`Enter both sides for ${label}.`);
        if(h!==''||a!=='') rows.push({label,home:num(h),away:num(a)});
      });
      if(!entered) throw new Error('Enter at least one scoring period or round.');
      return rows;
    };
    try {
      if(type==='periods') {
        data.periods=pairRows('period',cfg.periods||[]);
        home=data.periods.reduce((s,r)=>s+r.home,0); away=data.periods.reduce((s,r)=>s+r.away,0);
        data.events=[];
        for(let i=0;i<10;i++){
          const period=val(root,`event_${i}_period`),team=val(root,`event_${i}_team`),player=val(root,`event_${i}_player`),event=val(root,`event_${i}_type`),time=val(root,`event_${i}_time`);
          if(!period&&!team&&!player&&!event&&!time) continue;
          if(!team||!event) throw new Error(`Choose a team and event for match log row ${i+1}.`);
          data.events.push({period,team,teamName:teamName(f,team),player,event,time});
        }
        data.details=val(root,'details'); displayHome=fmt(home); displayAway=fmt(away); displaySummary='';
      } else if(type==='sets') {
        data.sets=pairRows('set',Array.from({length:cfg.sets||5},(_,i)=>`Set ${i+1}`));
        home=data.sets.filter(r=>r.home>r.away).length; away=data.sets.filter(r=>r.away>r.home).length;
        displayHome=fmt(home); displayAway=fmt(away); data.details=val(root,'details');
        if(home===away) throw new Error('The match needs a winner. Check the set scores.');
      } else if(type==='cricket') {
        ['home','away'].forEach(side=>{
          const runs=val(root,`${side}Runs`), wickets=val(root,`${side}Wickets`),overs=val(root,`${side}Overs`),extras=val(root,`${side}Extras`);
          if(runs==='') throw new Error(`Enter the ${side==='home'?'home':'away'} innings runs.`);
          data[`${side}Runs`]=num(runs);data[`${side}Wickets`]=wickets===''?null:num(wickets);data[`${side}Overs`]=overs;data[`${side}Extras`]=extras===''?0:num(extras);
          data[`${side}Batters`]=[];data[`${side}Bowlers`]=[];
          for(let i=0;i<11;i++){const name=val(root,`${side}_batter_${i}_name`),br=val(root,`${side}_batter_${i}_runs`),balls=val(root,`${side}_batter_${i}_balls`),fours=val(root,`${side}_batter_${i}_fours`),sixes=val(root,`${side}_batter_${i}_sixes`),dismissal=val(root,`${side}_batter_${i}_dismissal`);if(name||br!==''||balls!==''||fours!==''||sixes!==''||dismissal)data[`${side}Batters`].push({name,runs:br===''?null:num(br),balls:balls===''?null:num(balls),fours:fours===''?null:num(fours),sixes:sixes===''?null:num(sixes),dismissal});}
          for(let i=0;i<6;i++){const name=val(root,`${side}_bowler_${i}_name`),oversBowled=val(root,`${side}_bowler_${i}_overs`),maidens=val(root,`${side}_bowler_${i}_maidens`),bruns=val(root,`${side}_bowler_${i}_runs`),wicketsBowled=val(root,`${side}_bowler_${i}_wickets`);if(name||oversBowled||maidens!==''||bruns!==''||wicketsBowled!=='')data[`${side}Bowlers`].push({name,overs:oversBowled,maidens:maidens===''?null:num(maidens),runs:bruns===''?null:num(bruns),wickets:wicketsBowled===''?null:num(wicketsBowled)});}
        });
        home=data.homeRuns;away=data.awayRuns;
        displayHome=`${home}${data.homeWickets==null?'':`/${data.homeWickets}`}${fmtOvers(data.homeOvers) ? ` (${fmtOvers(data.homeOvers)})`:''}`;
        displayAway=`${away}${data.awayWickets==null?'':`/${data.awayWickets}`}${fmtOvers(data.awayOvers) ? ` (${fmtOvers(data.awayOvers)})`:''}`;
        data.details=val(root,'details');
      } else if(type==='chess') {
        data.boards=[];
        for(let i=0;i<(cfg.boards||8);i++){
          const result=val(root,`board_${i}_result`),hp=val(root,`board_${i}_home`),ap=val(root,`board_${i}_away`);
          if(!result) continue;
          if(!hp||!ap) throw new Error(`Enter both player names for Board ${i+1}.`);
          const score=num(result);home+=score;away+=1-score;data.boards.push({board:i+1,home:hp,away:ap,result:score});
        }
        if(!data.boards.length) throw new Error('Enter at least one completed board result.');
        data.details=val(root,'details');displayHome=fmt(home);displayAway=fmt(away);
      } else if(type==='athletics') {
        data.teamNames=Array.from({length:4},(_,i)=>val(root,`team_${i}`));
        data.events=[];const totals=[0,0,0,0];
        for(let i=0;i<(cfg.rows||10);i++){
          const event=val(root,`event_${i}_event`),athlete=val(root,`event_${i}_athlete`),team=val(root,`event_${i}_team`),mark=val(root,`event_${i}_mark`),unit=val(root,`event_${i}_unit`),place=val(root,`event_${i}_place`),points=val(root,`event_${i}_points`);
          if(!event&&!athlete&&team===''&&!mark&&!place&&points==='') continue;
          if(!event||!athlete||team==='') throw new Error(`Complete the event, athlete and team for meet row ${i+1}.`);
          if(points==='') throw new Error(`Enter the points awarded for meet row ${i+1}.`);
          const idx=num(team);if(idx<0||idx>3) throw new Error('Choose a valid team for every event row.');
          totals[idx]+=num(points);data.events.push({event,athlete,team:idx,teamName:data.teamNames[idx]||`Team ${idx+1}`,mark,unit,place:place===''?null:num(place),points:num(points)});
        }
        if(!data.events.length) throw new Error('Enter at least one event result.');
        data.teamTotals=data.teamNames.map((name,i)=>({name:name||`Team ${i+1}`,points:totals[i]})).filter((x,i)=>data.teamNames[i]||totals[i]>0);
        if(data.teamTotals.length<2) throw new Error('Enter at least two team / house names.');
        home=totals[0];away=totals[1];displayHome=fmt(home);displayAway=fmt(away);data.details=val(root,'details');
      } else if(type==='racquet') {
        data.discipline=val(root,'discipline')||'Tennis';data.details=val(root,'details');
        if(data.discipline==='Archery') {
          data.ends=pairRows('end',Array.from({length:cfg.ends||6},(_,i)=>`End ${i+1}`));
          home=data.ends.reduce((s,r)=>s+r.home,0);away=data.ends.reduce((s,r)=>s+r.away,0);
          displayHome=fmt(home);displayAway=fmt(away);
        } else {
          data.sets=pairRows('set',Array.from({length:cfg.sets||5},(_,i)=>`Game ${i+1}`));
          home=data.sets.filter(r=>r.home>r.away).length;away=data.sets.filter(r=>r.away>r.home).length;
          if(home===away) throw new Error('The match needs a winner. Check the game scores.');
          displayHome=fmt(home);displayAway=fmt(away);
        }
      } else if(type==='rubric') {
        const criteria=cfg.criteria||[];data.criteria=[];let used=0;
        criteria.forEach((label,i)=>{
          const h=val(root,`criterion_${i}_home`),a=val(root,`criterion_${i}_away`);
          if(h!==''||a!=='') used++;
          if((h==='') !== (a==='')) throw new Error(`Enter both scores for ${label}.`);
          if(h!==''||a!=='') {const hv=num(h),av=num(a),max=cfg.max||10;if(hv>max||av>max) throw new Error(`${label} cannot exceed ${max}.`);home+=hv;away+=av;data.criteria.push({label,home:hv,away:av});}
        });
        if(!used) throw new Error('Enter at least one judged criterion.');
        data.details=val(root,'details');displayHome=fmt(home);displayAway=fmt(away);
      } else if(type==='rounds') {
        data.rounds=pairRows('round',cfg.rounds||[]);home=data.rounds.reduce((s,r)=>s+r.home,0);away=data.rounds.reduce((s,r)=>s+r.away,0);data.details=val(root,'details');displayHome=fmt(home);displayAway=fmt(away);
      } else {
        data.participants=val(root,'participants');data.details=val(root,'details');
        return {scorecard:{templateId:'showcase',templateLabel:cfg.label,scoring:'none',countsForStandings:false,displayHome:'',displayAway:'',displaySummary:'Showcase record',summary,recordedAt:new Date().toISOString(),data},homeScore:null,awayScore:null,summary,scoring:'none'};
      }
    } catch(err) { return {error:err.message}; }
    const scorecard={templateId:type,templateLabel:cfg.label,scoring:'numeric',displayHome,displayAway,displaySummary,summary,recordedAt:new Date().toISOString(),data};
    return {scorecard,homeScore:home,awayScore:away,summary,scoring:'numeric'};
  }

  function tableView(headers,rows) {
    return `<div class="sc-table-wrap"><table class="sc-table"><thead><tr>${headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map(row=>`<tr>${row.map(v=>`<td>${esc(v==null?'—':v)}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${headers.length}">No detail recorded.</td></tr>`}</tbody></table></div>`;
  }
  function renderView(f) {
    const sc=f.scorecard || f.pending?.scorecard;
    const cfg=getTemplate(f);
    if(!sc) return `<div class="sc-view"><span class="tag dark">${esc(cfg.label)}</span><h3>${esc(f.homeName)} <span>vs</span> ${esc(f.awayName)}</h3><div class="notice">No detailed scorecard has been recorded yet. This is the score format for ${esc((f.activityId||'').replace(/^TEAM-|^CLB-|^SOC-/,'').replace(/-/g,' '))}.</div>${renderPreview(cfg,f)}</div>`;
    const data=sc.data||{};let detail='';
    if(sc.templateId==='periods') detail=tableView(['Period',teamName(f,'home'),teamName(f,'away')],(data.periods||[]).map(r=>[r.label,r.home,r.away]))+((data.events||[]).length?tableView(['Period','Team','Player','Event','Time'],data.events.map(r=>[r.period,r.teamName||r.team,r.player,r.event,r.time])):'');
    else if(sc.templateId==='sets') detail=tableView(['Set',teamName(f,'home'),teamName(f,'away')],(data.sets||[]).map((r,i)=>[`Set ${i+1}`,r.home,r.away]));
    else if(sc.templateId==='cricket') detail=['home','away'].map(side=>`<h4>${esc(teamName(f,side))} innings · ${esc(data[side+'Runs']??0)}/${esc(data[side+'Wickets']??'—')} (${esc(data[side+'Overs']||'overs not entered')})</h4><p class="sc-muted">Extras: ${esc(data[side+'Extras']??0)}</p>${tableView(['Batter','R','B','4s','6s','Dismissal'],(data[side+'Batters']||[]).map(r=>[r.name,r.runs,r.balls,r.fours,r.sixes,r.dismissal]))}${tableView(['Bowler','O','M','R','W'],(data[side+'Bowlers']||[]).map(r=>[r.name,r.overs,r.maidens,r.runs,r.wickets]))}`).join('');
    else if(sc.templateId==='chess') detail=tableView(['Board','Home player','Away player','Result'],(data.boards||[]).map(b=>[b.board,b.home,b.away,b.result===1?'Home win':b.result===0?'Away win':'Draw']));
    else if(sc.templateId==='athletics') detail=`${tableView(['Team / house','Points'],(data.teamTotals||[]).map(t=>[t.name,t.points]))}${tableView(['Event','Athlete','Team','Mark','Place','Points'],(data.events||[]).map(r=>[r.event,r.athlete,r.teamName,r.mark?`${r.mark} ${r.unit||''}`.trim():'—',r.place,r.points]))}`;
    else if(sc.templateId==='racquet') detail=data.discipline==='Archery'?tableView(['End',teamName(f,'home'),teamName(f,'away')],(data.ends||[]).map((r,i)=>[i+1,r.home,r.away])):tableView([data.discipline||'Game',teamName(f,'home'),teamName(f,'away')],(data.sets||[]).map((r,i)=>[`${data.discipline==='Tennis'?'Set':'Game'} ${i+1}`,r.home,r.away]));
    else if(sc.templateId==='rubric') detail=tableView(['Criterion',teamName(f,'home'),teamName(f,'away')],(data.criteria||[]).map(r=>[r.label,r.home,r.away]));
    else if(sc.templateId==='rounds') detail=tableView(['Round',teamName(f,'home'),teamName(f,'away')],(data.rounds||[]).map(r=>[r.label,r.home,r.away]));
    else if(sc.templateId==='showcase') detail=`<div class="notice">Non-competitive showcase · no league points awarded.</div><h4>Entries / participants</h4><p>${esc(data.participants||'—')}</p>`;
    const hasScores=sc.scoring!=='none';
    const score=hasScores?`<div class="sc-final-score"><div><small>${esc(f.homeName)}</small><strong>${esc(sc.displayHome ?? f.homeScore)}</strong></div><span>–</span><div><small>${esc(f.awayName)}</small><strong>${esc(sc.displayAway ?? f.awayScore)}</strong></div></div>`:'<div class="sc-final-score"><strong>Showcase record</strong></div>';
    return `<div class="sc-view"><span class="tag dark">${esc(sc.templateLabel||cfg.label)}</span><p class="sc-muted">${esc(f.format||'Competition')} · ${esc(f.date||'')}</p>${score}<h4>Score breakdown</h4>${detail}${data.details?`<h4>Official notes</h4><p class="sc-notes">${esc(data.details)}</p>`:''}${sc.summary?`<h4>Result summary</h4><p class="sc-notes">${esc(sc.summary)}</p>`:''}<p class="sc-footnote">Recorded ${esc(sc.recordedAt ? new Date(sc.recordedAt).toLocaleString() : '')}</p></div>`;
  }
  function renderPreview(cfg,f) {
    if(cfg.template==='periods') return tableView(['Period',teamName(f,'home'),teamName(f,'away')],(cfg.periods||[]).map(x=>[x,'—','—']));
    if(cfg.template==='sets') return tableView(['Set',teamName(f,'home'),teamName(f,'away')],Array.from({length:cfg.sets||5},(_,i)=>[`Set ${i+1}`,'—','—']));
    if(cfg.template==='cricket') return tableView(['Innings','Runs','Wickets','Overs'],[['Home','—','—','—'],['Away','—','—','—']]);
    if(cfg.template==='chess') return tableView(['Board',teamName(f,'home'),teamName(f,'away'),'Result'],Array.from({length:cfg.boards||8},(_,i)=>[i+1,'—','—','—']));
    if(cfg.template==='athletics') return tableView(['Event','Athlete','Team','Mark','Place','Points'],[['Event result','Athlete name','House / school','Mark','Place','Points']]);
    if(cfg.template==='racquet') return `<p>Discipline: Tennis, Badminton, Table Tennis, Squash or Archery. Score is recorded by set / game or archery end.</p>`;
    if(cfg.template==='rubric') return tableView(['Criterion',teamName(f,'home'),teamName(f,'away')],(cfg.criteria||[]).map(c=>[c,'—','—']));
    if(cfg.template==='rounds') return tableView(['Round',teamName(f,'home'),teamName(f,'away')],(cfg.rounds||[]).map(c=>[c,'—','—']));
    return `<div class="notice">This is a non-scoring event record.</div>`;
  }

  function syncPanels(root) {
    const sel=$(root,'[data-sc="discipline"]');
    if(!sel) return;
    const archery=sel.value==='Archery';
    const a=$(root,'[data-panel="archery"]'),s=$(root,'[data-panel="sets"]');
    if(a) a.hidden=!archery;if(s) s.hidden=archery;
  }

  const style=document.createElement('style');
  style.textContent=`
    .sc-form,.sc-view{color:var(--ink)}.sc-intro{margin-bottom:14px}.sc-intro p,.sc-muted{font-size:12px;color:var(--muted);margin:7px 0}.sc-intro h3,.sc-view h3{font-size:17px;line-height:1.3;margin:7px 0}.sc-intro h3 span,.sc-view h3 span{color:var(--muted);font-size:12px;margin:0 5px}.sc-hint{font-size:12px;color:var(--muted);margin:7px 0 10px}.sc-team-head{display:flex;gap:8px;align-items:center;justify-content:center;background:#f5f2e9;border-radius:10px;padding:10px;margin:8px 0 10px;text-align:center;font-size:13px}.sc-team-head b{max-width:44%;overflow-wrap:anywhere}.sc-table-wrap{width:100%;overflow-x:auto;margin:8px 0 13px;border:1px solid var(--line);border-radius:10px}.sc-table{border-collapse:collapse;width:100%;font-size:12px;min-width:310px}.sc-table th,.sc-table td{border-bottom:1px solid var(--line);padding:7px 6px;text-align:center;vertical-align:middle}.sc-table thead th{background:#f5f2e9;color:#65572f;font-size:10px;text-transform:uppercase;white-space:nowrap}.sc-table tbody th{text-align:left;background:#faf9f5;white-space:nowrap}.sc-table tbody tr:last-child th,.sc-table tbody tr:last-child td{border-bottom:0}.sc-table input,.sc-table select{margin:0;min-width:48px;width:100%;padding:8px 5px;border:1px solid #d9d6cd;border-radius:7px;font-size:13px}.sc-table small{display:block;color:var(--muted);font-weight:400}.sc-section-title{font-size:13px;margin:14px 0 4px}.sc-cricket{min-width:520px}.sc-events{min-width:520px}.sc-field{display:block;margin:8px 0}.sc-field>span{display:block;font-size:12px;font-weight:700;color:#4a4d45;margin-bottom:4px}.sc-field input,.sc-field textarea,.sc-field select{width:100%;margin:0;padding:10px;border:1px solid #d9d6cd;border-radius:9px;font:inherit;background:white}.sc-field small{display:block;color:var(--muted);font-size:11px;margin-top:4px}.sc-wide{width:100%}.sc-grid2,.sc-grid3{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.sc-grid3{grid-template-columns:repeat(3,minmax(0,1fr))}.sc-inning{border:1px solid var(--line);border-radius:11px;padding:10px;margin:10px 0}.sc-inning h4,.sc-team-config h4,.sc-view h4{font-size:13px;margin:4px 0 8px}.sc-team-config{background:#faf9f5;padding:10px;border-radius:10px;margin:8px 0}.sc-validation{background:#f5e7e4;color:#8b3028;border-radius:9px;padding:9px 10px;font-size:12px;margin:8px 0}.sc-total-preview{background:#f5f2e9;border-radius:10px;padding:10px;font-weight:700;font-size:13px;margin:10px 0;text-align:center}.sc-footnote{font-size:11px;color:var(--muted);margin:9px 0}.sc-final-score{display:flex;justify-content:center;align-items:center;gap:18px;background:#f5f2e9;border-radius:13px;padding:14px;margin:10px 0 16px}.sc-final-score div{text-align:center;min-width:70px;display:grid;gap:4px}.sc-final-score small{font-size:10px;color:var(--muted);max-width:125px;overflow-wrap:anywhere}.sc-final-score strong{font-size:25px;color:var(--green-d)}.sc-final-score>span{font-weight:800;color:var(--muted)}.sc-notes{font-size:13px;white-space:pre-wrap;background:#faf9f5;padding:10px;border-radius:9px}.sc-view h4{margin-top:14px}.sc-discipline-panel[hidden]{display:none!important}@media(max-width:370px){.sc-grid3{grid-template-columns:1fr 1fr}.sc-table{font-size:11px}}
  `;
  document.head.appendChild(style);

  global.SchoolArenaScorecards = {
    formats:FORMATS,
    getTemplate,
    renderForm,
    renderView,
    collect,
    syncPanels,
    scoreText(f,side) {
      const sc=f && f.scorecard;
      if(sc && sc.templateId==='athletics') return 'Meet';
      if(sc && sc.scoring==='none') return 'Showcase';
      if(sc && side==='home' && sc.displayHome!=null) return sc.displayHome;
      if(sc && side==='away' && sc.displayAway!=null) return sc.displayAway;
      return f ? (side==='home'?f.homeScore:f.awayScore) : '';
    }
  };
})(window);
