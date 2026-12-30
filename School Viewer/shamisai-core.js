/* Shamisai shared offline core. Loaded by every page. */
(function(g){
'use strict';
const COUNTRIES=[{name:'Botswana',currency:'BWP'},{name:'Zimbabwe',currency:'USD'}];
const SECTORS=['Public (Government)','Private','Parastatal','Trust','Mission','Community','Other'];
const RELIGIONS=['Non-denominational','Catholic','Anglican','Methodist','Presbyterian','Pentecostal/Apostolic','Seventh-day Adventist','Islamic','Hindu','Jewish','Secular','Other'];
const CURRICULA=['ZIMSEC','Cambridge','BGCSE','IGCSE','IB','Montessori','Waldorf','Other'];
const SECTIONS=[
{key:'academics',label:'Academics & Results',title:'Academic Performance & Track Record'},
{key:'boarding',label:'Boarding & Hostels',title:'Boarding & Accommodation'},
{key:'infrastructure',label:'Utilities & Labs',title:'Infrastructure & Local Utilities'},
{key:'fees',label:'Fees & Levies',title:'Detailed Fees & Hidden Costs'},
{key:'extracurriculars',label:'Sports & Culture',title:'Extracurriculars, Sports & Culture'},
{key:'logistics',label:'Daily Logistics',title:'Daily Logistics & Parent Convenience'},
{key:'pastoral',label:'Culture & Rules',title:'Pastoral Care, Discipline & Appearance'},
{key:'governance',label:'Accreditations & SEN',title:'Accreditations, Support & Pathways'},
{key:'admissions',label:'Admissions',title:'Admissions & Trust Signals'}];
const DEFAULT_SECTION_BLUEPRINT={
academics:[['Exam Track Record','3–5 year pass rates (ZIMSEC/BEC/Cambridge)'],['Exam Track Record','5+ O-Level (incl. Eng/Math) & 15+ A-Level %'],['Subjects & Support','Languages (Shona, Ndebele, Setswana, French, Mandarin)'],['Subjects & Support','STEM & practicals (CS, D&T, Agric, Woodwork)'],['Subjects & Support','Remedial, SEN & gifted/accelerated support']],
boarding:[['Accommodation','Boarding type (Day, Weekly, Full Termly)'],['Accommodation','Dormitory setup & matron/housemaster ratio'],['Meals & Rules','Weekly menu, diets (Halal/veg/allergies) & tuckshop'],['Meals & Rules','Exeat weekends, visiting days & phone policy']],
infrastructure:[['Utilities','Solar, generator, borehole & JoJo tank capacity'],['Tech','Student Wi-Fi, lab ratios, smartboards & BYOD'],['Facilities','Labs, library, pool (heated/unheated), fields & hall']],
fees:[['Payment & Levies','Currencies (USD/ZiG/BWP) & payment rails'],['Termly & Extras','Tuition'],['Termly & Extras','Application, acceptance, PTA/SDC & caution deposit'],['Termly & Extras','Boarding, bus zones, meals, exam & book packs'],['Aid','Sibling, early-bird & scholarship options']],
extracurriculars:[['Activities','Sports offered'],['Activities','Clubs, music, robotics & arts'],['League','Association / tier (ATS, ISASA, CHISZ)']],
logistics:[['Routine','Drop-off, assembly, sports finish & aftercare'],['Transport','Routes, GPS tracking & owned vs. contracted buses'],['Uniforms','Estimated uniform cost & official stockists']],
pastoral:[['Ethos & Care','Religious affiliation & chapel attendance'],['Discipline','Anti-bullying, counselor/chaplain & zero corporal punishment'],['Appearance','Hair, grooming, blazer, jewelry & phone rules'],['Updates','WhatsApp broadcasts, portals & open days']],
governance:[['Identity & Registration','Gender policy, grades, selective & MoPSE/Ministry reg'],['Staff & SEN','Degree/Cambridge staff %, dyslexia/ADHD & wheelchair access'],['Pathways & Heritage','Tours, SAT/IELTS, university placements & SDC/PTA']],
admissions:[['Intake','Live vacancy indicator & target grades/forms'],['Process','Deadlines, documents, entrance test & verification date']]};
const SEED_BULLETINS=[
{bulletinId:'bul_2026_089',schoolId:'zw-001',publisher:'Harare Highlands Trust School',town:'Harare',area:'Borrowdale',isPinned:true,category:'Academics',publishedAt:'2026-12-20T09:00:00Z',headline:'2026 Cambridge IGCSE & AS-Level Results Released',summary:'Our Form 4 and Lower 6 cohorts achieved a 96% pass rate with 42 subject distinctions across Sciences and Mathematics.',body:'Full breakdown of departmental achievements, top student awards, and commentary from the Head of Academics.',media:[],highlights:{'Overall Pass Rate':'96%'}},
{bulletinId:'bul_2026_092',schoolId:'bw-001',publisher:'Gaborone Ridge Academy',town:'Gaborone',area:'Extension 9',isPinned:false,category:'Admissions',publishedAt:'2026-12-18T11:30:00Z',headline:'2027 Form 1 & Boarding Applications Open',summary:'Limited weekly and termly boarding places remain for Term 1 2027.',body:'Admissions assessments are open for the 2027 intake.',media:[],highlights:{}}];
const DB_NAME='shamisai', STORE='kv';
function idb(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB_NAME,3);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE)};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function loadSaved(){try{const d=await idb();return await new Promise((res,rej)=>{const r=d.transaction(STORE).objectStore(STORE).get('db');r.onsuccess=()=>res(r.result||null);r.onerror=()=>rej(r.error)})}catch(e){return null}}
async function persist(db){try{const d=await idb();return await new Promise((res,rej)=>{const tx=d.transaction(STORE,'readwrite');tx.objectStore(STORE).put(db,'db');tx.oncomplete=()=>res(true);tx.onerror=()=>rej(tx.error)})}catch(e){return false}}
function defaults(db){return Object.assign({logo:'',country:'Botswana',files:{},logos:{},gallery:{},colors:{},bulletins:SEED_BULLETINS,bookmarks:[],bookings:[],tourRules:{},shortlist:[],compare:[],notes:{},checklists:{},rates:{BWP_TO_USD:.074,ZIG_TO_USD:.036}},db||{})}
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function norm(raw={},i=0){const id=String(raw.id||raw.Schoolnumber||raw.school_number||`school-${i+1}`);const sections={};SECTIONS.forEach(sc=>{const r=raw.sections?.[sc.key]||{};sections[sc.key]={updated:String(r.updated||raw.updated||''),galleryUrl:String(r.galleryUrl||''),items:(Array.isArray(r.items)&&r.items.length?r.items:DEFAULT_SECTION_BLUEPRINT[sc.key].map(([group,label])=>({group,label,value:''}))).map(x=>({group:String(x.group||''),label:String(x.label||''),value:String(x.value??''),money:!!x.money}))}});return {...raw,id,name:String(raw.name||raw.Name||'New School'),sector:String(raw.sector||raw.type||'Private'),religion:String(raw.religion||''),curriculum:Array.isArray(raw.curriculum)?raw.curriculum:[raw.curriculum].filter(Boolean),location:String(raw.location||''),region:String(raw.region||''),vacancy:String(raw.vacancy||''),adminPhone:String(raw.adminPhone||raw.phone||''),phone:String(raw.phone||''),email:String(raw.email||''),website:String(raw.website||''),campuses:Array.isArray(raw.campuses)?raw.campuses:[],about:String(raw.about||''),grades:String(raw.grades||''),updated:String(raw.updated||''),sections,teams:Array.isArray(raw.teams)?raw.teams:[],offerings:Array.isArray(raw.offerings)?raw.offerings:[]}}
function normList(db){return Object.values(db.files||{}).flatMap(f=>f.schools||[]).map(norm)}
function findSchool(db,id){return normList(db).find(s=>s.id===id)}
function logoOf(db,s){return db.logos?.[s?.id]||s?.thumbnail||''}
function colorOf(db,s){return db.colors?.[s?.id]||'#fff'}
function currencyOf(db,country){return db.files?.[country]?.currency||COUNTRIES.find(c=>c.name===country)?.currency||''}
function money(v,c){return c?`${c} ${v}`:String(v)}
function initials(n){return String(n||'School').split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase()}
function parseAmount(v){if(typeof v==='number')return v;const m=String(v||'').replace(/,/g,'').match(/(?:^|[^\d])(\d+(?:\.\d{1,2})?)/);return m?Number(m[1]):0}
function feeItems(s){return s?.sections?.fees?.items||[]}
async function loadDemo(){try{const r=await fetch('Example%20School%20Info/example_school_gaborone.json');if(!r.ok)throw Error('Demo JSON unavailable');const d=await r.json();return norm((Array.isArray(d)?d:d.schools||[])[0]||{})}catch(e){return null}}
g.Shamisai={COUNTRIES,SECTORS,RELIGIONS,CURRICULA,SECTIONS,DEFAULT_SECTION_BLUEPRINT,SEED_BULLETINS,idb,loadSaved,persist,defaults,loadDemo,norm,normList,findSchool,logoOf,colorOf,currencyOf,money,esc,initials,parseAmount,feeItems};
})(window);
