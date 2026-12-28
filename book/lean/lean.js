const LV=(document.currentScript&&document.currentScript.src.match(/\?v=.*/)||[''])[0];

const PARTS=[[1,4,'Part I · Linear Algebra'],[5,8,'Part II · Linear Systems'],[9,12,'Part III · Stability'],[13,16,'Part IV · Controllability and Observability'],[17,19,'Part V · Feedback Design'],[20,22,'Part VI · Optimal Control'],[23,26,'Part VII · Stochastic Control and Estimation']];
const ENV={theorem:'Theorem',proposition:'Proposition',lemma:'Lemma',corollary:'Corollary',example:'Example',definition:'Definition',remark:'Remark',fact:'Fact',assumption:'Assumption',result:'Result'};
const ST={control:['In ControlLib','var(--sv)'],both:['In ControlLib and Mathlib','var(--sb)'],mathlib:['In Mathlib','var(--sw)'],inline:['Written inline in ControlLib','var(--sp)'],example:['Worked example, in LinearSystems','#7F77DD']};
const LIVE=['control','both','mathlib','inline'];const isR=L=>IT[L].env!=='example';
const legLive=()=>LIVE.filter(k=>Object.values(IT).some(i=>i.status===k)).map(k=>`<span><i class="sw" style="background:${ST[k][1]}"></i>${ST[k][0]}</span>`).join('');
const segLive=ls=>LIVE.map(k=>{const n=ls.filter(L=>IT[L].status===k).length;return n?`<span title="${ST[k][0]}: ${n}" style="width:${100*n/ls.length}%;background:${ST[k][1]}"></span>`:''}).join('');
const DETAIL={};
const GROUP={control:'control',both:'both',mathlib:'mathlib',inline:'inline',example:'example'};
let D,IT,LABS,BYCH={};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const partOf=c=>PARTS.find(p=>c>=p[0]&&c<=p[1]);
const ntype=it=>it.env==='theorem'?'thm':it.env==='proposition'?'pro':'other';
const TCOL={theorem:'#011F5B',proposition:'#2A65B0',lemma:'#6FA8DC',corollary:'#6FA8DC',example:'#7CC4BA',definition:'#A9B1C2'};

const KLEG=()=>kindLeg();
const KIND={definition:'#1BAF7A',theorem:'#D03B3B',proposition:'#2A78D6',lemma:'#4A3AA7',corollary:'#E07AD0',example:'#EDA100'};
const KN={definition:'Definitions',theorem:'Theorems',proposition:'Propositions',lemma:'Lemmas',corollary:'Corollaries',example:'Examples'};
const col=L=>KIND[IT[L].env];
const mark=k=>`<i class="sw km" style="background:${KIND[k]}"></i>`;
const kindLeg=()=>Object.keys(KIND).map(k=>`<button type="button" class="kb" data-k="${k}" aria-pressed="false" title="Highlight ${KN[k].toLowerCase()}">${mark(k)}${KN[k]}</button>`).join('');
let HK=null;function setHK(k){HK=k===HK?null:k;['#msvg','#tree'].forEach(s=>{const e=document.querySelector(s);if(e){if(HK)e.dataset.hk=HK;else delete e.dataset.hk}});document.querySelectorAll('.kb').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===HK))}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.kb');if(b)setHK(b.dataset.k)});
const SHORT={theorem:'Thm',proposition:'Prop',lemma:'Lem',corollary:'Cor',example:'Ex',definition:'Def',remark:'Rem',fact:'Fact',assumption:'Asm',result:'Res'};
const kname=L=>{const it=IT[L];return (ENV[it.env]||it.env)+(it.num?' '+it.num:'')};

/* ---------- TeX text → HTML ---------- */
function stripBraced(s,cmd){let out='',i=0;const re=new RegExp('\\\\'+cmd+'\\s*\\{','g');let m;while((m=re.exec(s))){out+=s.slice(i,m.index);let j=re.lastIndex,d=1;while(j<s.length&&d){if(s[j]==='\\'){j+=2;continue}if(s[j]==='{')d++;else if(s[j]==='}')d--;j++}i=j;re.lastIndex=j}return out+s.slice(i)}
function wrapBraced(s,cmd,open,close){const re=new RegExp('\\\\'+cmd+'\\s*\\{');let m;while((m=re.exec(s))){let j=m.index+m[0].length,d=1,k=j;while(k<s.length&&d){if(s[k]==='\\'){k+=2;continue}if(s[k]==='{')d++;else if(s[k]==='}')d--;k++}s=s.slice(0,m.index)+open+s.slice(j,k-1)+close+s.slice(k)}return s}
function texHTML(t){
  t=t.replace(/\\begin\{figure\*?\}[\s\S]*?\\end\{figure\*?\}/g,'').replace(/(?:\\begin\{center\}\s*)?\\begin\{tikzpicture\}[\s\S]*?\\end\{tikzpicture\}(?:\s*\\end\{center\})?/g,'').replace(/\\texorpdfstring\{((?:[^{}]|\{[^{}]*\})*)\}\{((?:[^{}]|\{[^{}]*\})*)\}/g,'$1').replace(/\\hfill\b/g,'\\quad ');
  {const RN={ctrlobs:'IV',optimal:'VI',stochastic:'VII',systems:'II',feedback:'V',stability:'III'};
   t=t.replace(/(Chapters?|Sections?|\u00a7+|Exercises?|Problems?|Figures?|Parts?|Remarks?)?~?\\(?:C|c)?ref\{(?:l(\d\d):(chap|sec|prob|fig|rem)[^}]*|part:(\w+))\}/g,(m,w,c,k,p)=>p?(RN[p]?'Part '+RN[p]:m):k==='chap'||k==='sec'?(w==='Chapters'||!w?''+(+c):'Chapter '+(+c)):({prob:'Exercise',fig:'Figure',rem:'Remark'})[k]+' (Ch. '+(+c)+')')}
  ['index','idef','label','vspace','hspace'].forEach(c=>t=stripBraced(t,c));
  t=t.replace(/(?<!\\)%[^\n]*/g,'');
  // split math vs text
  const parts=[];const re=/(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\begin\{(equation|align|aligned|gather|multline|eqnarray)\*?\}[\s\S]*?\\end\{\2\*?\}|\$(?:\\\$|[^$])+?\$)/g;let i=0,m;
  while((m=re.exec(t))){parts.push([0,t.slice(i,m.index)]);parts.push([1,m[0]]);i=re.lastIndex}parts.push([0,t.slice(i)]);
  return parts.map(([math,s])=>{
    if(math) return esc(s.replace(/\\label\{[^}]*\}/g,'').replace(/\\(eq)?ref\{([^}]*)\}/g,'($2)'));
    s=esc(s);
    s=s.replace(/\\begin\{enumerate\}(\[[^\]]*\])?/g,'<ol>').replace(/\\end\{enumerate\}/g,'</ol>').replace(/\\begin\{itemize\}(\[[^\]]*\])?/g,'<ul>').replace(/\\end\{itemize\}/g,'</ul>').replace(/\\item(\[[^\]]*\])?\s*/g,'<li>');
    s=s.replace(/\\begin\{[a-z*]+\}(\[[^\]]*\])?|\\end\{[a-z*]+\}/g,'');
    ['emph','textit'].forEach(c=>s=wrapBraced(s,c,'<em>','</em>'));['textbf'].forEach(c=>s=wrapBraced(s,c,'<b>','</b>'));
    s=s.replace(/(Theorem|Proposition|Lemma|Corollary|Example|Definition|Section|Chapter|Remark|Figure|Problem|Exercise|Table)?s?~?\\(?:C|c)?ref\{([^}]*)\}/g,(m0,w,L)=>{const n=IT[L];const txt=n?(w?w+' '+n.num:/\\[Cc]ref/.test(m0)?kname(L):n.num):(w?w+' ':'')+L;return n?`<a href="#/library?tag=${L}">${esc(txt)}</a>`:esc(txt)});
    s=s.replace(/\\%/g,'%').replace(/\\eqref\{[^}]*\}/g,'(…)').replace(/\\checkmark/g,'✓').replace(/\\cvd/g,'');
    s=s.replace(/---/g,'—').replace(/--/g,'–').replace(/``/g,'“').replace(/''/g,'”').replace(/~/g,'&nbsp;').replace(/\\,/g,' ').replace(/\\\\/g,'<br>').replace(/\\(?=\s)/g,'');
    s=s.replace(/\\(noindent|par|smallskip|medskip|bigskip|centering|quad|qquad)\b/g,' ');
    s=s.replace(/\n\s*\n/g,'<br><br>');
    return s}).join('');
}
function typeset(el){if(window.MathJax&&MathJax.typesetPromise)MathJax.typesetPromise([el]).catch(()=>{});else window._pendingTS=(window._pendingTS||[]).concat([el])}

/* ---------- Lean highlighting ---------- */
function leanHTML(s){s=esc(s);return s.replace(/(--[^\n]*)/g,'<span class="cm">$1</span>').replace(/\b(theorem|lemma|def|noncomputable|structure|abbrev|instance|by|fun|let|have|show|from|if|then|else|match|with|where|calc)\b/g,'<span class="kw">$1</span>').replace(/\bsorry\b/g,'<span class="sorry">sorry</span>')}

/* ---------- home ---------- */
function decorateContents(){document.querySelectorAll('.bk-ch[data-ch]').forEach(el=>{if(el.dataset.done)return;el.dataset.done=1;const c=+el.dataset.ch;const ls=(BYCH[c]||[]).filter(isR);
  el.innerHTML=`<a href="./#/library?ch=${c}">${el.innerHTML}</a><span class="bk-n">${ls.length}</span>`})}
function home(){decorateContents();
  const res=LABS.filter(isR),n=k=>res.filter(L=>IT[L].status===k).length;
  if($('#hstats'))$('#hstats').innerHTML=`<div><b>${res.length}</b><span>Definitions and results</span></div><div><b>${D.stats.used.decls.toLocaleString('en-US')}</b><span>ControlLib declarations</span></div><div><b>${D.stats.used.mathlib}</b><span>Mathlib declarations</span></div>`;
}

/* ---------- graph (city) ---------- */
let VB,FULL,POS={},gEdge='both',gNodes={thm:1,pro:1,other:1},focusL=null,hoverL=null;
const S=12,G=2;
function buildCity(){
  const svg=$('#csvg');const ns='http://www.w3.org/2000/svg';svg.innerHTML='';
  const mk=(t,a,p)=>{const e=document.createElementNS(ns,t);for(const k in a)e.setAttribute(k,a[k]);(p||svg).appendChild(e);return e};
  const gb=mk('g',{});const ge=mk('g',{id:'edges'});const gs=mk('g',{});
  const PW=640,COLS=2;let maxX=0,maxY=0,rowTop=10,rowH2=0;
  PARTS.forEach((p,pi)=>{
    const ox=10+(pi%COLS)*(PW+30);if(pi%COLS===0&&pi){rowTop+=rowH2+20;rowH2=0}
    let y=rowTop;
    const t=mk('text',{x:ox,y:y+14,'font-size':13,'font-weight':600,fill:'#4A5263','font-family':'Source Sans 3'},gb);t.textContent=p[2];
    y+=24;let x=ox,rowH=0;
    for(let c=p[0];c<=p[1];c++){
      const ls=BYCH[c]||[];const cols=Math.max(6,Math.ceil(Math.sqrt(ls.length*1.7)));const rows=Math.ceil(ls.length/cols);
      const bw=cols*(S+G)+12,bh=rows*(S+G)+34;
      if(x+bw>ox+PW){x=ox;y+=rowH+12;rowH=0}
      mk('rect',{x,y,width:bw,height:bh,rx:6,fill:'#fff',stroke:'#DDE1E8'},gb);
      const tt=mk('text',{x:x+7,y:y+15,'font-size':11.5,fill:'#1B1F2A','font-family':'Source Sans 3'},gb);
      const ct=D.chapters[c].title;const full='Ch. '+c+' · '+ct;tt.textContent=full.length*5.9<=bw-12?full:'Chapter '+c;const tl=document.createElementNS(ns,'title');tl.textContent='Chapter '+c+' · '+ct;tt.appendChild(tl);const hb=mk('rect',{x,y,width:bw,height:20,fill:'transparent'},gb);const tl2=document.createElementNS(ns,'title');tl2.textContent='Chapter '+c+' · '+ct;hb.appendChild(tl2);
      ls.forEach((L,i)=>{const cx=x+6+(i%cols)*(S+G),cy=y+24+Math.floor(i/cols)*(S+G);POS[L]=[cx+S/2,cy+S/2];
        const r=mk('rect',{x:cx,y:cy,width:S,height:S,rx:2,fill:col(L),stroke:IT[L].status==='none'?'#CFD6E2':'rgba(255,255,255,.0)','data-l':L},gs);
        if(IT[L].env==='definition'){r.setAttribute('rx',S/2)}});
      x+=bw+12;maxX=Math.max(maxX,x);rowH=Math.max(rowH,bh)}
    y+=rowH;rowH2=Math.max(rowH2,y-rowTop);maxY=Math.max(maxY,y)});
  const y=maxY+10;
  FULL=[0,0,maxX+10,y];VB=FULL.slice();setVB();
  gs.addEventListener('mousemove',e=>{const L=e.target.dataset&&e.target.dataset.l;if(!L)return;hoverL=L;drawEdges();const t=$('#ctip');const it=IT[L];
    t.innerHTML=`<span class="mono" style="color:var(--ver)">${L}</span><br><b>${esc(kname(L))}${it.title?' · '+esc(t2t(it.title)):''}</b><br><span style="color:var(--mute)">${DETAIL[it.status]||ST[it.status][0]} · uses ${it.lean.length}/${it.nl.length} · used by ${it.usedby_lean.length}/${it.citedby.length} (Lean/text)</span>`;
    const b=$('#city').getBoundingClientRect();t.style.display='block';t.style.left=Math.min(e.clientX-b.left+14,b.width-330)+'px';t.style.top=(e.clientY-b.top+14)+'px'});
  gs.addEventListener('mouseleave',()=>{hoverL=null;$('#ctip').style.display='none';drawEdges()});
  gs.addEventListener('click',e=>{const L=e.target.dataset&&e.target.dataset.l;if(L)location.hash='#/graph?tag='+encodeURIComponent(L)});
  // pan
  let drag=null;svg.addEventListener('mousedown',e=>{if(e.target.dataset.l)return;drag=[e.clientX,e.clientY,VB[0],VB[1]];svg.style.cursor='grabbing'});
  window.addEventListener('mouseup',()=>{drag=null;svg.style.cursor='grab'});
  window.addEventListener('mousemove',e=>{if(!drag)return;const r=svg.getBoundingClientRect();const k=VB[2]/r.width;VB[0]=drag[2]-(e.clientX-drag[0])*k;VB[1]=drag[3]-(e.clientY-drag[1])*k;setVB()});
  svg.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.15:1/1.15,e)},{passive:false});
  applyNodeFilter();
}
let FITV=null;function clampVB(){if(!FITV)return;const mn=FITV[2]/12,mx=FITV[2];if(VB[2]>mx||VB[2]<mn){const w=VB[2]>mx?mx:mn,k=w/VB[2],cx=VB[0]+VB[2]/2,cy=VB[1]+VB[3]/2;VB=[cx-w/2,cy-VB[3]*k/2,w,VB[3]*k]}
  VB[0]=Math.min(Math.max(VB[0],FITV[0]),FITV[0]+FITV[2]-VB[2]);VB[1]=Math.min(Math.max(VB[1],FITV[1]),FITV[1]+FITV[3]-VB[3])}
function setVB(){clampVB();$('#csvg').setAttribute('viewBox',VB.join(' '))}
function zoom(f,e){if(FITV){const nw=Math.min(FITV[2],Math.max(FITV[2]/12,VB[2]*f));f=nw/VB[2];if(Math.abs(f-1)<1e-9)return}const svg=$('#csvg');const r=svg.getBoundingClientRect();let px=.5,py=.5;if(e){px=(e.clientX-r.left)/r.width;py=(e.clientY-r.top)/r.height}
  const nw=VB[2]*f,nh=VB[3]*f;VB=[VB[0]+(VB[2]-nw)*px,VB[1]+(VB[3]-nh)*py,nw,nh];setVB()}
function fit(){const r=$('#csvg').getBoundingClientRect();const a=r.width/r.height,fa=FULL[2]/FULL[3];VB=a>fa?[FULL[0]-(FULL[3]*a-FULL[2])/2,0,FULL[3]*a,FULL[3]]:[0,FULL[1]-(FULL[2]/a-FULL[3])/2,FULL[2],FULL[2]/a];FITV=VB.slice();setVB()}
function edgesOf(L){const it=IT[L];const out=[];
  if(gEdge!=='nl'){it.lean.forEach(d=>out.push([d,L,'lean']));it.usedby_lean.forEach(d=>out.push([L,d,'lean']))}
  if(gEdge!=='lean'){it.nl.forEach(d=>out.push([d,L,'nl']));it.citedby.forEach(d=>out.push([L,d,'nl']))}
  return out}
function drawEdges(){const g=$('#edges');g.innerHTML='';const L=hoverL||focusL;if(!L)return;const ns='http://www.w3.org/2000/svg';
  edgesOf(L).forEach(([a,b,k])=>{if(!POS[a]||!POS[b])return;const[x1,y1]=POS[a],[x2,y2]=POS[b];const mx=(x1+x2)/2,my=(y1+y2)/2-Math.abs(x2-x1)*.15-20;
    const p=document.createElementNS(ns,'path');p.setAttribute('d',`M${x1},${y1} Q${mx},${my} ${x2},${y2}`);p.setAttribute('fill','none');p.setAttribute('stroke',k==='lean'?'#011F5B':'#990000');p.setAttribute('stroke-opacity',.55);p.setAttribute('stroke-width',1.3);g.appendChild(p)});
  const r=document.createElementNS(ns,'circle');r.setAttribute('cx',POS[L][0]);r.setAttribute('cy',POS[L][1]);r.setAttribute('r',10);r.setAttribute('fill','none');r.setAttribute('stroke','#011F5B');r.setAttribute('stroke-width',2);g.appendChild(r)}
function applyNodeFilter(){document.querySelectorAll('#csvg rect[data-l]').forEach(r=>{const it=IT[r.dataset.l];r.style.opacity=gNodes[ntype(it)]?1:.12})}
function chip(L,kind){const it=IT[L];const t=(it.title||'').replace(/(?:[A-Z][a-z]+~)?\\ref\{([^}]*)\}/g,(m,l)=>IT[l]&&IT[l].title?IT[l].title:l);return `<a class="chip" style="border-left-color:${col(L)==='var(--none)'?'#C5CBD6':col(L)}" href="${kind}${encodeURIComponent(L)}"><span class="l">${L}</span>${esc(kname(L))}${t?' · '+texHTML(t):''}<span class="e"></span></a>`}
function chipE(L,kinds,base){const h=chip(L,base);return h.replace('<span class="e"></span>',`<span class="e">${kinds.has('lean')?'<i class="ln">Lean</i>':''}${kinds.has('nl')?'<i class="nl">text</i>':''}</span>`)}
function showFocus(L){focusL=L;const f=$('#focus');if(!L){f.classList.remove('on');drawEdges();return}
  const it=IT[L];const dep=new Map(),use=new Map();
  if(gEdge!=='nl'){it.lean.forEach(d=>(dep.get(d)||dep.set(d,new Set()).get(d)).add('lean'));it.usedby_lean.forEach(d=>(use.get(d)||use.set(d,new Set()).get(d)).add('lean'))}
  if(gEdge!=='lean'){it.nl.forEach(d=>(dep.get(d)||dep.set(d,new Set()).get(d)).add('nl'));it.citedby.forEach(d=>(use.get(d)||use.set(d,new Set()).get(d)).add('nl'))}
  const list=m=>m.size?[...m].sort((a,b)=>LABS.indexOf(a)-LABS.indexOf(b)).map(([d,k])=>chipE(d,k,'#/graph?tag=')).join(''):'<div class="none">None</div>';
  f.innerHTML=`<div class="fhead"><span>Focus · dependencies on the left, dependents on the right</span><a href="#/graph">Close ✕</a></div>
  <div class="fcols"><div class="fcol"><h4>Depends on (${dep.size})</h4>${list(dep)}</div>
  <div class="fcol"><h4>Selected</h4><div class="fnode"><div class="kind">${esc(kname(L))} · Ch. ${it.ch}</div><h3 class="tex">${texHTML(it.title||L)}</h3><div class="pill" style="display:inline-block;margin-bottom:8px">${L}</div><div style="font-size:13px;margin-bottom:8px"><i class="sw" style="background:${col(L)}"></i>${ST[it.status][0]}</div><div class="stmt tex" style="font-size:14.5px">${texHTML(it.st)}</div><div style="margin-top:10px;font-size:13.5px"><a href="#/library?tag=${encodeURIComponent(L)}">Open in library →</a></div></div></div>
  <div class="fcol"><h4>Used by (${use.size})</h4>${list(use)}</div></div>`;
  f.classList.add('on');drawEdges();typeset(f);
  if(POS[L]){const[x,y]=POS[L];if(x<VB[0]||x>VB[0]+VB[2]||y<VB[1]||y>VB[1]+VB[3]){VB[0]=x-VB[2]/2;VB[1]=y-VB[3]/2;setVB()}}}

/* ---------- alt graphs: modules and concepts ---------- */
const ACOL={'Linear systems':'#D85A30',Systems:'#1D9E75','Matrix algebra':'#7F77DD',Analysis:'#C08A1E','Differential equations':'#2A7FBF','Comparison functions':'#5B8C3A','Contraction theory':'#888780',Foundations:'#7F77DD',Model:'#1D9E75',Structure:'#D85A30',Stability:'#D4537E',Feedback:'#C08A1E',OptimalControl:'#2A7FBF',Estimation:'#5B8C3A',Applications:'#888780',F:'#7F77DD',M:'#1D9E75',S:'#D85A30',T:'#D4537E',B:'#C08A1E',O:'#2A7FBF',E:'#5B8C3A'};
let CONC=null,gView='map';
function setGView(v){gView=v;{const m=v==='map';$('#mapbody').style.display=m?'':'none';$('#gkeymap').style.display=m?'':'none';['#gedge','#gnode','#gfind'].forEach(s=>{const e=$(s);if(e)e.style.display=m?'none':''});document.querySelectorAll('#graph .glab').forEach(e=>e.style.display=m?'none':'');if(m){document.querySelectorAll('#gview button').forEach(b=>b.classList.toggle('on',b.dataset.v==='map'));['#citybody','#gkeycity','#altbody','#gkeyalt'].forEach(s=>$(s).style.display='none');drawMap();return}}document.querySelectorAll('#gview button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
  const city=v==='city';$('#citybody').style.display=city?'':'none';$('#gkeycity').style.display=city?'':'none';$('#altbody').style.display=city?'none':'';$('#gkeyalt').style.display=city?'none':'';
  document.querySelectorAll('#gedge,#gnode,#gfind').forEach(e=>e.style.visibility=city?'':'hidden');document.querySelectorAll('.gbar .glab').forEach(e=>e.style.visibility=city?'':'hidden');
  $('#afocus').classList.remove('on');
  if(v==='mods')drawMods();if(v==='conc'){if(CONC)drawConc();else fetch('concepts.json'+LV).then(r=>r.json()).then(c=>{CONC=c;drawConc()})}}
function svgEl(svg){const ns='http://www.w3.org/2000/svg';return (t,a,p)=>{const e=document.createElementNS(ns,t);for(const k in a)e.setAttribute(k,a[k]);(p||svg).appendChild(e);return e}}
function drawMods(){
  $('#altnote').textContent='Each box is a module, arranged so that every module sits to the right of everything it imports. Box size: number of theorems. Hover to highlight its imports and dependents; click to open the module.';
  const svg=$('#asvg');svg.innerHTML='';const mk=svgEl(svg);
  const M=Object.keys(LIB);const imp=m=>LIB[m].imports.filter(i=>LIB[i]);
  const lvl={};const L=m=>lvl[m]!==undefined?lvl[m]:(lvl[m]=imp(m).length?1+Math.max(...imp(m).map(L)):0);M.forEach(L);
  // transitive reduction
  const anc={};const A=m=>anc[m]||(anc[m]=new Set(imp(m).flatMap(i=>[i,...A(i)])));M.forEach(A);
  const red={};M.forEach(m=>{red[m]=imp(m).filter(i=>!imp(m).some(j=>j!==i&&A(j).has(i)))});
  const desc={};M.forEach(m=>desc[m]=M.filter(o=>A(o).has(m)).length);
  const cols={};M.forEach(m=>(cols[lvl[m]]=cols[lvl[m]]||[]).push(m));
  const order=['Foundations','Model','Structure','Stability','Applications'];
  const nL=Object.keys(cols).length,colW=168,W=nL*colW,P={};let H=0;
  Object.entries(cols).forEach(([l,ms])=>{ms.sort((a,b)=>order.indexOf(LIB[a].area)-order.indexOf(LIB[b].area)||desc[b]-desc[a]);ms.forEach((m,i)=>{P[m]=[30+l*colW,30+i*58];H=Math.max(H,30+i*58+50)})});
  // barycentric pass to reduce crossings
  for(let it=0;it<4;it++)Object.entries(cols).forEach(([l,ms])=>{if(+l===0)return;ms.sort((a,b)=>{const ya=red[a].length?red[a].reduce((s,i)=>s+P[i][1],0)/red[a].length:P[a][1],yb=red[b].length?red[b].reduce((s,i)=>s+P[i][1],0)/red[b].length:P[b][1];return ya-yb});ms.forEach((m,i)=>P[m][1]=30+i*58)});
  svg.setAttribute('viewBox',`0 0 ${W+40} ${H+20}`);
  const ge=mk('g',{}),gn=mk('g',{});const bw=colW-30,edges=[];
  M.forEach(m=>red[m].forEach(i=>{const[x1,y1]=P[i],[x2,y2]=P[m];const e=mk('path',{d:`M${x1+bw},${y1+18} C${x1+bw+30},${y1+18} ${x2-30},${y2+18} ${x2},${y2+18}`,fill:'none',stroke:'#b9bfcc','stroke-width':1.2},ge);edges.push([i,m,e])}));
  const boxes={};M.forEach(m=>{const g=mk('g',{style:'cursor:pointer'},gn);const[x,y]=P[m];const nt=LIB[m].decls.filter(d=>(d.k==='theorem'||d.k==='lemma')&&!d.h).length;
    mk('rect',{x,y,width:bw,height:36,rx:6,fill:'#fff',stroke:ACOL[LIB[m].area]||'#888','stroke-width':1.5+Math.min(3,nt/15)},g);
    mk('rect',{x,y,width:5,height:36,fill:ACOL[LIB[m].area]||'#888'},g);
    const t=mk('text',{x:x+12,y:y+15,'font-size':14,'font-weight':600,fill:'#1B1F2A','font-family':'Source Sans 3'},g);t.textContent=nice(m);
    const t2=mk('text',{x:x+12,y:y+31,'font-size':12,fill:'#4A5263','font-family':'Source Sans 3'},g);t2.textContent=`${nt} thm · ${desc[m]} dependents`;
    g.addEventListener('mouseenter',()=>{const up=A(m),dn=new Set(M.filter(o=>A(o).has(m)));Object.entries(boxes).forEach(([k,b])=>b.style.opacity=(k===m||up.has(k)||dn.has(k))?1:.18);edges.forEach(([a,b,e])=>{const on=(a===m||up.has(a))&&(b===m||up.has(b))||(a===m||dn.has(a))&&(b===m||dn.has(b));e.setAttribute('stroke',on?'#011F5B':'#b9bfcc');e.style.opacity=on?1:.15})});
    g.addEventListener('mouseleave',()=>{Object.values(boxes).forEach(b=>b.style.opacity=1);edges.forEach(([a,b,e])=>{e.setAttribute('stroke','#b9bfcc');e.style.opacity=1})});
    g.addEventListener('click',()=>location.hash='#/lean?mod='+m);boxes[m]=g});
}
function drawConc(){{const lb=document.getElementById('legB');if(lb)lb.style.display=CONC.nodes.some(n=>n.area==='B')?'':'none';const lo=document.getElementById('legO');if(lo)lo.style.display=CONC.nodes.some(n=>n.area==='O')?'':'none';const le=document.getElementById('legE');if(le)le.style.display=CONC.nodes.some(n=>n.area==='E')?'':'none'}
  $('#altnote').textContent='Concepts of the library, grouped by area. Bubble size: how many theorem and lemma statements mention it. Lines: concepts linked by at least two theorems (thicker = more); dashed = one is defined in terms of the other. Dotted purple: duality between estimation and control (Kalman filter ↔ LQR, observers ↔ state feedback, observability ↔ controllability). Hover to highlight; click for its Lean definitions.';
  const svg=$('#asvg');svg.innerHTML='';const mk=svgEl(svg);let W=1620,H=860;
  const C=CONC;const CEN={F:[760,760],M:[150,450],S:[1370,450],T:[760,420],B:[760,110],O:[200,120],E:[1320,120]};const ANAME={F:'Foundations',M:'Model',S:'Structure',T:'Stability',B:'Feedback',O:'Optimal control',E:'Estimation'};
  const maxw=Math.max(...C.nodes.map(n=>n.w));
  const N=C.nodes.map((n,i)=>{const a=i*2.399;const c=CEN[n.area];return {...n,r:7+Math.sqrt(n.w)*2.1,x:c[0]+70*Math.cos(a),y:c[1]+60*Math.sin(a),vx:0,vy:0}});
  const idx={};N.forEach((n,i)=>idx[n.id]=i);const E={};
  C.co.forEach(([a,b,c])=>{const k=[a,b].sort().join('|');E[k]=E[k]||{a,b,w:0,def:false};E[k].w+=c});C.def.forEach(([a,b,c])=>{const k=[a,b].sort().join('|');E[k]=E[k]||{a,b,w:0,def:false};E[k].def=true;E[k].w+=c});
  const Ls=Object.values(E).map(e=>({s:idx[e.a],t:idx[e.b],w:e.w,def:e.def}));(C.dual||[]).forEach(([a,b])=>{if(a in idx&&b in idx)Ls.push({s:idx[a],t:idx[b],w:4,def:false,dual:true})});
  const deg=N.map(()=>0);Ls.forEach(l=>{deg[l.s]+=l.w;deg[l.t]+=l.w});
  const step=al=>{for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const a=N[i],b=N[j];let dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy+.01,d=Math.sqrt(d2);const f=6500/d2;dx/=d;dy/=d;a.vx-=f*dx;a.vy-=f*dy;b.vx+=f*dx;b.vy+=f*dy;const m=a.r+b.r+58;if(d<m){const p=(m-d)/2;a.x-=p*dx;a.y-=p*dy;b.x+=p*dx;b.y+=p*dy}}
    Ls.forEach(l=>{const a=N[l.s],b=N[l.t];const dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy)+.01;const same=a.area===b.area;const f=(d-(same?150:230))*(same?.010:.0015)*Math.min(1,.3+l.w/10);a.vx+=f*dx/d;a.vy+=f*dy/d;b.vx-=f*dx/d;b.vy-=f*dy/d});
    N.forEach(n=>{const c=CEN[n.area];n.vx+=(c[0]-n.x)*.02;n.vy+=(c[1]-n.y)*.02;n.x+=n.vx*al;n.y+=n.vy*al;n.vx*=.5;n.vy*=.5;n.x=Math.max(110,Math.min(W-110,n.x));n.y=Math.max(60,Math.min(H-50,n.y))})};
  for(let it=0;it<500;it++)step(1-it/700);
  {const AR=[...new Set(N.map(n=>n.area))];const gap=(a,b)=>a.r+b.r+125+(Math.abs(a.y-b.y)>Math.abs(a.x-b.x)?40:0)+Math.min(90,Math.abs(a.y-b.y)<40?(a.id.length+b.id.length)*3.3:0);
   const box=n=>{const tw=Math.max(2*n.r,n.id.length*(n.w>=84?7.6:6.6));return [n.x-tw/2-6,n.y-n.r-6,n.x+tw/2+6,n.y+n.r+20]};
   for(let it=0;it<2000;it++){let mv=false;for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const a=N[i],b=N[j];if(a.area!==b.area)continue;const A=box(a),B=box(b);const ox=Math.min(A[2],B[2])-Math.max(A[0],B[0]),oy=Math.min(A[3],B[3])-Math.max(A[1],B[1]);if(ox>0&&oy>0){mv=true;if(ox<oy){const s=(a.x<b.x?-1:1)*(ox/2+1);a.x+=s;b.x-=s}else{const s=(a.y<b.y?-1:1)*(oy/2+1);a.y+=s;b.y-=s}}}if(!mv)break}
   for(let it=0;it<3000;it++){let moved=false;for(let p=0;p<AR.length;p++)for(let q=p+1;q<AR.length;q++){const A=N.filter(n=>n.area===AR[p]),B=N.filter(n=>n.area===AR[q]);let worst=0;A.forEach(a=>B.forEach(b=>{const d=Math.hypot(b.x-a.x,b.y-a.y);worst=Math.max(worst,gap(a,b)-d)}));if(worst>0){moved=true;const ca=[A.reduce((s,n)=>s+n.x,0)/A.length,A.reduce((s,n)=>s+n.y,0)/A.length],cb=[B.reduce((s,n)=>s+n.x,0)/B.length,B.reduce((s,n)=>s+n.y,0)/B.length];let dx=cb[0]-ca[0],dy=cb[1]-ca[1];const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;const s=Math.min(worst,20)/2*(A.length+B.length);const sa=s/A.length/2*1,sb=s/B.length/2*1;const ma=B.length/(A.length+B.length),mb=A.length/(A.length+B.length);A.forEach(n=>{n.x-=dx*Math.min(worst,20)*ma;n.y-=dy*Math.min(worst,20)*ma});B.forEach(n=>{n.x+=dx*Math.min(worst,20)*mb;n.y+=dy*Math.min(worst,20)*mb})}}if(!moved)break}
   let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;N.forEach(n=>{x0=Math.min(x0,n.x-n.r-120);x1=Math.max(x1,n.x+n.r+120);y0=Math.min(y0,n.y-n.r-70);y1=Math.max(y1,n.y+n.r+50)});N.forEach(n=>{n.x-=x0;n.y-=y0});W=x1-x0;H=y1-y0}
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);{const pr=svg.parentNode.getBoundingClientRect();svg.style.height=Math.round(Math.min(pr.width*H/W,pr.height*1.2))+'px';svg.parentNode.style.overflowY='auto';svg.parentNode.style.overflowX='hidden'}
  // defs: dotted background
  const defs=mk('defs',{});const pat=mk('pattern',{id:'dots',width:22,height:22,patternUnits:'userSpaceOnUse'},defs);mk('circle',{cx:2,cy:2,r:1,fill:'#DDE1E8'},pat);
  mk('rect',{x:0,y:0,width:W,height:H,fill:'url(#dots)'});
  const gh=mk('g',{}),gl=mk('g',{}),gn=mk('g',{}),gt=mk('g',{});
  // hulls
  const hull=pts=>{pts=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];for(const p of pts){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}for(const p of pts.slice().reverse()){while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}return lo.slice(0,-1).concat(up.slice(0,-1))};
  const hulls={};
  const drawHulls=()=>{gh.innerHTML='';Object.keys(CEN).forEach(ar=>{const ns=N.filter(n=>n.area===ar);if(!ns.length)return;const pts=[];ns.forEach(n=>{const R=n.r+26;for(let k=0;k<12;k++){const t=k*Math.PI/6;pts.push([n.x+R*Math.cos(t),n.y+R*Math.sin(t)+8])}});const h=hull(pts);
    const d='M'+h.map((p,i)=>{const q=h[(i+1)%h.length];return `${p[0]},${p[1]} Q${p[0]},${p[1]} ${(p[0]+q[0])/2},${(p[1]+q[1])/2}`}).join(' L')+'Z';
    mk('path',{d,fill:ACOL[ar],'fill-opacity':.07,stroke:ACOL[ar],'stroke-opacity':.25,'stroke-width':1.2,'stroke-linejoin':'round'},gh);
    const top=h.reduce((a,b)=>b[1]<a[1]?b:a);const lab=mk('text',{x:ns.reduce((s,n)=>s+n.x,0)/ns.length,y:top[1]-8,'text-anchor':'middle','font-size':13,'font-weight':600,'letter-spacing':'.12em',fill:ACOL[ar],'font-family':'Source Sans 3'},gh);lab.textContent=ANAME[ar].toUpperCase()})};
  const curve=(a,b)=>{const mx=(a.x+b.x)/2,my=(a.y+b.y)/2,dx=b.x-a.x,dy=b.y-a.y;const k=.12;return `M${a.x},${a.y} Q${mx-dy*k},${my+dx*k} ${b.x},${b.y}`};
  const lines=Ls.map(l=>{const a=N[l.s],b=N[l.t];const same=a.area===b.area;if(l.dual)return mk('path',{d:curve(a,b),fill:'none',stroke:'#6250D6','stroke-opacity':.75,'stroke-width':2,'stroke-dasharray':'2 6','stroke-linecap':'round'},gl);return mk('path',{d:curve(a,b),fill:'none',stroke:same?ACOL[a.area]:'#9aa1b2','stroke-opacity':same?.35:.06,'stroke-width':Math.min(8,.8+l.w/3.5),'stroke-dasharray':l.def&&l.w<4?'4 4':'','stroke-linecap':'round'},gl)});
  const top8=new Set(N.map((n,i)=>[n.w,i]).sort((a,b)=>b[0]-a[0]).slice(0,8).map(x=>x[1]));
  const nodes=N.map((n,i)=>{const g=mk('g',{style:'cursor:pointer;transition:opacity .15s'},gn);
    if(top8.has(i))mk('circle',{cx:n.x,cy:n.y,r:n.r+5,fill:'none',stroke:ACOL[n.area],'stroke-opacity':.35,'stroke-width':2},g);
    mk('circle',{cx:n.x,cy:n.y,r:n.r,fill:ACOL[n.area],stroke:'#fff','stroke-width':2.5},g);
    if(n.r>16){const t=mk('text',{x:n.x,y:n.y+4,'text-anchor':'middle','font-size':11,'font-weight':600,fill:'#fff','font-family':'Source Sans 3'},g);t.textContent=n.w}
    const fs=top8.has(i)?14:12;const t=mk('text',{x:n.x,y:n.y+n.r+fs+2,'text-anchor':'middle','font-size':fs,'font-weight':top8.has(i)?600:400,fill:'#1B1F2A','font-family':'Source Sans 3',stroke:'#fff','stroke-width':4,'paint-order':'stroke','stroke-linejoin':'round'},gt);t.textContent=n.id;
    g.addEventListener('mouseenter',e=>{hi(i);const tp=$('#atip');tp.innerHTML=`<b>${esc(n.id)}</b><br><span style="color:var(--mute)">${n.w} theorem and lemma statements · ${Ls.filter(l=>l.s===i||l.t===i).length} linked concepts</span>`;tp.style.display='block';const cr=g.querySelector('circle:last-of-type').getBoundingClientRect(),b2=$('#asvg').parentNode.getBoundingClientRect();let x=cr.right-b2.left+10,y=cr.top-b2.top;const tw=tp.offsetWidth||240;if(x+tw>b2.width-8)x=cr.left-b2.left-tw-10;tp.style.left=x+'px';tp.style.top=(Math.max(4,y)+$('#asvg').parentNode.scrollTop)+'px'});
    g.addEventListener('mouseleave',()=>{hi(-1);$('#atip').style.display='none'});g.addEventListener('click',()=>showConc(n));return [g,t]});
  function hi(i){const nb=new Set([i]);Ls.forEach((l,k)=>{const on=i<0||l.s===i||l.t===i;const a=N[l.s],b=N[l.t];const same=a.area===b.area;if(!l.dual&&!same)lines[k].setAttribute('stroke',on&&i>=0?'#4A5163':'#9aa1b2');lines[k].setAttribute('stroke-opacity',l.dual?(i<0||on?.75:.08):i<0?(same?.35:.06):on?.85:.03);if(on&&i>=0){nb.add(l.s);nb.add(l.t)}});nodes.forEach(([g,t],k)=>{const o=i<0||nb.has(k)?1:.15;g.style.opacity=o;t.style.opacity=o})}
  // animate settle
  const redraw=()=>{drawHulls();Ls.forEach((l,k)=>lines[k].setAttribute('d',curve(N[l.s],N[l.t])));nodes.forEach(([g,t],i)=>{const n=N[i];g.querySelectorAll('circle').forEach(c=>{c.setAttribute('cx',n.x);c.setAttribute('cy',n.y)});const it=g.querySelector('text');if(it){it.setAttribute('x',n.x);it.setAttribute('y',n.y+4)}t.setAttribute('x',n.x);t.setAttribute('y',n.y+n.r+(+t.getAttribute('font-size'))+2)})};
  redraw();
}
function showConc(n){const f=$('#afocus');const mem=(CONC.members[n.id]||[]).filter(x=>NAME2[x]);
  f.innerHTML=`<div class="fhead"><span>Concept</span><a href="javascript:void 0" onclick="$('#afocus').classList.remove('on')">Close ✕</a></div><div style="padding:14px"><h3 style="font-family:'Source Serif 4';margin:0 0 4px">${esc(n.id)}</h3><div class="kv">${n.w} theorem and lemma statements in the library mention it</div><div class="dsec"><h2>In the book (${n.items.length})</h2></div>${Object.keys(KIND).filter(k=>n.items.some(L=>IT[L].env===k)).map(k=>{const a=n.items.filter(L=>IT[L].env===k);return `<details class="ckd"><summary>${mark(k)} ${KN[k]} (${a.length})</summary>${a.map(L=>`<a href="#/library?tag=${encodeURIComponent(L)}">${esc(kname(L))} ${ttl(IT[L].title)}</a>`).join('')}</details>`}).join('')}<div class="dsec"><h2>Lean definitions</h2>${mem.map(x=>`<a class="chip" href="#/lean?decl=${encodeURIComponent(x)}"><span class="l">${esc(x)}</span>${esc(nice(NAME2[x][0][0]))}</a>`).join('')||'<div class="none">None</div>'}</div></div>`;f.classList.add('on')}

/* ---------- library ---------- */
function t2t(t){return String(t||'').replace(/\$/g,'').replace(/\\R\b/g,'ℝ').replace(/\\C\b/g,'ℂ').replace(/\\mathcal\s*/g,'').replace(/\\(left|right|,|;|!)/g,'').replace(/\\([A-Za-z]+)/g,'$1').replace(/[{}]/g,'')}
function ttl(t){return t?texHTML(t).replace(/<a\b[^>]*>|<\/a>/g,''):''}
function buildTree(){
  let h='';PARTS.forEach(p=>{h+=`<div class="part">${p[2]}</div>`;
    for(let c=p[0];c<=p[1];c++){const ls=BYCH[c]||[];const ch=D.chapters[c];h+=`<details class="ch" data-ch="${c}"><summary><span>Ch. ${c}</span><a href="#/library?ch=${c}" style="font-weight:400;color:inherit">${esc(ch.title)}</a><span class="n">${ls.length}</span></summary>`;
      let sec=null;ls.forEach(L=>{const it=IT[L];if(it.sec!==sec){sec=it.sec;const s=ch.sections.find(x=>x[0]===sec);if(sec)h+=`<div class="sec" style="${s&&s[1]==='subsection'?'padding-left:34px;font-size:12px':''}">${s&&s[2]?s[2]+' ':''}${esc(sec)}</div>`}
        h+=`<div class="row" data-l="${L}" data-k="${it.env}" title="${esc(kname(L))}"><i class="d" style="background:${col(L)}"></i><span class="lb" style="font-family:'Source Sans 3';font-size:12.5px;font-weight:600">${SHORT[it.env]||it.env} ${it.num}</span><span class="tt">${ttl(it.title)}</span></div>`});
      h+='</details>'}});
  $('#tree').innerHTML=h;typeset($('#tree'));
  $('#tree').addEventListener('click',e=>{const r=e.target.closest('.row');if(r)location.hash='#/library?tag='+encodeURIComponent(r.dataset.l)});
  $('#lfind').addEventListener('input',e=>{const terms=e.target.value.toLowerCase().replace(/[$\\{}]/g,'').split(/\s+/).filter(Boolean);
    const norm=s=>String(s||'').toLowerCase().replace(/[$\\{}]/g,'');let hits=0;
    document.querySelectorAll('#tree details').forEach(d=>{const c=d.dataset.ch;const ct=norm(D.chapters[c]&&D.chapters[c].title);let any=false,sec=null,secAny=false;
      const flush=()=>{if(sec)sec.style.display=(!terms.length||secAny)?'':'none'};
      [...d.children].forEach(el=>{if(el.classList.contains('sec')){flush();sec=el;secAny=false;return}
        if(!el.classList.contains('row'))return;const L=el.dataset.l,it=IT[L];
        const hay=[L,it.title,kname(L),it.sec,'ch '+c,'chapter '+c].map(norm).join(' | ');
        const ok=!terms.length||terms.every(t=>hay.includes(t));el.style.display=ok?'':'none';if(ok){any=true;secAny=true;hits++}});
      flush();d.style.display=(!terms.length||any)?'':'none';if(terms.length)d.open=any});
    document.querySelectorAll('#tree .part').forEach(p=>{let n=p.nextElementSibling,vis=false;while(n&&!n.classList.contains('part')){if(n.style.display!=='none')vis=true;n=n.nextElementSibling}p.style.display=(!terms.length||vis)?'':'none'});
    let m=$('#lfindmsg');if(!m){m=document.createElement('div');m.id='lfindmsg';m.style.cssText='padding:8px 12px;font-size:13px;color:#6B7385';$('#tree').prepend(m)}
    m.textContent=terms.length?(hits?hits+' result'+(hits==1?'':'s'):'No results. Try fewer words, or use the search box at the top for Lean names.'):'';m.style.display=terms.length?'':'none'});
  $('#hidelist').addEventListener('click',()=>{$('#side').classList.toggle('hide')});
}
function deps(lean,nl){const all=[...new Set([...lean,...nl])].sort((a,b)=>LABS.indexOf(a)-LABS.indexOf(b));if(!all.length)return '<div class="none">None</div>';
  return '<div class="lst">'+all.map(d=>{const a=lean.includes(d),b=nl.includes(d);const tag=a&&b?'<i class="both">both</i>':b?'<i class="bk">book only</i>':'<i class="ln">Lean only</i>';return chip(d,'#/library?tag=').replace('<span class="e"></span>',`<span class="e dep">${tag}</span>`)}).join('')+'</div>'}
function showChapter(c){
  document.querySelectorAll('#tree .row.on').forEach(r=>r.classList.remove('on'));
  const d=document.querySelector(`#tree details[data-ch="${c}"]`);if(d){d.open=true;d.scrollIntoView({block:'nearest'})}
  const ch=D.chapters[c];const ls=BYCH[c]||[];const res=ls.filter(isR);const part=partOf(+c);
  let body='',sec=null;ls.forEach(L=>{const it=IT[L];if(it.sec!==sec){sec=it.sec;const sx=ch.sections.find(x=>x[0]===sec);body+=`<h3 style="font-family:'Source Serif 4';font-weight:600;font-size:${sx&&sx[1]==='subsection'?15:17}px;margin:20px 0 6px">${sx&&sx[2]?sx[2]+' ':''}${esc(sec||'')}</h3>`}
    body+=`<a class="chip" style="border-left-color:${col(L)};display:flex;gap:10px;align-items:baseline" href="#/library?tag=${encodeURIComponent(L)}"><b style="font-weight:600;min-width:118px">${esc(kname(L))}</b><span>${it.title?texHTML(it.title):''}</span></a>`});
  $('#detail').innerHTML=`<div class="dwrap"><div class="kindh">${part?part[2]:''}</div><h1>Chapter ${c} · ${esc(ch.title)}</h1>
   <div style="font-size:14.5px;margin:6px 0">${res.length} definitions and results · ${ls.length-res.length} worked examples</div>
   <div class="dsec">${body}</div></div>`;
  $('#detail').scrollTop=0;typeset($('#detail'));
}
function guideHTML(){
  const K='l13:thm:kalman',it=IT[K],d=it&&it.decls[0];
  return `<div class="guide">
  <h1>Book results in Lean</h1>
  <p>Every definition, theorem, proposition, lemma, corollary and worked example of the book has a page here. It shows the statement as printed and the declarations of <a href="https://github.com/AnandGokhale/ControlLib/tree/v1.0">ControlLib 1.0</a> or Mathlib that state it; worked examples have their own Lean code. Choose a chapter from the list, or search.</p>
  ${d?`<h2>How to read a Lean statement</h2>
  <p>Here is the Kalman rank condition, <a href="#/library?tag=${K}">Theorem ${esc(it.num)}</a>, in the book and in ControlLib.</p>
  <div class="gx"><div><div class="cap">The book</div><div class="tex">${texHTML(it.st)}</div></div><div><div class="cap">ControlLib</div><pre class="lean">${leanLinked(d.stmt)}</pre></div></div>
  <div class="gl2">
   <code>(A : Matrix (Fin n) (Fin n) ℝ)</code><span>an argument: A is an n × n real matrix</span>
   <code>{T : ℝ} (hT : 0 &lt; T)</code><span>a hypothesis, named hT: the horizon T is positive</span>
   <code>P ↔ Q</code><span>P holds if and only if Q holds; the part after the last colon is the claim</span>
   <code>:=</code><span>the proof follows</span>
  </div>
  <p>Names such as <code>ControllableOn</code> and <code>controllabilityMatrix</code> are definitions in ControlLib, and each is a link to it. Matrices are indexed by <code>Fin n</code>, the numbers 0, …, n − 1.</p>
  <h2>Colors</h2>
  <div class="legend">${kindLeg()}</div>
  <p>The treemap uses the same colors.</p>
  <h2>Where the results live</h2>
  <p>The definitions and results of the book are in two libraries, and each page says which:</p><ul><li><b><a href="https://github.com/AnandGokhale/ControlLib/tree/v1.0" target="_blank" rel="noopener">ControlLib 1.0</a></b> has the control theory, and the mathematics it needs beyond Mathlib. This is the library to use for your own work.</li><li><b><a href="https://leanprover-community.github.io/" target="_blank" rel="noopener">Mathlib</a></b>, on which ControlLib is built, has the standard mathematics, mostly linear algebra. Some results draw on both.</li></ul><p>The worked examples are not in ControlLib. Their code is in <a href="https://github.com/pappasgj/LinearSystems/tree/v1.0.0" target="_blank" rel="noopener">LinearSystems 1.0.0</a>, the archive of the book’s original formalization.</p>
  <p>ControlLib and Mathlib serve more than this book, so a single result of the book is often split across several declarations, and many are more general. The links to ControlLib go to version 1.0, where the locations are fixed; they may move in later versions.</p>`:''}
  </div>`}
function showDetail(L){
  document.querySelectorAll('#tree .row.on').forEach(r=>r.classList.remove('on'));
  if(!L||!IT[L]){$('#detail').innerHTML=guideHTML();$('#detail').scrollTop=0;typeset($('#detail'));return}
  const r=document.querySelector(`#tree .row[data-l="${CSS.escape(L)}"]`);if(r){r.classList.add('on');r.closest('details').open=true;r.scrollIntoView({block:'nearest'})}
  const it=IT[L],st=ST[it.status],ch=D.chapters[it.ch];
  const ital=['theorem','proposition','lemma','corollary'].includes(it.env);
  const ref=x=>IT[x]?`<a href="#/library?tag=${encodeURIComponent(x)}">${esc(kname(x))}</a>`:esc(x);
  const list=a=>{a=[...new Set(a)].filter(x=>IT[x]);if(!a.length)return '';if(a.length===1)return ref(a[0]);return a.slice(0,-1).map(ref).join(', ')+' and '+ref(a[a.length-1])};
  const code=s=>esc(s).replace(/`([^`]+)`/g,(m,c)=>{const t=NAME2[c]||NAME2['LinearSystems.'+c]||NAME2['ContinuousSystem.'+c]||NAME2['VectorNorm.'+c];return t?`<a href="#/lean?decl=${encodeURIComponent(t[0][1])}"><code>${c}</code></a>`:`<code>${c}</code>`});
  const ext='target="_blank" rel="noopener"';
  const isDef=k=>['def','structure','abbrev','inductive','class'].includes(k);
  const decls=it.decls.map((d,i)=>{const C=d.lib==='C';
    return `<div class="bx-decl">${d.part?`<div class="bx-part">${code(d.part)}</div>`:''}
    ${d.stmt?`<pre class="bx-code">${leanLinked(d.stmt)}</pre>`:`<pre class="bx-code"><a href="${d.doc}" ${ext}>${esc(d.n)}</a></pre>`}
    <div class="bx-meta"><span class="bx-lib ${C?'c':'m'}">${C?'ControlLib':'Mathlib'}</span>${d.kind?` ${isDef(d.kind)?'definition':'theorem'}`:''}
    · ${C?`<a href="${d.url}" ${ext} title="${esc(d.file)}, line ${d.line}">source (v1.0)</a> · <a href="#/lean?decl=${encodeURIComponent(d.n)}">in context</a>`:`${d.url?`<a href="${d.url}" ${ext}>source</a> · `:''}<a href="${d.doc}" ${ext}>documentation</a>`}
    ${C&&d.plines?(d.proof?` · <a href="#" class="bx-pt" data-i="${i}">show proof (${d.plines} line${d.plines==1?'':'s'})</a>`:` · <a href="${d.url}" ${ext}>proof (${d.plines} lines) on GitHub</a>`):''}</div>
    ${C&&d.proof?`<pre class="bx-code bx-proof" id="bxp${i}" hidden>${leanLinked(d.proof)}</pre>`:''}</div>`}).join('');
  const sib=BYCH[it.ch]||[],k=sib.indexOf(L),prev=sib[k-1],next=sib[k+1];
  const usedAll=[...new Set([...(it.usedby_lean||[]),...(it.citedby||[])])].filter(x=>IT[x]);
  const right=it.status==='example'?`<p class="bx-cap">Lean <span>· LinearSystems 1.0.0</span></p>
    <p class="bx-small" style="margin-top:0">This worked example is not part of ControlLib. The code is from <a href="https://github.com/pappasgj/LinearSystems/tree/v1.0.0" target="_blank" rel="noopener">LinearSystems</a>, the archive of the book’s original formalization, and its names can differ from ControlLib’s.</p>
    ${it.decls.map((d,i)=>`<div class="bx-decl">${d.part?`<div class="bx-part">${esc(d.part).replace(/`([^`]+)`/g,'<code>$1</code>')}</div>`:''}<pre class="bx-code">${leanHTML(d.stmt)}</pre>
    <div class="bx-meta"><span class="bx-lib l">LinearSystems</span> theorem · <a href="https://github.com/pappasgj/LinearSystems/blob/v1.0.0/LinearSystemsBook/${d.src}" target="_blank" rel="noopener">source (v1.0.0)</a> · <a href="#" class="bx-px" data-i="${i}">show proof (${d.plines} line${d.plines==1?'':'s'})</a></div><pre class="bx-code bx-proof" id="bxp${i}" hidden></pre></div>`).join('')}
    ${(it.lean||[]).length?`<p class="bx-small">Uses ${list(it.lean)}.</p>`:''}`
   :`<p class="bx-cap">Lean <span>· ${st[0]}</span></p>
    ${it.status==='inline'?`<p class="bx-small" style="margin-top:0">ControlLib has no named definition of this. Its theorems write the condition out where they use it.</p>`:''}
    ${decls}
    ${(it.lean||[]).length?`<p class="bx-small">Uses ${list(it.lean)}.</p>`:''}`;
  $('#detail').innerHTML=`<div class="bx">
  <div class="bx-crumb"><span><a href="#/library?ch=${it.ch}">Chapter ${it.ch} · ${esc(ch.title)}</a>${it.sec?' &nbsp;·&nbsp; '+esc(it.sec):''}</span>${it.status==='example'?'':`<a href="#/graph?tag=${encodeURIComponent(L)}">Open in the treemap</a>`}</div>
  <div class="bx-grid">
   <div class="bx-book"><p class="bx-cap">The book <span>${mark(it.env)} ${ENV[it.env]}</span></p>
    <div class="bx-st tex"><b>${esc(kname(L))}</b>${it.title?` (${texHTML(it.title)})`:''}<b>.</b> <span class="${ital?'it':''}">${texHTML(it.st)}</span></div>
    ${(it.nl||[]).length?`<p class="bx-small">Cites ${list(it.nl)}.</p>`:''}
   </div>
   <div class="bx-lean">${right}</div>
  </div>
  <div class="bx-foot"><span>${prev?`<a href="#/library?tag=${encodeURIComponent(prev)}">← ${esc(kname(prev))} ${IT[prev].title?ttl(IT[prev].title):''}</a>`:''}</span>
   <span class="bx-used">${usedAll.length?`<details><summary>Used by ${usedAll.length} result${usedAll.length==1?'':'s'}</summary><div class="bx-ul">${usedAll.map(x=>`<a href="#/library?tag=${encodeURIComponent(x)}"><b>${esc(kname(x))}</b> ${IT[x].title?ttl(IT[x].title):''}</a>`).join('')}</div></details>`:'Not used by later results'}</span>
   <span style="text-align:right">${next?`<a href="#/library?tag=${encodeURIComponent(next)}">${esc(kname(next))} ${IT[next].title?ttl(IT[next].title):''} →</a>`:''}</span></div>
  </div>`;
  $('#detail').querySelectorAll('.bx-pt').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const p=$('#bxp'+a.dataset.i);p.hidden=!p.hidden;a.textContent=(p.hidden?'show':'hide')+a.textContent.slice(4)}));
  $('#detail').querySelectorAll('.bx-px').forEach(a=>a.addEventListener('click',async e=>{e.preventDefault();const p=$('#bxp'+a.dataset.i);
    if(!p.innerHTML){try{const P=await(PRF=PRF||fetch('proofs.json'+LV).then(r=>r.json()));p.innerHTML=leanHTML(P[L][+a.dataset.i])}catch(x){PRF=null;p.textContent='The proof could not be loaded.'}}
    p.hidden=!p.hidden;a.textContent=(p.hidden?'show':'hide')+a.textContent.slice(4)}));
  $('#detail').scrollTop=0;typeset($('#detail'));
}
let PRF=null;

/* ---------- LinearSystems library ---------- */
let LIB,SKIP=new Set(),NAME2=Object.create(null),AREAS={'Linear systems':'Solutions, stability, controllability, observability, realization, feedback, LQR, estimation and LQG','Systems':'Continuous- and discrete-time systems and their trajectories','Stability':'Lyapunov stability, LaSalle, linearization, input-to-state stability','Matrix algebra':'Exponential, Jordan form, pseudoinverse, spectra','Analysis':'Integrals, Lie derivatives, least squares','Differential equations':'Existence, uniqueness and the Peano–Baker series','Comparison functions':'Class K and KL functions','Contraction theory':'The norms that the linear-systems files use'};
const MNAME={"Analysis.AbsolutelyContinuous": "Absolutely continuous functions", "Analysis.Brouwer": "Brouwer fixed-point theorem", "Analysis.ConvexAnalysis.Prox": "Proximal operators", "Analysis.ConvexAnalysis.Subdifferential": "Subdifferentials", "Analysis.DiniDeriv": "Dini derivatives", "Analysis.FrechetDerivative": "Fréchet derivatives", "Analysis.IntegralCurves": "Integral curves", "Analysis.Jacobian": "Jacobians", "Analysis.LeastSquares": "Least squares", "Analysis.LieDerivative": "Lie derivatives", "Analysis.Lipschitz": "Lipschitz functions", "Analysis.MonotoneFunctions": "Monotone functions", "Analysis.Norm": "Norms", "Analysis.OmegaLimit": "ω-limit sets", "Analysis.OrderTopology": "Order topology", "Analysis.PositiveDefinite": "Positive definite functions", "Analysis.SLemma": "S-lemma", "Analysis.SpecialFunctions.Exp": "Exponential function", "Analysis.SpecialFunctions.Saturation": "Saturation functions", "Analysis.SpectralRadius": "Spectral radius", "Analysis.SublevelSet": "Sublevel sets", "Analysis.TangentCone": "Tangent cones", "Comparison.ClassK": "Class K functions", "Comparison.ClassKInfty": "Class K∞ functions", "Comparison.ClassKL": "Class KL functions", "Comparison.ClassL": "Class L functions", "Comparison.ComparisonFunctions": "Comparison functions", "Comparison.DecaySystem": "Decay systems", "Comparison.Massera": "Massera’s lemma", "Comparison.PositiveDefiniteBounds": "Bounds on positive definite functions", "Contraction.Norms.Defs": "Vector and matrix norms", "Contraction.Norms.WeightedNorm": "Weighted norms", "LinearAlgebra.Basis": "Bases", "LinearSystems.Continuous": "Continuous-time linear systems", "LinearSystems.Discrete": "Discrete-time linear systems", "LinearSystems.ContinuousTimeLQR": "Continuous-time LQR", "LinearSystems.FiniteHorizonLQR": "Finite-horizon LQR", "LinearSystems.InfiniteHorizonLQR": "Infinite-horizon LQR", "LinearSystems.StochasticLQ": "Stochastic LQ control", "LinearSystems.LinearEstimation": "Linear estimation", "LinearSystems.Controllability.Controllability": "Controllability: further results", "LinearSystems.Controllability.Defs": "Controllability: definitions", "LinearSystems.Controllability.Gramian": "Controllability: Gramian and rank test", "LinearSystems.Controllability.Hautus": "Controllability: Hautus test", "LinearSystems.Controllability.Reachability": "Controllability: reachable subspace", "LinearSystems.Observability.Observability": "Observability: further results", "LinearSystems.Observability.Defs": "Observability: definitions", "LinearSystems.Observability.Gramian": "Observability: Gramian and rank test", "LinearSystems.Observability.Hautus": "Observability: Hautus test", "LinearSystems.IOStability": "Input–output stability", "LinearSystems.KalmanDecomposition.Stabilizability": "Kalman decomposition and stabilizability", "LinearSystems.LTISolutions": "Solutions of LTI systems", "LinearSystems.LTIStability": "Stability of LTI systems", "LinearSystems.LTVSolutions": "Solutions of LTV systems", "LinearSystems.LTVStability": "Stability of LTV systems", "LinearSystems.LyapunovStability": "Lyapunov stability", "LinearSystems.SingularValueDecomposition": "Singular value decomposition", "LinearSystems.MatrixDecompositions": "Matrix decompositions", "LinearSystems.MatrixFunctions": "Functions of a matrix", "LinearSystems.SystemModels": "System models", "LinearSystems.OutputRegulation": "Output regulation", "LinearSystems.StateFeedback": "State feedback", "LinearSystems.KalmanFilter": "Kalman filter", "LinearSystems.Solutions.CtsLTI": "Solution formulas: continuous-time LTI", "LinearSystems.Solutions.CtsLTV": "Solution formulas: continuous-time LTV", "LinearSystems.Solutions.DefsCtsLTV": "Solution formulas: continuous-time definitions", "LinearSystems.Solutions.DefsDiscLTV": "Solution formulas: discrete-time definitions", "LinearSystems.Solutions.DiscLTV": "Solution formulas: discrete-time LTV", "LinearSystems.Stability.Continuous.DifferentialLyapunovEquation": "Differential Lyapunov equation", "LinearSystems.Stability.Continuous.Hurwitz": "Hurwitz matrices", "LinearSystems.Stability.Continuous.HurwitzLogNorm": "Hurwitz matrices and log norms", "LinearSystems.Stability.Continuous.InstabilityCertificate": "Instability certificates", "LinearSystems.Stability.Continuous.LyapunovEquation": "Lyapunov equation: continuous time", "LinearSystems.Stability.Continuous.LyapunovLTI": "Lyapunov functions: continuous-time LTI", "LinearSystems.Stability.Continuous.LyapunovLTV": "Lyapunov functions: continuous-time LTV", "LinearSystems.Stability.DefsStability": "Hurwitz and Schur matrices: definitions", "LinearSystems.Stability.Discrete.LyapunovEquation": "Lyapunov equation: discrete time", "LinearSystems.Stability.Discrete.LyapunovLTI": "Lyapunov functions: discrete-time LTI", "LinearSystems.Stability.Discrete.LyapunovLTV": "Lyapunov functions: discrete-time LTV", "LinearSystems.Stability.Discrete.Schur": "Schur matrices", "MatrixAlgebra.BlockForms": "Block matrices", "MatrixAlgebra.CayleyHamilton": "Cayley–Hamilton theorem", "MatrixAlgebra.Complexify": "Real matrices as complex matrices", "MatrixAlgebra.EuclideanCLM": "Matrices as Euclidean operators", "MatrixAlgebra.Exponential": "Matrix exponential", "MatrixAlgebra.HermitianEigen": "Eigenvalues of Hermitian matrices", "MatrixAlgebra.Jordan": "Jordan form", "MatrixAlgebra.Kronecker": "Kronecker products", "MatrixAlgebra.Laplacian": "Graph Laplacians", "MatrixAlgebra.Metzler": "Metzler matrices", "MatrixAlgebra.PosDef": "Positive definite matrices", "MatrixAlgebra.QuadraticForm": "Quadratic forms", "ODEs.ComparisonLemma": "Comparison lemma", "ODEs.DefsPeanoBaker": "Peano–Baker series: definitions", "ODEs.GronwallBellman": "Grönwall–Bellman inequality", "ODEs.ODE_properties": "Properties of solutions", "ODEs.PeanoBaker": "Peano–Baker series", "ODEs.PicardLindelof": "Picard–Lindelöf theorem", "Stability.Continuous.Chetaev": "Chetaev’s theorem", "Stability.Continuous.Converse": "Converse Lyapunov theorems", "Stability.Continuous.Defs": "Stability: continuous-time definitions", "Stability.Continuous.KLCharacterization": "KL characterizations of stability", "Stability.Continuous.LaSalle": "LaSalle’s principle", "Stability.Continuous.Linearization": "Stability by linearization", "Stability.Continuous.LyapunovFunctions": "Lyapunov functions", "Stability.Continuous.LyapunovTheorems": "Lyapunov theorems: continuous time", "Stability.Discrete.Defs": "Stability: discrete-time definitions", "Stability.Discrete.LyapunovTheorems": "Lyapunov theorems: discrete time", "Systems.Continuous": "Continuous-time systems", "Systems.Discrete": "Discrete-time systems"};
const nice=m=>MNAME[m.slice(11)]||m.split('.').slice(2).join(' / ').replace(/([a-z0-9])([A-Z])/g,'$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g,'$1 $2').replace('La Salle','LaSalle');
function libIndex(){for(const[m,v] of Object.entries(LIB))v.decls.forEach(d=>{const sh=d.n.split('.').pop();(NAME2[sh]=NAME2[sh]||[]).push([m,d.n]);NAME2[d.n]=NAME2[d.n]||[[m,d.n]]})}
const MLNS=/^(Matrix|Polynomial|Finset|Real|Complex|MeasureTheory|Filter|Set|Function|LinearMap|Submodule|Module|Fin|intervalIntegral|ContinuousLinearMap|Asymptotics|Metric|spectrum|Topology|HasDerivAt|HasDerivWithinAt|Continuous|ContinuousOn|Differentiable|deriv|fderiv|Tendsto|IsUnit|charpoly)\b/;
const MLBARE=new Set(['Fin','Matrix','IsUnit','Tendsto','Measure','IsProbabilityMeasure','Icc','Ico','Ioc','Ioo','Ici','Ioi','Iic','Iio','Measurable','AEMeasurable','HasDerivWithinAt','HasDerivAt','HasFDerivAt','ContinuousOn','Continuous','Fintype','DecidableEq','Module','AddCommGroup','IntegrableOn','Integrable','IntervalIntegrable','EReal','ENNReal','NNReal','Finset','Polynomial','Submodule','LinearMap','Differentiable','DifferentiableOn','deriv','derivWithin','Filter','atTop','IsCompact','IsOpen','IsClosed','LipschitzWith','LocallyLipschitzOn','iSup','iInf','sSup','sInf','BddAbove','Summable','IndepFun','iIndepFun','volume','MeasurableSet','StrictMono','Monotone','Antitone','spectrum','IsBigO','IsLittleO','StronglyMeasurable','MemLp','Function']);
const MLNS2=/^(NormedSpace|Sum|Prod|Measure|ProbabilityTheory|Fintype|EReal|ENNReal|NNReal|Nat|Int|Rat|List|Multiset|Pi|Subtype|Equiv|LinearEquiv|InnerProductSpace|EuclideanSpace|WithLp|Basis|FiniteDimensional|Module|Submodule|Polynomial|MvPolynomial|Units|IsUnit|Matrix|Real|Complex|Finset|Set|Filter|LinearMap|Function|MeasureTheory|intervalIntegral|ContinuousLinearMap)\./;
let CTXD=false;function pick(id){
  {const e=(NAME2[id]||[]).find(x=>x[1]===id);if(e)return e[1]}
  for(const p of ['LinearSystems.','Matrix.','VectorNorm.'])if((NAME2[p+id]||[]).some(x=>x[1]===p+id))return p+id;
  const sh=id.split('.').pop();const sys=(CTXD?['DiscreteSystem.','ContinuousSystem.']:['ContinuousSystem.','DiscreteSystem.']).find(p=>(NAME2[p+sh]||[]).some(x=>x[1]===p+sh));if(sys&&/^[A-Z]/.test(sh))return sys+sh;
  if(!id.includes('.'))return null;const t=NAME2[sh];return t&&t.length===1&&!SKIP.has(sh)&&sh.length>5?t[0][1]:null}
function linkLean(html){return html.replace(/(?<![\w.'])([A-Za-z_][\w'.₀-₉ℂ]*)/g,(m0,id)=>{const t=id.length>2&&!/^(by|fun|let|have|show|from|if|then|else|match|with|where|calc|theorem|lemma|def|noncomputable|structure|abbrev|instance|span|class|ext|simp|norm|trans|symm|convert)$/.test(id)?pick(id):null;if(t)return `<a href="#/lean?decl=${encodeURIComponent(t)}">${id}</a>`;
  const ML=q=>`<a class="ml" title="Mathlib: ${q}" href="https://leanprover-community.github.io/mathlib4_docs/find/?pattern=${encodeURIComponent(q)}#doc" target="_blank" rel="noopener">${id}</a>`;
  if(MLBARE.has(id))return ML(id);
  if(id.includes('.')&&(MLNS.test(id)||MLNS2.test(id)))return ML(id);
  {const mm=id.match(/^[A-Z][\w']{0,2}[₀-₉]*\.(PosDef|PosSemidef|IsHermitian|IsSymm|rank|det|trace|transpose|conjTranspose|mulVec|vecMul|charpoly|inv|submatrix|mulVecLin|toLin')$/);if(mm)return ML('Matrix.'+mm[1])}
  return id})}
function leanLinked(s){CTXD=/Discrete/.test(s);const h=leanHTML(s);return LIB?h.split(/(<[^>]+>)/).map(t=>t.startsWith('<')?t:linkLean(t)).join(''):h}
const MCH={'ControlLib.LinearSystems.Stability.Discrete.LyapunovEquation':10,'ControlLib.LinearSystems.Controllability.Defs':13};
function modCh(m){if(MCH[m])return MCH[m];const n={};LIB[m].decls.forEach(d=>(d.labs||[]).forEach(L=>{if(IT[L])n[IT[L].ch]=(n[IT[L].ch]||0)+1}));const e=Object.entries(n).sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0];return e?+e[0]:0}
function buildLib(){const ms=Object.keys(LIB),ch={};ms.forEach(m=>ch[m]=modCh(m));const row=m=>`<div class="mrow" data-m="${m}" title="${m}"><span>${nice(m)}</span><span class="c">${ch[m]?'Ch. '+ch[m]:''}</span></div>`;
  let h=PARTS.map(p=>{const a=ms.filter(m=>ch[m]>=p[0]&&ch[m]<=p[1]).sort((x,y)=>ch[x]-ch[y]);return a.length?`<div class="part">${p[2]}</div>`+a.map(row).join(''):''}).join('');
  const rest=ms.filter(m=>!ch[m]);h+=`<details class="msup"><summary class="part">Supporting modules (${rest.length})</summary>`+Object.keys(AREAS).map(a=>{const l=rest.filter(m=>LIB[m].area===a).sort((x,y)=>nice(x).localeCompare(nice(y)));return l.length?`<div class="adesc" style="margin-top:8px"><b>${a}</b></div>`+l.map(row).join(''):''}).join('')+'</details>';
  $('#ltree').innerHTML=h;
  if(!buildLib.on){buildLib.on=1;$('#ltree').addEventListener('click',e=>{const r=e.target.closest('.mrow');if(r)location.hash='#/lean?mod='+r.dataset.m});
  $('#lnfind').addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();if(!q){buildLib();return}
    const hits=[];for(const[m,v] of Object.entries(LIB))v.decls.forEach(d=>{if(d.n.toLowerCase().includes(q)||(d.t||'').toLowerCase().includes(q))hits.push([m,d])});
    $('#ltree').innerHTML='<div class="searchres">'+hits.slice(0,200).map(([m,d])=>`<a href="#/lean?decl=${encodeURIComponent(d.n)}">${esc(d.n)}${d.h?' <span class="tag">lemma</span>':''}</a>`).join('')+(hits.length>200?`<div class="none" style="padding:6px 12px">${hits.length-200} more…</div>`:'')+'</div>'})}
}
function docBlock(t){t=t.replace(/`?l\d\d:[a-z]+:[\w-]+`?\s*/g,'');return `<div class="doc">${docHTML(t)}</div>`}
function docHTML(t){return esc(t).replace(/^#+\s*([^\n]*)\n?/gm,'<b>$1</b>\n').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/`([^`]+)`/g,'<code>$1</code>').replace(/(^|[\s(])\*([^*\n]+(?:\n[^*\n]+)?)\*/g,'$1<i>$2</i>').replace(/\n\s*\n/g,'<br><br>')}
function usedBy(d){const ub=d.ub||[],bk=(d.bk||[]).filter(L=>IT[L]&&!(d.labs||[]).includes(L));if(!d.nub&&!bk.length)return '';
  const a=n=>`<a href="#/lean?decl=${encodeURIComponent(n)}" class="mono" style="margin-right:12px;display:inline-block">${esc(n)}</a>`;
  return `<details class="proof"><summary>Used by ${d.nub} declaration${d.nub===1?'':'s'}${bk.length?` and in ${bk.length} book result${bk.length===1?'':'s'}`:''}</summary>${ub.length?`<div class="kv" style="line-height:1.9"><b style="color:var(--ink);font-weight:600">ControlLib:</b> ${ub.map(a).join('')}${d.nub>ub.length?'…':''}</div>`:''}${bk.length?`<div class="kv" style="line-height:1.9"><b style="color:var(--ink);font-weight:600">Book:</b> ${bk.map(L=>`<a href="#/library?tag=${encodeURIComponent(L)}" style="margin-right:12px;display:inline-block">${esc(kname(L))}</a>`).join('')}</div>`:''}</details>`}
function tutorialHTML(){const S=D.stats,f=n=>Number(n).toLocaleString('en-US');
  return `<div class="tut"><h1>ControlLib 1.0</h1>
<p>ControlLib is an open library of control theory in Lean 4, built on Mathlib, by Anand Gokhale, George J. Pappas and Francesco Bullo. Its aim is to give researchers a verified foundation on which to formalize their own results.</p>
<p>Version 1.0 includes linear systems theory as developed in the book, along with nonlinear stability, contraction theory, the mathematics these need and other control-theoretic foundations in Lean. Every proof is complete and rests only on Lean’s standard axioms.</p>
<div class="ovcards clcards">
<a class="ovcard" href="https://anandgokhale.github.io/ControlLib/" target="_blank" rel="noopener"><b>ControlLib website</b><span>The home of the library.</span><em>Visit the website →</em></a>
<a class="ovcard" href="https://anandgokhale.github.io/ControlLib/blueprint/" target="_blank" rel="noopener"><b>Blueprint</b><span>Its theorems in mathematical notation.</span><em>Read the blueprint →</em></a>
<a class="ovcard" href="https://github.com/AnandGokhale/ControlLib/tree/v1.0" target="_blank" rel="noopener"><b>Source code</b><span>Version 1.0 on GitHub.</span><em>Browse the code →</em></a>
</div>
<h2>What is in the library</h2>
<p>ControlLib is organized in modules. A module is one Lean file on one topic, such as the Kalman filter, with its definitions, theorems and proofs. These numbers are for the whole library:</p>
<div class="ovnums">${[[S.lib.modules,'modules (Lean files)'],[S.lib.definitions,'definitions'],[S.lib.theorems,'theorems and lemmas'],[S.lib.lines,'lines of Lean, with comments']].map(([x,l])=>`<div><b>${f(x)}</b><span>${l}</span></div>`).join('')}</div>
<p>Most of the theorems and lemmas are intermediate steps toward the main results. The book relies on ${S.shown} of the modules; the others go beyond it, mostly in contraction theory and nonlinear stability.</p>
<h2>The library and the book</h2>
<p>ControlLib is written for general use, not as a transcript of the book. A result of the book may appear as several theorems or in a more general form, and some definitions differ. To see the library through the book, open <a href="#/library">Book results in Lean</a>, where the definitions and results link to their source in ControlLib or Mathlib.</p>
<h2 id="install">How to use ControlLib</h2>
${installHTML()}
<h2>Cite ControlLib</h2>
<pre class="tcode">@misc{AG-GJP-FB:26-ControlLib,
  author       = {Anand Gokhale and George J. Pappas and Francesco Bullo},
  title        = {{ControlLib}: A Formal Library for Control Theory in {Lean 4}},
  year         = {2026},
  howpublished = {\\url{https://github.com/AnandGokhale/ControlLib}},
  note         = {Version 1.0.0}
}</pre></div>`}
function installHTML(){return `<div class="tinst">
<ol class="isteps">
<li><b>Install Lean.</b> Follow the <a href="https://lean-lang.org/install/" target="_blank" rel="noopener">official instructions</a>, which set up Lean and the VS Code editor.</li>
<li><b>Add ControlLib to your project.</b> In the project’s <code>lakefile.toml</code>:
<pre class="tcode">[[require]]
name = "ControlLib"
git = "https://github.com/AnandGokhale/ControlLib"
rev = "v1.0"</pre>
Set the project’s <code>lean-toolchain</code> file to the version ControlLib 1.0 uses:
<pre class="tcode">leanprover/lean4:v4.36.0</pre></li>
<li><b>Download it.</b> The second command fetches Mathlib already compiled:
<pre class="tcode">lake update
lake exe cache get</pre></li>
<li><b>Use a result.</b> Open a Lean file and look up the Kalman rank condition, <a href="#/library?tag=l13:thm:kalman">Theorem 13.6</a>:
<pre class="tcode">import ControlLib
open LinearSystems

#check controllableOn_iff_rank_ctrb
#print axioms controllableOn_iff_rank_ctrb</pre>
The first command shows the statement, the second the axioms its proof rests on. To find the name of any other result, open its page under <a href="#/library">Book results in Lean</a>.</li>
</ol>
<p><b>Or check every proof yourself.</b> Download the library and build it:</p>
<pre class="tcode">git clone --branch v1.0 https://github.com/AnandGokhale/ControlLib
cd ControlLib
lake exe cache get
lake build</pre></div>`}
function showOverview(){
  const res=LABS.filter(isR),S=D.stats,f=n=>Number(n).toLocaleString('en-US'),n=k=>res.filter(L=>IT[L].status===k).length;
  const row=a=>`<div class="ovnums">${a.map(([x,l])=>`<div><b>${x}</b><span>${l}</span></div>`).join('')}</div>`;
  const nd=res.filter(L=>IT[L].env==='definition').length,ndef=d=>d?nd:LABS.length-nd;
  const K='l13:thm:kalman',kt=IT[K],kd=kt&&kt.decls[0];
  $('#ovbody').innerHTML=`<div class="ovin">
   <h2 class="ovclaim">Formalized and verified in Lean 4</h2>
   <p class="ovlede">All ${ndef(0)} results of the book have been formalized and verified in Lean, a formal language in which proofs are checked by machine.</p>
   <p class="ovlede">The definitions, theorems, propositions, lemmas and corollaries are in <a href="#/lean">ControlLib 1.0</a>, an open library for control theory by Anand Gokhale, George J. Pappas and Francesco Bullo, and in Mathlib, on which it is built. The Lean code for the worked examples is on this site. <a href="#/library">Book results in Lean</a> shows all of it side by side with the text of the book.</p>
   <h2>What is Lean?</h2>
   <p class="ovp"><a href="https://lean-lang.org" target="_blank" rel="noopener">Lean</a> is a proof assistant and a programming language. Definitions, theorems and proofs are written in a formal language, precise enough for a machine to check the proofs. It is free and open source, and mathematicians use it to build <a href="https://leanprover-community.github.io/" target="_blank" rel="noopener">Mathlib</a>, a shared library that covers much of the linear algebra and analysis this book relies on.</p>
   <h2>What does “formalized” mean?</h2>
   <p class="ovp">To formalize a theorem is to state it in Lean, with every object defined and every hypothesis explicit, and then to prove it there. Here is the statement of the Kalman rank condition, <a href="#/library?tag=${K}">Theorem ${kt?esc(kt.num):''}</a>, in the book and in Lean.</p>
   ${kd?`<div class="gx ovgx"><div><div class="cap">The book</div><div class="tex">${texHTML(kt.st)}</div></div><div><div class="cap">Lean</div><pre class="lean">${leanLinked(kd.stmt)}</pre></div></div>
   <p class="ovp">Here <code>Matrix (Fin n) (Fin m) ℝ</code> is the type of real n × m matrices, and <code>hT</code> is a name for the hypothesis T &gt; 0. The proof, omitted here, follows <code>:=</code>. That controllability does not depend on the horizon T is a second theorem, listed with this one under Theorem 13.6.</p>`:''}
   <h2>What does “verified” mean?</h2>
   <p class="ovp">Every proof has been checked by machine, step by step, down to the axioms. Lean accepts a step only if it follows from the definitions, the hypotheses and results already proved, so a complete proof has no gaps and no unstated assumptions. Its correctness rests on Lean’s proof checker, a small program, and not on the care of a referee.</p>
   <h2>The book in Lean</h2>
   ${row([[f(res.length-ndef(1)),'theorems, propositions, lemmas and corollaries'],[f(LABS.length-res.length),'worked examples'],[f(ndef(1)),'definitions']])}
   <p class="ovp">The ${ndef(0)} results are the theorems, propositions, lemmas and corollaries together with the worked examples. A single result of the book often corresponds to several Lean statements: apart from the examples, the book’s definitions and results correspond to ${f(S.used.decls+S.used.mathlib)} declarations in ControlLib and Mathlib. The code for the examples is in <a href="https://github.com/pappasgj/LinearSystems" target="_blank" rel="noopener">LinearSystems</a>, the archive of the book’s original formalization.</p>
   <h2>Explore</h2>
   <div class="ovcards">
    <a href="#/library" class="ovcard"><b>Book results in Lean</b><span>The text of the book and its Lean code, side by side. A good place to start is the Kalman rank condition, Theorem 13.6.</span><em>Open the results →</em></a>
    <a href="#/graph?view=map" class="ovcard"><b>Treemap</b><span>Every definition, result and example at a glance, with their dependencies in the book and in Lean.</span><em>Open the treemap →</em></a><a href="#/graph?view=conc" class="ovcard"><b>Concept graph</b><span>How the concepts of the library are related, from linear algebra to the Kalman filter, computed from the Lean source.</span><em>Open the concept graph →</em></a>
    <a href="#/lean" class="ovcard"><b>ControlLib</b><span>The open library of control theory behind these pages: what it covers, how to build your own results on it, and how to cite it.</span><em>Open the library →</em></a>
   </div>
  </div>`;typeset($('#ovbody'));}
function showLib(mod,decl){
  let full=null;
  if(decl){const t=NAME2[decl]||NAME2[decl.split('.').pop()];if(t){mod=t[0][0];full=t[0][1]}}
  document.querySelectorAll('#ltree .mrow').forEach(r=>{r.classList.toggle('on',r.dataset.m===mod);if(r.dataset.m===mod&&r.closest('details'))r.closest('details').open=true});
  if(!mod||!LIB[mod]){$('#ldetail').innerHTML=tutorialHTML();$('#ldetail').scrollTop=0;return}
  const M=LIB[mod],ds=M.decls,thm=d=>d.k==='theorem'||d.k==='lemma',src='https://github.com/AnandGokhale/ControlLib/blob/v1.0/'+M.file;
  const one=d=>`<div class="decl" id="d-${esc(d.n)}"><h3><span>${esc(d.n)}</span><span class="k">${thm(d)?(d.h?'lemma':'theorem'):d.k}</span>${(d.labs||[]).map(L=>`<a class="tag" href="#/library?tag=${encodeURIComponent(L)}">${esc(kname(L))}</a>`).join('')}<a class="tag" href="${src}#L${d.line}" target="_blank" rel="noopener">source</a></h3>${d.t?`<div class="kv" style="font-size:15px;color:var(--ink)">${ttl(d.t)}</div>`:''}${d.doc?docBlock(d.doc):''}<pre class="lean">${leanLinked(d.s)}</pre>${d.pl?`<div class="kv">proof: ${d.pl} line${d.pl===1?'':'s'}</div>`:''}${usedBy(d)}</div>`;
  const defs=ds.filter(d=>!thm(d)&&d.k!=='instance'),thms=ds.filter(d=>thm(d)&&!d.h),lem=ds.filter(d=>thm(d)&&d.h);
  const imp=a=>a.map(i=>`<a href="#/lean?mod=${i}">${nice(i)}</a>`).join('');
  $('#ldetail').innerHTML=`<div class="dwrap"><div class="mhead"><span class="kindh"><a href="#/lean">← ControlLib</a> · ${M.area} · <a href="${src}" target="_blank" rel="noopener"><code>${esc(M.file)}</code></a></span><h1>${nice(mod)}</h1><pre class="mimp">import ${esc(mod)}</pre></div>
   ${M.doc?`<details class="mdev"><summary>Notes from the source file</summary><div class="mdoc">${docHTML(M.doc)}</div></details>`:''}
   ${M.imports.length?`<div class="kv">Imports: ${imp(M.imports)}</div>`:''}${M.by.length?`<div class="kv">Imported by: ${imp(M.by)}</div>`:''}
   ${defs.length?`<div class="dsec"><h2>Definitions (${defs.length})</h2>${defs.map(one).join('')}</div>`:''}
   ${thms.length?`<div class="dsec"><h2>Theorems (${thms.length})</h2>${thms.map(one).join('')}</div>`:''}
   ${lem.length?`<div class="dsec"><details ${thms.length?'':'open'}><summary style="cursor:pointer;font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--mute);font-weight:600">Lemmas (${lem.length})</summary>${lem.map(one).join('')}</details></div>`:''}</div>`;
  if(full){const el=document.getElementById('d-'+full);if(el){const det=el.closest('details');if(det)det.open=true;el.scrollIntoView();el.style.background='#fffbe6';setTimeout(()=>el.style.background='',1500)}}else $('#ldetail').scrollTop=0;
  typeset($('#ldetail'));
}

/* ---------- global search ---------- */
let GSEL=-1;
function snippet(t,q){const plain=t.replace(/\\(?:emph|textbf|index|idef|label)\{([^}]*)\}/g,'$1').replace(/\s+/g,' ');const i=plain.toLowerCase().indexOf(q);if(i<0)return '';const a=Math.max(0,i-50),b=Math.min(plain.length,i+q.length+60);return (a?'…':'')+esc(plain.slice(a,i))+'<mark>'+esc(plain.slice(i,i+q.length))+'</mark>'+esc(plain.slice(i+q.length,b))+(b<plain.length?'…':'')}
function gsearch(q){if(!IT)return;q=q.trim().toLowerCase();const box=$('#gres');GSEL=-1;if(q.length<2){box.style.display='none';return}
  const hits=[];
  LABS.forEach(L=>{const it=IT[L];let sc=0,sn='';if(L.toLowerCase().includes(q)||kname(L).toLowerCase()===q||(it.num&&it.num===q))sc=3;else if((it.title||'').toLowerCase().includes(q))sc=2;else if(it.st.toLowerCase().includes(q)){sc=1;sn=snippet(it.st,q)}
    if(sc)hits.push([sc,'#/library?tag='+encodeURIComponent(L),`<span class="gk">${esc(kname(L))}</span><span class="gl">${L}</span><br>${ttl(it.title)}${sn?`<div class="gs">${sn}</div>`:''}`])});
  if(LIB)for(const[m,v] of Object.entries(LIB))v.decls.forEach(d=>{if(!d.h&&d.n.toLowerCase().includes(q))hits.push([d.n.toLowerCase()===q||d.n.toLowerCase().endsWith('.'+q)?4:2,'#/lean?decl='+encodeURIComponent(d.n),`<span class="gk">Lean ${d.k==='lemma'?'theorem':d.k} · ${nice(m)}</span><span class="gl">${esc(d.n)}</span>${d.t?` <span class="gk" style="float:none">${esc(d.t)}</span>`:''}`])});
  hits.sort((a,b)=>b[0]-a[0]);
  box.innerHTML=(hits.length?`<div class="gh">${hits.length} match${hits.length>1?'es':''}${hits.length>40?' · showing 40':''} · ↑↓ to move, Enter to open</div>`:'')+(hits.slice(0,40).map(h=>`<a href="${h[1]}">${h[2]}</a>`).join('')||'<div class="none" style="padding:10px">No matches</div>');box.style.display='block';typeset(box)}
function gmove(d){const as=[...document.querySelectorAll('#gres a')];if(!as.length)return;GSEL=Math.max(0,Math.min(as.length-1,GSEL+d));as.forEach((a,i)=>a.classList.toggle('sel',i===GSEL));as[GSEL].scrollIntoView({block:'nearest'})}
$('#gq').addEventListener('input',e=>gsearch(e.target.value));$('#gq').addEventListener('focus',e=>gsearch(e.target.value));
$('#gq').addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();gmove(1)}else if(e.key==='ArrowUp'){e.preventDefault();gmove(-1)}else if(e.key==='Enter'){const as=[...document.querySelectorAll('#gres a')];const a=as[GSEL<0?0:GSEL];if(a){location.hash=a.getAttribute('href');$('#gres').style.display='none';e.target.blur()}}else if(e.key==='Escape'){$('#gres').style.display='none';e.target.blur()}});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();$('#gq').focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('.gsearch'))$('#gres').style.display='none'});$('#gres').addEventListener('click',()=>{$('#gres').style.display='none'});

/* ---------- progress ---------- */
/* ---------- routing ---------- */
let built={};
function route(){if(location.hash&&!location.hash.startsWith('#/')&&document.querySelector('.lean').dataset.view)return;const h=location.hash.startsWith('#/')?location.hash:'#/';const[path,q]=h.slice(1).split('?');const v=path.replace(/^\//,'')||'home';const tag=q&&new URLSearchParams(q).get('tag');
  {const R=document.querySelector('.lean');if(R.dataset.view&&R.dataset.view!==v)window.scrollTo(0,0);R.dataset.view=v;const B=R.querySelector('.bk-lean-btn');if(B){B.textContent=v==='home'?'Formalized in Lean →':'← Back to the book';B.setAttribute('href',v==='home'?'./#/overview':'./#/');}}document.querySelectorAll('.view').forEach(s=>s.classList.toggle('on',s.id===v));{const _gv=(new URLSearchParams(q||'').get('tag'))?'map':((new URLSearchParams(q||'').get('view')||(typeof gView!=='undefined'?gView:'map'))==='conc'?'conc':'map');document.querySelectorAll('.lean-sub nav a').forEach(a=>a.classList.toggle('on',a.dataset.v===v&&(!a.dataset.gv||a.dataset.gv===_gv)))}
  if(v==='home')return;if(!IT){load();return}
  if(v==='graph'){const view=new URLSearchParams(q||'').get('view');if(!built.g){buildCity();built.g=1;requestAnimationFrame(fit)}if(tag){setGView('map');setTimeout(()=>{if(window.TMPIN)TMPIN(tag)},60)}else{showFocus(null);setGView(view==='city'?'map':(view||gView))}}
  if(v==='library'){if(!built.l){buildTree();built.l=1}const chq=new URLSearchParams(q||'').get('ch');if(chq)showChapter(chq);else showDetail(tag)}
  if(v==='overview')showOverview();
  if(v==='lean'){if(!built.n){buildLib();built.n=1}const qs=new URLSearchParams(q||'');showLib(qs.get('mod'),qs.get('decl'))}}

// the data (about 1.5 MB compressed) is fetched only when a Lean view is opened, not for the book page
let LOADING=0;
function load(){if(LOADING)return;LOADING=1;const R=document.querySelector('.lean');R.classList.remove('failed');R.classList.add('loading');
Promise.all([fetch('data.json'+LV).then(r=>r.json()),fetch('macros.json'+LV).then(r=>r.json()),fetch('lib.json'+LV).then(r=>r.json())]).then(([d,mac,lib])=>{
  LIB=lib;SKIP=new Set(d.skip);libIndex();D=d;IT=d.items;LABS=Object.keys(IT);LABS.forEach(L=>(BYCH[IT[L].ch]=BYCH[IT[L].ch]||[]).push(L));
  if($('#meta'))$('#meta').textContent='ControlLib 1.0';if($('#foot'))$('#foot').style.display='none';
  if($('#treeleg'))$('#treeleg').innerHTML=kindLeg();if($('#gleg'))$('#gleg').innerHTML=kindLeg();document.querySelectorAll('#gkeymap .legend').forEach(l=>l.innerHTML=kindLeg());document.querySelector('.lean').classList.remove('loading');route();
  window.MathJax={tex:{macros:mac,inlineMath:[['$','$']],displayMath:[['$$','$$'],['\\[','\\]']],processEnvironments:true},svg:{fontCache:'global'},startup:{typeset:false,ready:()=>{MathJax.startup.defaultReady();(window._pendingTS||[]).forEach(typeset)}}};
  const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-svg-full.js';s.async=true;document.head.appendChild(s);
}).catch(e=>{LOADING=0;console.error(e);R.classList.remove('loading');R.classList.add('failed')});
}
route();
window.addEventListener('hashchange',route);
$('#zin').onclick=()=>zoom(1/1.25);$('#zout').onclick=()=>zoom(1.25);$('#zfit').onclick=fit;
$('#gview').onclick=e=>{const b=e.target.closest('button');if(b)location.hash='#/graph?view='+b.dataset.v};
$('#gedge').onclick=e=>{const b=e.target.closest('button');if(!b)return;gEdge=b.dataset.v;$('#gedge').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));drawEdges();if(focusL)showFocus(focusL)};
$('#gnode').onclick=e=>{const b=e.target.closest('button');if(!b)return;gNodes[b.dataset.v]=!gNodes[b.dataset.v];b.classList.toggle('on');applyNodeFilter()};
$('#gfind').addEventListener('keydown',e=>{if(e.key!=='Enter')return;const q=e.target.value.toLowerCase().trim();if(!q)return;const L=LABS.find(L=>L.toLowerCase().includes(q))||LABS.find(L=>(IT[L].title||'').toLowerCase().includes(q));if(L)location.hash='#/graph?tag='+encodeURIComponent(L)});
$('#gfind').addEventListener('input',e=>{const q=e.target.value.toLowerCase().trim();document.querySelectorAll('#csvg rect[data-l]').forEach(r=>{const L=r.dataset.l;const hit=q&&(L.toLowerCase().includes(q)||(IT[L].title||'').toLowerCase().includes(q));r.setAttribute('stroke-width',hit?2.5:1);r.setAttribute('stroke',hit?'#990000':(IT[L].status==='none'?'#CFD6E2':'rgba(255,255,255,0)'))})});

window.addEventListener('resize',()=>{if(gView==='map'&&$('#mapbody')&&$('#mapbody').style.display!=='none')drawMap()});

let TMPINNED=null;
function drawMap(){
  const wrap=$('#bmapw'),svg=$('#msvg'),tip=$('#mtip');if(!wrap||!IT)return;
  const W=Math.max(320,wrap.clientWidth-40);if(svg.dataset.w==String(W))return;svg.dataset.w=W;
  const NS='http://www.w3.org/2000/svg',mk=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);(p||svg).appendChild(e);return e};
  svg.innerHTML='';
  const res=Object.keys(IT);
  const cnt=a=>{const d=a.filter(L=>IT[L].env==='definition').length;return `${d} definition${d===1?'':'s'} · ${a.length-d} results`};
  const byc={};res.forEach(L=>{const c=+IT[L].ch;(byc[c]=byc[c]||[]).push(L)});
  const n=c=>(byc[c]||[]).length,isV=L=>1;
  const cttl=c=>(D&&D.chapters&&D.chapters[c]&&D.chapters[c].title)||('Chapter '+c);
  const narrow=W<900, GAP=14, PO=8, HP=30, GC=8, PC=10, CW=6.6, K=2;
  const PR=narrow?PARTS.map((p,i)=>[i]):[[0,1,2],[3,4,5],[6]];          // parts per page row, in reading order
  const NPC=narrow?1:3, pw=(W-GAP*(NPC-1))/NPC, cw=(pw-2*PO-GC*(K-1))/K;
  const s=Math.max(8,Math.floor((cw-2*PC)/9*4)/4),q=s-Math.max(2,s*0.2),scol=Math.floor((cw-2*PC)/s);
  const wrapT=(t,m)=>{const ws=t.split(' ');let a='',b='';for(const x of ws){if(!b&&(a+(a?' ':'')+x).length<=m)a+=(a?' ':'')+x;else b+=(b?' ':'')+x}return b?[a,b.length>m?b.slice(0,Math.max(1,m-1))+'…':b]:[a]};
  const POSM={},SQ={};const gBoxes=mk('g',{}),gEdges=mk('g',{'pointer-events':'none'});
  // card rows of a part: pairs; a lone last chapter spans the full part width
  const crows=pi=>{const p=PARTS[pi],cs=[];for(let c=p[0];c<=p[1];c++)cs.push(c);const r=[];for(let i=0;i<cs.length;i+=K)r.push(cs.slice(i,i+K));return r};
  const need=(c,w)=>Math.ceil(n(c)/Math.floor((w-2*PC)/s));
  let Y=0;
  PR.forEach(row=>{
    const R=row.map(crows),nr=Math.max(...R.map(r=>r.length));
    const rh=[];for(let k=0;k<nr;k++)rh.push(58+PC+s*Math.max(1,...R.map(r=>r[k]?Math.max(...r[k].map(c=>need(c,r[k].length===1?pw-2*PO:cw))):0)));
    const ph=HP+rh.reduce((a,b)=>a+b,0)+GC*(nr-1)+PO;
    row.forEach((pi,ci)=>{const X=ci*(pw+GAP),p=PARTS[pi],all=R[ci].flat().flatMap(c=>byc[c]||[]),v=all.filter(isV).length,f=all.filter(L=>IT[L].status!=='none').length;
      mk('rect',{x:X,y:Y,width:pw,height:ph,rx:8,fill:'#F3F5F9'},gBoxes);
      mk('text',{x:X+10,y:Y+20,'font-size':14,'font-weight':700,fill:'#011F5B'},gBoxes).textContent=p[2];
      if(pw>360)mk('text',{x:X+pw-10,y:Y+20,'text-anchor':'end','font-size':12,fill:'#4A5263'},gBoxes).textContent=cnt(all);
      let yy=Y+HP;
      R[ci].forEach((r,ri)=>{const cwp=r.length===1?pw-2*PO:cw;
        r.forEach((c,j)=>{const x0=X+PO+j*(cw+GC),ls=byc[c]||[],N=ls.length,vv=ls.filter(isV).length,ff=ls.some(L=>IT[L].status!=='none'),g=mk('g',{},gBoxes);
          mk('rect',{x:x0,y:yy,width:cwp,height:rh[ri],rx:6,fill:'#fff',stroke:'#DDE1E8'},g);
          wrapT('Ch. '+c+'  '+cttl(c),Math.floor((cwp-2*PC)/CW)).forEach((ln,i)=>mk('text',{x:x0+PC,y:yy+17+i*15,'font-size':12.5,'font-weight':700,fill:'#1B1F2A'},g).textContent=ln);
          mk('text',{x:x0+PC,y:yy+47,'font-size':11.5,fill:vv===N?'#011F5B':'#4A5263'},g).textContent=cnt(ls);
          const cols=Math.floor((cwp-2*PC)/s);
          ls.forEach((L,m)=>{const st=IT[L].status,none=st==='none',sx=x0+PC+(m%cols)*s,sy=yy+58+Math.floor(m/cols)*s;POSM[L]=[sx+q/2,sy+q/2];
            const kd=IT[L].env,rr=mk('rect',{x:sx,y:sy,width:q,height:q,rx:2,class:'msq','data-k':kd,style:`fill:${col(L)}`},g);SQ[L]=rr;
            rr.addEventListener('mouseenter',()=>{const it=IT[L];tip.innerHTML=`<b>${esc(ENV[it.env]||'')} ${esc(it.num||'')}</b> ${ttl(it.title)}<br><span style="color:#4A5263">Ch. ${it.ch} · ${esc(it.sec||'')}</span><br>${st==='example'?'Lean code on this site':esc(ST[st][0])}`;tip.style.display='block';showDeps(L)});
            rr.addEventListener('mousemove',e=>{const bb=wrap.getBoundingClientRect();let x=e.clientX-bb.left+14,y=e.clientY-bb.top+wrap.scrollTop+14;if(x+340>bb.width)x=e.clientX-bb.left-350;tip.style.left=x+'px';tip.style.top=y+'px'});
            rr.addEventListener('mouseleave',()=>{tip.style.display='none';showDeps(TMPINNED)});
            rr.addEventListener('click',()=>{location.hash='#/library?tag='+encodeURIComponent(L)})})});
        yy+=rh[ri]+GC})});
    Y+=ph+GAP});
  const maxY=Y;
  window.TMPIN=L=>{TMPINNED=L;showDeps(L);const c=POSM[L];if(c){const bb=svg.getBoundingClientRect();window.scrollTo({top:window.scrollY+bb.top+c[1]-window.innerHeight/2,behavior:'smooth'})}};
  function showDeps(L){gEdges.innerHTML='';Object.values(SQ).forEach(r=>r.style.opacity='');if(!L)return;
    const it=IT[L],E={};const add=(a,b,k)=>{if(!POSM[a]||!POSM[b]||a===b)return;const key=a+'>'+b;E[key]=E[key]?(E[key]===k?k:'both'):k};
    (it.lean||[]).forEach(d=>add(d,L,'lean'));(it.usedby_lean||[]).forEach(d=>add(L,d,'lean'));(it.nl||[]).forEach(d=>add(d,L,'nl'));(it.citedby||[]).forEach(d=>add(L,d,'nl'));
    const keep=new Set([L]);const ds={lean:'',nl:'2 5',both:''},sw={lean:1.6,nl:1.8,both:3};
    Object.entries(E).forEach(([key,k])=>{const [a,b]=key.split('>');keep.add(a);keep.add(b);const [x1,y1]=POSM[a],[x2,y2]=POSM[b],mx=(x1+x2)/2,my=(y1+y2)/2-Math.min(120,Math.hypot(x2-x1,y2-y1)*.25);
      mk('path',{d:`M${x1},${y1} Q${mx},${my} ${x2},${y2}`,fill:'none',stroke:'#1B2A4A','stroke-width':sw[k],'stroke-dasharray':ds[k],'stroke-linecap':'round',opacity:.75},gEdges)});
    Object.entries(SQ).forEach(([k2,r])=>{if(!keep.has(k2))r.style.opacity='.25'});
    const c=POSM[L];mk('circle',{cx:c[0],cy:c[1],r:q*0.75,fill:'none',stroke:'#011F5B','stroke-width':2},gEdges)}
  svg.setAttribute('viewBox',`0 0 ${W} ${maxY}`);svg.style.height=maxY+'px';
}
