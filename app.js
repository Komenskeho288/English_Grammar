
{
const N={A1:4,A2:4,B1:4,B2:4};
BTS.learnWords(document.getElementById('words').textContent);const LV={};for(const k in N)LV[k]=BTS.parseText(document.getElementById('set-'+k.toLowerCase()).textContent);
BTS.learn(Object.values(LV).flat());
const $=id=>document.getElementById(id);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const sent=s=>s.toks.map(x=>x.p?x.p:' '+x.ok).join('').trim().replace(/ ([,.?!])/g,'$1');
const PICK=a=>a[Math.floor(Math.random()*a.length)];
const FB={word:['Correct!','Yes!','Right!','Good!','Nice!',"That's it!"],
 wrong:['Not quite: the right answer is “%”.','Almost! It is “%”.','Oops! It is “%”.','Close! The answer is “%”.'],
 perfect:['Perfect!','Awesome!',"That's the way to go!",'Brilliant!','Spot on!','Well done!','Excellent!','You nailed it!','Super!','Fantastic!','Great job!','Keep it up!'],
 good:['Good try!','Nearly there!','Not bad at all!','Good effort!','Almost perfect!'],
 low:['Keep going!',"Don't give up!","You'll get the next one!",'Practice makes perfect!','Every mistake helps you learn!'],
 time:['Time is up! The grey words are the answers.','Out of time! Check the grey words.','Time is up, but keep going!'],
 end:[[90,'Amazing work!'],[70,'Great job!'],[50,'Good effort!'],[0,"Keep practising, you'll get better!"]]};
const num=id=>id.replace(/^[A-Z]\d-0?/,'');

let level=store.get('bts-level');if(!LV[level])level='A1';
let view=store.get('bts-view')||'gram',limit=+(store.get('bts-time')||60),want=+(store.get('bts-count')||10);
let chosen=new Set(JSON.parse(store.get('bts-sel-'+level)||'null')||LV[level].map(s=>s.id));
let list=[],idx=0,state=[],active=-1,elapsed=0,tick=null,paused=false,firstTry=0,totalWords=0,inTime=0,log=[],over=false;

function pool(){return LV[level].filter(s=>chosen.has(s.id)).flatMap(st=>st.s.map(s=>({...s,set:st})))}
function saveSel(){store.set('bts-sel-'+level,JSON.stringify([...chosen]))}
function drawSetup(){
 $('lv').innerHTML=Object.keys(LV).map(k=>{const n=LV[k].reduce((a,s)=>a+s.s.length,0);return '<button aria-pressed="'+(k===level)+'" data-k="'+k+'">'+k+'<small>'+LV[k].length+(LV[k].length===1?' set · ':' sets · ')+N[k]+' options</small></button>'}).join('');
 $('vGram').setAttribute('aria-pressed',view==='gram');$('vBook').setAttribute('aria-pressed',view==='book');
 const sets=LV[level],row=st=>'<label class="set"><input type="checkbox" data-id="'+esc(st.id)+'"'+(chosen.has(st.id)?' checked':'')+'><span class="num">'+esc(num(st.id))+'</span><span>'+esc(st.title)+(st.s.length!==30?'<small>'+st.s.length+' sentences</small>':'')+'</span></label>';
 $('sets').classList.toggle('book',view==='book');if(view==='gram')$('sets').innerHTML=sets.map(row).join('');
 else{const g=new Map();for(const st of sets){const c=st.course||'Extra practice';if(!g.has(c))g.set(c,[]);g.get(c).push(st)}
  const key=c=>c==='Extra practice'?'zzz':c.replace('Introduction','Unit 0');
  $('sets').innerHTML=[...g].sort((x,y)=>key(x[0]).localeCompare(key(y[0]),'en',{numeric:true})).map(([c,a])=>'<div class="blk"><div class="grp"><span>'+esc(c)+'</span><button data-grp="'+esc(c)+'">Only this</button></div>'+a.map(row).join('')+'</div>').join('')}
 const p=pool().length;$('nset').max=Math.max(1,p);$('nset').value=Math.min(want,p);$('nset').disabled=!p;showN();
 $('selinfo').textContent=chosen.size+' of '+sets.length+' sets chosen · '+p+' sentences';
 $('go').disabled=!p;$('tset').value=limit;$('tsetv').textContent=limit+' s';
 const b=store.get('bts-best-'+level);$('best').textContent=b?'Your best at '+level+': '+b+'%':''}
function showSetup(){$('setup').hidden=false;$('play').hidden=true;$('done').hidden=true;drawSetup()}
$('lv').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;level=b.dataset.k;store.set('bts-level',level);
 chosen=new Set(JSON.parse(store.get('bts-sel-'+level)||'null')||LV[level].map(s=>s.id));drawSetup()});
$('vGram').addEventListener('click',()=>{view='gram';store.set('bts-view',view);drawSetup()});
$('vBook').addEventListener('click',()=>{view='book';store.set('bts-view',view);drawSetup()});
$('sets').addEventListener('change',e=>{const c=e.target.closest('input');if(!c)return;c.checked?chosen.add(c.dataset.id):chosen.delete(c.dataset.id);saveSel();drawSetup()});
$('sets').addEventListener('click',e=>{const b=e.target.closest('button[data-grp]');if(!b)return;e.preventDefault();
 chosen=new Set(LV[level].filter(s=>(s.course||'Extra practice')===b.dataset.grp).map(s=>s.id));saveSel();drawSetup()});
$('all').addEventListener('click',()=>{chosen=new Set(LV[level].map(s=>s.id));saveSel();drawSetup()});
$('none').addEventListener('click',()=>{chosen=new Set();saveSel();drawSetup()});
function showN(){const p=pool().length,v=Math.min(want,p);$('nsetv').textContent=!p?'0':v>=p?'All '+p:v}
$('nset').addEventListener('input',e=>{want=+e.target.value;store.set('bts-count',want);showN()});
$('tset').addEventListener('input',e=>{limit=+e.target.value;$('tsetv').textContent=limit+' s';store.set('bts-time',limit)});

function start(){const p=shuffle(pool());if(!p.length)return;list=p.slice(0,want);idx=0;firstTry=0;totalWords=0;inTime=0;log=[];
 $('lvtag').textContent=level;$('setup').hidden=true;$('done').hidden=true;$('play').hidden=false;load()}
$('go').addEventListener('click',start);$('again').addEventListener('click',start);$('change').addEventListener('click',showSetup);

function load(){const s=list[idx];
 state=s.toks.map((w,i)=>{if(w.p)return{st:'p'};const wr=BTS.wrongFor(s.toks,i,N[level],shuffle);return wr.length?{st:'empty',opts:shuffle([w.ok,...wr])}:{st:'given'}});
 active=-1;elapsed=0;over=false;setPause(false);
 $('count').textContent='Sentence '+(idx+1)+' of '+list.length;$('setname').textContent=num(s.set.id)+' · '+s.set.title;$('cz').textContent=s.cz;
 $('msg').textContent='';$('msg').className='msg';$('next').hidden=true;$('hint').hidden=false;
 $('opts').innerHTML='';drawTime();clearInterval(tick);tick=setInterval(step,250);
 const f=state.findIndex(x=>x.st==='empty');if(f<0)finish(true);else choose(f)}

function renderStrip(){const s=list[idx];
 $('strip').innerHTML=s.toks.map((w,i)=>{const x=state[i];
  if(x.st==='p')return '<span class="punct">'+esc(w.p)+'</span>';
  if(x.st==='given')return '<span class="slot given">'+esc(w.ok)+'</span>';
  if(x.st==='empty')return '<button class="slot'+(i===active?' active':'')+'" data-i="'+i+'" aria-label="Empty box">&nbsp;</button>';
  if(x.st==='ok')return '<span class="slot ok">'+esc(w.ok)+'</span>';
  if(x.st==='bad')return '<span class="slot bad">'+esc(w.ok)+'<s>'+esc(x.pick)+'</s></span>';
  return '<span class="slot miss">'+esc(w.ok)+'</span>'}).join('');
 $('score').textContent='Correct: '+firstTry}
$('strip').addEventListener('click',e=>{const b=e.target.closest('button.slot');if(!b||over||paused)return;choose(+b.dataset.i)});
function choose(i){if(i<0)return;active=i;renderStrip();$('opts').innerHTML=state[i].opts.map(o=>'<button data-o="'+esc(o)+'">'+esc(o)+'</button>').join('')}
$('opts').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||active<0||over||paused)return;answer(b.dataset.o)});
document.addEventListener('keydown',e=>{if($('play').hidden||over||paused||active<0)return;const n=+e.key;if(n>=1&&n<=state[active].opts.length)answer(state[active].opts[n-1])});

function answer(o){const w=list[idx].toks[active],x=state[active];totalWords++;
 if(o===w.ok){x.st='ok';firstTry++;$('msg').textContent=PICK(FB.word);$('msg').className='msg ok'}
 else{x.st='bad';x.pick=o;$('msg').textContent=PICK(FB.wrong).replace('%',w.ok);$('msg').className='msg bad'}
 const nxt=state.findIndex(y=>y.st==='empty');if(nxt<0)finish(true);else choose(nxt)}
function finish(byPlayer){over=true;clearInterval(tick);active=-1;setPause(false);
 if(!byPlayer){state.forEach(x=>{if(x.st==='empty'){x.st='miss';totalWords++}});$('msg').textContent=PICK(FB.time);$('msg').className='msg bad'}
 else{inTime++;const b=state.filter(x=>x.opts),r=b.filter(x=>x.st==='ok').length/b.length;
  $('msg').textContent=PICK(r===1?FB.perfect:r>=.5?FB.good:FB.low);$('msg').className='msg '+(r>=.5?'ok':'bad')}
 const s=list[idx];log.push({cz:s.cz,en:sent(s),set:num(s.set.id),ok:state.filter(x=>x.st==='ok').length,n:state.filter(x=>x.opts).length,intime:byPlayer});
 renderStrip();$('opts').innerHTML='';$('hint').hidden=true;$('next').hidden=false;
 $('next').textContent=idx===list.length-1?'See my result':'Next sentence';$('next').focus()}
$('next').addEventListener('click',()=>{idx++;if(idx<list.length)load();else results()});
function step(){if(paused||over)return;elapsed+=.25;if(elapsed>=limit){elapsed=limit;drawTime();finish(false);return}drawTime()}
function drawTime(){const left=Math.max(0,limit-elapsed);$('left').textContent=Math.ceil(left);const f=$('fill');f.style.width=(left/limit*100)+'%';f.classList.toggle('low',left<=10)}
function setPause(p){paused=p;$('pause').textContent=p?'Continue':'Pause';const b=p?'blur(6px)':'';$('strip').style.filter=b;$('cz').style.filter=b;$('opts').style.visibility=p?'hidden':''}
$('pause').addEventListener('click',()=>{if(!over)setPause(!paused)});
function results(){clearInterval(tick);$('play').hidden=true;$('done').hidden=false;
 const pct=totalWords?Math.round(firstTry/totalWords*100):0,b=+(store.get('bts-best-'+level)||0);if(pct>b)store.set('bts-best-'+level,pct);
 $('pct').textContent=level+' · '+pct+'%'+(pct>b&&b?' · new best!':'');$('stats').insertAdjacentHTML('beforebegin','');document.querySelector('#done .hint').textContent=FB.end.find(x=>pct>=x[0])[1];
 $('stats').innerHTML='<div class="stat"><b>'+firstTry+' / '+totalWords+'</b>words right first time</div><div class="stat"><b>'+inTime+' / '+list.length+'</b>sentences finished in time</div><div class="stat"><b>'+limit+' s</b>time per sentence</div>';
 $('rev').innerHTML=log.map(l=>'<li><span class="en">'+esc(l.en)+'</span><span class="tag '+(l.ok===l.n?'t':'f')+'">'+l.ok+'/'+l.n+'</span>'+(l.intime?'':'<span class="tag f">time up</span>')+'<span class="cz2">'+esc(l.cz)+' · set '+esc(l.set)+'</span></li>').join('')}
showSetup();
}
