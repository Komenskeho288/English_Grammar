/* Build the Sentence engine: reads the sentence-set text files and makes the wrong options.
   Used by the page and by tools/check.js. */
var BTS=(function(){
const D={ /* common words: wrong options used when a word has none of its own (best first) */
 i:['me','my','we','you','am'],me:['I','my','us','him','mi'],my:['me','I','your','our','mine'],mine:['my','me','mines','mien','I'],
 you:['your','we','they','yours','u'],your:['you','my','our','yours','yor'],he:['him','his','she','they','hes'],him:['he','his','her','them','hem'],
 his:['he','him','hes','hiss','is'],she:['her','hers','he','they','shes'],her:['she','his','their','hers','here'],it:['its','is','there','eat','hit'],
 its:['it','is',"its'",'itz','its is'],we:['us','our','they','you','wee'],us:['we','our','them','you','use'],our:['us','we','your','their','ours'],
 they:['them','their','we','there','thay'],them:['they','their','us','him','then'],their:['there','they','them','our','thier'],
 am:['is','are','be','have','do'],is:['are','am','be','has','does'],are:['is','am','be','have','our'],was:['were','is','did','been','has'],were:['was','are','where','did','been'],
 be:['is','are','am','being','been'],"isn't":["aren't","don't","doesn't",'not','isnt'],"aren't":["isn't","don't",'not','am not','arent'],
 do:['does','is','are','did','make'],does:['do','is','are','did','dose'],"don't":["doesn't","isn't","aren't",'not','dont'],"doesn't":["don't","isn't","aren't",'not','doesnt'],
 did:['do','does','was','done','made'],"didn't":["don't","doesn't","wasn't",'not','didnt'],have:['has','did','is','having','am'],has:['have','is','does','did','haves'],
 "haven't":["hasn't","don't","aren't",'haven','havent'],"hasn't":["haven't","doesn't","isn't",'hasnt','has not got'],got:['get','gets','getting','goted','gat'],
 can:['cans','can to','is can','ken','kan'],"can't":["cann't",'not can',"don't can",'cant',"isn't"],
 a:['an','any','much','many','few'],an:['a','and','any','on','in'],the:['them','then','they','thee','tha'],some:['any','a','much','many','same'],any:['some','a','many','much','an'],
 this:['these','thise','those','thes','it'],that:['those','these','than','then','what'],these:['this','those','theses','there','they'],those:['that','these','this','thoses','them'],
 there:['their','they','theyr','thare','three'],in:['on','into','of','by','inn'],on:['in','of','by','onto','at'],at:['on','to','by','of','att'],to:['at','in','too','two','for'],
 of:['off','from','for','by','on'],with:['by','and','on','at','of'],and:['end','than','then','und','an'],but:['bat','butt','and','then','than'],from:['of','form','by','off','at'],
 for:['four','to','of','from','far'],not:['no',"don't",'none',"isn't",'nod'],very:['much','many','vary','verry','too'],
 what:['who','where','how','wat','when'],where:['were','when','what','who','wear'],when:['where','what','who','then','wen'],who:['what','how','whose','whom','where'],
 how:['what','who','why','haw',"who's"],why:['what','who','how','way','whay'],many:['much','more','lot','any','meny'],much:['many','more','lot','such','mach'],
 if:['of','is','it','yf','iff'],will:['wil','well','wall','is','am'],ever:['every','even','evry','aver','evere'],never:['ever','nevver','neverr','nerver','newer'],just:['jus','juts','jist','juste','justt'],already:['allready','alredy','alraedy','all ready','alreddy'],
 up:['upp','op','upe','ap','uup'],so:['sow','soo','sew','su','sou'],or:['our','orr','ore','ur','oar'],as:['has','is','az','ase','aas'],
 go:['goes','going','went','goo','gone'],by:['buy','bye','with','on','be'],
 please:['pleas','plese','pleased','plis','pls'],here:['hear','her','there','heer','hire'],now:['know','no','new','noww','nou']};
const GIVEN=new Set(['Yes','No','OK']);
const US=w=>{const o=new Set();if(/our/.test(w))o.add(w.replace(/our/g,'or'));if(/re$/.test(w))o.add(w.replace(/re$/,'er'));if(/ise/.test(w))o.add(w.replace(/ise/g,'ize'));if(/ll/.test(w))o.add(w.replace('ll','l'));return o};
function misspell(w){const out=new Set(),L=w.length,sw=[['ie','ei'],['ei','ie'],['c','k'],['k','c'],['ph','f'],['th','t'],['w','v'],['v','w'],['y','i'],['i','y'],['ea','ee'],['ee','ea']];
 for(const [a,b] of sw)if(w.includes(a))out.add(w.replace(a,b));
 for(let i=1;i<L-1;i++)if(/[a-z]/.test(w[i])&&/[a-z]/.test(w[i+1])&&w[i]!==w[i+1])out.add(w.slice(0,i)+w[i+1]+w[i]+w.slice(i+2));
 for(let i=1;i<L;i++){if(w[i]===w[i-1])out.add(w.slice(0,i)+w.slice(i+1));else if(/[bdfglmnprst]/.test(w[i]))out.add(w.slice(0,i)+w[i]+w.slice(i))}
 for(let i=1;i<L;i++)if(/[aeiou]/.test(w[i])&&L>3)out.add(w.slice(0,i)+w.slice(i+1));
 const vv={a:'e',e:'a',o:'u',u:'o',i:'e'};for(let i=0;i<L;i++)if(vv[w[i]])out.add(w.slice(0,i)+vv[w[i]]+w.slice(i+1));
 if(L<=4&&/[^aeiouy]$/.test(w))out.add(w+'e');if(L<=4&&/^[bcdfgklmnprst]/.test(w))out.add(w[0]+w);
 out.delete(w);for(const u of US(w))out.delete(u);return [...out].filter(x=>x.length>1&&!/\s\s/.test(x))}
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function parseText(txt){const sets=[];let cur=null;
 for(let line of txt.split(/\r?\n/)){line=line.trim();if(!line||line.startsWith('# '))continue;
  if(line.startsWith('##')){const [id,title,course]=line.slice(2).split('|').map(s=>s.trim());cur={id,title,course:course&&course!=='-'?course:'',s:[]};sets.push(cur);continue}
  const k=line.indexOf(' = ');if(k<0||!cur)continue;
  const cz=line.slice(0,k).trim(),en=line.slice(k+3).trim();
  const toks=en.match(/[^\s{]+\{[^}]*\}|\S+/g).map(p=>{if(/^[.,?!]$/.test(p))return{p};const m=p.match(/^(.+?)\{(.+)\}$/);
   return m?{ok:m[1].replace(/_/g,' '),own:m[2].split('|').map(x=>x.trim()).filter(Boolean)}:{ok:p.replace(/_/g,' '),own:null}});
  cur.s.push({cz,toks})}
 return sets}
let KNOWN=new Set(),NAMES=new Set();
function learn(allSets){for(const st of allSets)for(const s of st.s)s.toks.forEach((t,i)=>{if(!t.ok)return;for(const w of t.ok.toLowerCase().split(' '))KNOWN.add(w);
  if(i>0&&!(s.toks[i-1].p&&/[.?!]/.test(s.toks[i-1].p))&&/^[A-Z]/.test(t.ok)&&t.ok!=='I')NAMES.add(t.ok)});
 for(const k in D){KNOWN.add(k);D[k].forEach(x=>KNOWN.add(x.toLowerCase()))}}
let WORDS=new Set();
function learnWords(txt){for(const w of txt.split(/\s+/))if(w)WORDS.add(w)}
/* forms of the same word that really exist (laugh, laughs, laughed; old, older) */
function forms(w){const c=new Set(),add=x=>{if(x&&x!==w)c.add(x)};
 let base=w;if(/ing$/.test(w)){base=w.slice(0,-3);if(/(.)\1$/.test(base))add(base.slice(0,-1));add(base+'e')}
 else if(/ies$/.test(w))base=w.slice(0,-3)+'y';else if(/(ches|shes|xes|sses)$/.test(w))base=w.slice(0,-2);else if(/s$/.test(w)&&!/ss$/.test(w))base=w.slice(0,-1);
 else if(/ied$/.test(w))base=w.slice(0,-3)+'y';else if(/ed$/.test(w)){base=w.slice(0,-2);add(w.slice(0,-1))}
 else if(/est$/.test(w))base=w.slice(0,-3);else if(/er$/.test(w)&&w.length>4)base=w.slice(0,-2);
 add(base);const e=/e$/.test(base)?base.slice(0,-1):base;
 [base+'s',base+'es',e+'ing',e+'ed',e+'er',e+'est',base.replace(/y$/,'ies'),base.replace(/y$/,'ied'),base+'ing',base+'ed',base+'er'].forEach(add);
 return [...c].filter(x=>WORDS.has(x)||KNOWN.has(x))}
/* real words one letter away (cat: cut, cot, car) */
function near(w){if(w.length<3)return [];const o=[],ab='abcdefghijklmnopqrstuvwxyz';
 for(let i=0;i<=w.length;i++)for(const ch of ab){const x=w.slice(0,i)+ch+w.slice(i);if(WORDS.has(x))o.push(x)}
 for(let i=0;i<w.length;i++){const d=w.slice(0,i)+w.slice(i+1);if(d.length>1&&WORDS.has(d))o.push(d);
  for(const ch of ab){const x=w.slice(0,i)+ch+w.slice(i+1);if(x!==w&&WORDS.has(x))o.push(x)}}
 return [...new Set(o)]}
/* believable spelling mistakes only */
function soft(w){const o=new Set(),L=w.length;
 for(let i=1;i<L;i++){if(w[i]===w[i-1])o.add(w.slice(0,i)+w.slice(i+1));else if(/[bdfglmnprst]/.test(w[i])&&/[aeiou]/.test(w[i-1]||'')&&i<L-1)o.add(w.slice(0,i)+w[i]+w.slice(i))}
 [['ie','ei'],['ei','ie'],['ph','f'],['ck','k'],['ful','full'],['ee','ea'],['ea','ee'],['ou','ow'],['ay','ey']].forEach(([a,b])=>{if(w.includes(a))o.add(w.replace(a,b))});
 if(/[^aeiou]e$/.test(w)&&L>3)o.add(w.slice(0,-1));
 o.delete(w);for(const u of US(w))o.delete(u);return [...o].filter(x=>!KNOWN.has(x))}
/* wrong options for one box, n-1 of them, or [] if the word is given */
function wrongFor(toks,i,n,rand){const t=toks[i],first=i===0||(toks[i-1]&&/[.?!]/.test(toks[i-1].p||''));
 const need=n-1,okL=t.ok.toLowerCase();let w=[];
 if(t.own)w=t.own.slice();
 else{if(/\d/.test(t.ok)||GIVEN.has(t.ok)||NAMES.has(t.ok))return [];
  if(D[okL])w=D[okL].slice();else if(!first&&/^[A-Z]/.test(t.ok))return [];}
 w=w.filter(x=>x!==t.ok).slice(0,need);
 if(w.length<need&&!okL.includes(' ')){const r=rand||(a=>a),others=toks.filter((x,j)=>x.ok&&j!==i&&!/^[A-Z]/.test(x.ok)&&!x.ok.includes(' ')&&x.ok.toLowerCase()!==okL).map(x=>x.ok.toLowerCase());
  const src=[r(forms(okL)),r(near(okL).filter(x=>!others.includes(x))),r(others).slice(0,1),r(soft(okL)),r(misspell(okL).filter(x=>!KNOWN.has(x)))];
  let k=0;while(w.length<need&&src.some(a=>a.length)){const a=src[k%src.length];k++;if(k>src.length*12)break;
   while(a.length){const m=a.shift();if(m!==okL&&!w.includes(m)){w.push(m);break}}}}
 if(first&&/^[A-Z]/.test(t.ok))w=w.map(cap);
 return w}
return{parseText,learn,learnWords,wrongFor,misspell,forms,near,soft,D}})();
if(typeof module!=='undefined')module.exports=BTS;
