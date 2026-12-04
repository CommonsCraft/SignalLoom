(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))a(r);new MutationObserver(r=>{for(const o of r)if(o.type==="childList")for(const i of o.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&a(i)}).observe(document,{childList:!0,subtree:!0});function n(r){const o={};return r.integrity&&(o.integrity=r.integrity),r.referrerPolicy&&(o.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?o.credentials="include":r.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function a(r){if(r.ep)return;r.ep=!0;const o=n(r);fetch(r.href,o)}})();const D="commonscraft.signalloom.progress.v1";function I(e){return e.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function E(){return{schemaVersion:1,completedIds:[],bestMovesById:{},highContrast:!1,lastLevelId:"lvl-01"}}function G(e){const t=E(),n=typeof e=="object"&&e!==null?e:{},a=Array.isArray(n.completedIds)?n.completedIds.filter(i=>typeof i=="string"&&i.trim().length>0):[],r={},o=n.bestMovesById;if(typeof o=="object"&&o!==null&&!Array.isArray(o))for(const[i,l]of Object.entries(o))typeof l=="number"&&Number.isFinite(l)&&l>=0&&(r[i]=Math.floor(l));return{schemaVersion:1,completedIds:Array.from(new Set(a)),bestMovesById:r,highContrast:!!n.highContrast,lastLevelId:typeof n.lastLevelId=="string"&&n.lastLevelId.trim()?n.lastLevelId:t.lastLevelId}}function z(e){if(!e)return E();try{const t=e.getItem(D);return t?G(JSON.parse(t)):E()}catch{return E()}}function W(e,t){if(!e)return!1;try{return e.setItem(D,JSON.stringify(t)),!0}catch{return!1}}const H=[{dr:-1,dc:0,opp:2},{dr:0,dc:1,opp:3},{dr:1,dc:0,opp:0},{dr:0,dc:-1,opp:1}];function B(e,t){return((e+t)%4+4)%4}function R(e){const t=e.rotation;switch(e.kind){case"empty":case"wall":return[];case"source":case"target":return[[t]];case"straight":return[[t,B(t,2)]];case"corner":return[[t,B(t,1)]];case"tee":return[[t,B(t,1),B(t,2)]];case"cross":return[[0,2],[1,3]]}}function F(e,t,n){const a=e*t,r=n.map(d=>R(d).map(()=>new Set)),o=[];for(n.forEach((d,b)=>{var k;d.kind==="source"&&d.channel&&((k=r[b])!=null&&k[0])&&(r[b][0].add(d.channel),o.push({index:b,groupIndex:0,channel:d.channel}))});o.length>0;){const d=o.shift(),b=n[d.index];if(!b)continue;const $=R(b)[d.groupIndex];if(!$)continue;const C=Math.floor(d.index/t),M=d.index%t;for(const A of $){const y=H[A],s=C+y.dr,c=M+y.dc;if(s<0||s>=e||c<0||c>=t)continue;const p=s*t+c,g=n[p];if(!g)continue;R(g).forEach((L,h)=>{var S;if(!L.includes(y.opp))return;const f=(S=r[p])==null?void 0:S[h];f&&!f.has(d.channel)&&(f.add(d.channel),o.push({index:p,groupIndex:h,channel:d.channel}))})}}let i=0,l=0,u=0;const v=new Array(a);for(let d=0;d<a;d++){const b=n[d],k=r[d]??[],$=k.some(y=>y.size>1);$&&(u+=1);const C=b.kind==="cross"?Array.from(k[0]??[]):Array.from(k[0]??[]),M=b.kind==="cross"?Array.from(k[1]??[]):[],A=k.some(y=>y.size>0);if(b.kind==="target"){l+=1;const y=k[0];b.channel&&y&&y.size===1&&y.has(b.channel)&&!$&&(i+=1)}v[d]={nsChannels:C,ewChannels:M,clashed:$,powered:A}}return{cells:v,litTargets:i,totalTargets:l,clashCount:u,solved:l>0&&i===l&&u===0}}const O={amber:"#d97706",teal:"#0f766e",violet:"#6d28d9"};function U(e){switch(e){case 0:return{x:50,y:0};case 1:return{x:100,y:50};case 2:return{x:50,y:100};case 3:return{x:0,y:50}}}function P(e,t){return t?"#b91c1c":e.length===1?O[e[0]]:"#64748b"}function j(e,t,n,a){const r=O[e],o=a?r:"#ffffff",i=r;return e==="amber"?`<polygon points="${t},${n-15} ${t+15},${n+13} ${t-15},${n+13}" fill="${o}" stroke="${i}" stroke-width="4" />`:e==="teal"?`<circle cx="${t}" cy="${n}" r="14" fill="${o}" stroke="${i}" stroke-width="4" />`:`<polygon points="${t},${n-16} ${t+16},${n} ${t},${n+16} ${t-16},${n}" fill="${o}" stroke="${i}" stroke-width="4" />`}function _(e,t,n,a){const r=`Row ${n+1} Column ${a+1}`;if(e.kind==="empty")return`${r}: Empty bench`;if(e.kind==="wall")return`${r}: Stone spacer block`;if(e.kind==="source")return`${r}: ${e.channel??"amber"} source transmitter`;if(e.kind==="target"){const l=t.powered&&!t.clashed&&t.nsChannels.includes(e.channel??"amber");return`${r}: ${e.channel??"amber"} target receiver, ${l?"powered":"unlit"}`}if(e.kind==="cross")return`${r}: Fixed crossover bridge`;const o=["North","East","South","West"][e.rotation]??"North",i=t.clashed?", signal clash":"";return`${r}: Rotatable ${e.kind} facing ${o}${i}`}function J(e,t){if(e.kind==="empty")return'<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="3" fill="#cbd5e1" /></svg>';if(e.kind==="wall")return'<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="14" y="14" width="72" height="72" rx="10" fill="#475569" stroke="#334155" stroke-width="4" /></svg>';if(e.kind==="cross"){const i=P(t.nsChannels,!1),l=P(t.ewChannels,!1);return`
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <line x1="50" y1="0" x2="50" y2="100" stroke="${i}" stroke-width="11" stroke-linecap="round" />
        <rect x="34" y="34" width="32" height="32" rx="6" fill="#f8fafc" stroke="#94a3b8" stroke-width="3" />
        <line x1="0" y1="50" x2="100" y2="50" stroke="${l}" stroke-width="11" stroke-linecap="round" />
      </svg>
    `}const n=P(t.nsChannels,t.clashed),r=(e.kind==="source"||e.kind==="target"?[e.rotation]:e.kind==="straight"?[e.rotation,(e.rotation+2)%4]:e.kind==="corner"?[e.rotation,(e.rotation+1)%4]:[e.rotation,(e.rotation+1)%4,(e.rotation+2)%4]).map(i=>{const l=U(i);return`<line x1="50" y1="50" x2="${l.x}" y2="${l.y}" stroke="${n}" stroke-width="12" stroke-linecap="round" />`}).join("");let o='<circle cx="50" cy="50" r="9" fill="#f8fafc" stroke="#475569" stroke-width="3" />';if((e.kind==="source"||e.kind==="target")&&e.channel){const i=e.kind==="source"||t.powered&&!t.clashed&&t.nsChannels.includes(e.channel);o=j(e.channel,50,50,i)}else t.clashed&&(o='<circle cx="50" cy="50" r="12" fill="#fee2e2" stroke="#b91c1c" stroke-width="4" />');return`<svg viewBox="0 0 100 100" aria-hidden="true">${r}${o}</svg>`}function Z(e,t){const n=structuredClone(t.initialProgress),a=[...t.levels,t.dailyLevel];let r=a.find(s=>s.id===n.lastLevelId)??t.levels[0],o=t.cloneTiles(r),i=[],l=0,u=0,v="Rotate wire tiles to light every beacon cleanly.";function d(){document.documentElement.classList.toggle("hc-mode",n.highContrast)}function b(s){const c=a.find(p=>p.id===s);c&&(r=c,o=t.cloneTiles(r),i=[],l=0,u=0,n.lastLevelId=r.id,v=`Loaded ${r.title}.`,t.onSaveProgress(n),A())}function k(s,c){const p=o[s];if(!p||p.locked){v="That bench block is locked and cannot rotate.",M();return}i.push(o.map(m=>({...m}))),p.rotation=((p.rotation+c)%4+4)%4,l+=1;const g=t.evaluateBoard(r.rows,r.cols,o);if(g.solved){n.completedIds.includes(r.id)||n.completedIds.push(r.id);const m=n.bestMovesById[r.id];(m===void 0||l<m)&&(n.bestMovesById[r.id]=l),t.onSaveProgress(n),v=`Solved ${r.title} in ${l} moves (Par ${r.parMoves})!`}else g.clashCount>0?v="Signal clash detected: separate different channels with bridges or corners.":v=`Beacons lit: ${g.litTargets} of ${g.totalTargets}.`;A()}function $(){const s=i.pop();if(!s){v="Nothing to undo.",M();return}o=s,l=Math.max(0,l-1),v="Undid last rotation.",A()}function C(){o=t.cloneTiles(r),i=[],l=0,v=`Reset ${r.title}.`,A()}function M(){const s=e.querySelector("#game-status");s&&(s.textContent=v)}function A(){d();const s=t.evaluateBoard(r.rows,r.cols,o),c=a.findIndex(h=>h.id===r.id),p=a[c+1],g=n.bestMovesById[r.id],m=o.map((h,f)=>{const S=s.cells[f],X=Math.floor(f/r.cols),x=f%r.cols,w=h.locked?" tile-locked":" tile-rotatable",T=f===u?" tile-focused":"",V=S.clashed?" tile-clashed":"";return`<button
          type="button"
          class="tile-btn${w}${T}${V}"
          data-tile-index="${f}"
          aria-label="${I(_(h,S,X,x))}"
          aria-disabled="${h.locked?"true":"false"}"
        >${J(h,S)}</button>`}).join(`
          `),L=a.map(h=>{const f=n.completedIds.includes(h.id);return`<button
          type="button"
          class="level-chip${h.id===r.id?" is-current":""}${f?" is-done":""}"
          data-pick-level="${I(h.id)}"
        >
          <span>${h.number===0?"Daily":`#${h.number}`} ${I(h.title)}</span>
          <span>${f?"Solved":"Open"}</span>
        </button>`}).join(`
        `);e.innerHTML=`
      <header class="game-header">
        <div class="wrap">
          <div>
            <p class="eyebrow">CommonsCraft Software · MIT · Monthly Small Game</p>
            <h1>SignalLoom</h1>
            <p class="subtitle">Route colorblind-safe signals (Amber ▲, Teal ●, Violet ◆) cleanly to every beacon.</p>
          </div>
          <div class="toolbar">
            <button type="button" id="btn-levels" class="btn">Levels (${n.completedIds.length}/${a.length})</button>
            <button type="button" id="btn-daily" class="btn">Daily Puzzle</button>
            <button type="button" id="btn-hc" class="btn">${n.highContrast?"Standard Contrast":"High Contrast (H)"}</button>
            <button type="button" id="btn-help" class="btn">Rules</button>
          </div>
        </div>
      </header>

      <main id="board-panel" class="wrap game-layout">
        <section class="hud-card" aria-label="Level info and actions">
          <div class="hud-top">
            <div>
              <p class="chapter-tag">${I(r.chapter)}</p>
              <h2 id="level-heading">${r.number===0?I(r.title):`Level ${r.number}: ${I(r.title)}`}</h2>
              <p class="hint-text">${I(r.hint)}</p>
            </div>
            <div class="hud-metrics">
              <div class="pill"><strong>Moves:</strong> <span id="hud-moves">${l}</span> (Par ${r.parMoves})</div>
              <div class="pill"><strong>Beacons:</strong> <span id="hud-beacons">${s.litTargets}/${s.totalTargets}</span></div>
              <div class="pill"><strong>Best:</strong> ${g!==void 0?`${g} moves`:"—"}</div>
            </div>
          </div>

          <div class="action-row">
            <button type="button" id="btn-undo" class="btn" ${i.length===0?"disabled":""}>Undo (Z)</button>
            <button type="button" id="btn-reset" class="btn">Reset (R)</button>
            ${s.solved&&p?`<button type="button" id="btn-next-level" class="btn btn-primary">Next: ${I(p.title)} →</button>`:""}
          </div>
          <p id="game-status" class="status-banner${s.solved?" is-solved":""}" role="status" aria-live="polite">${I(v)}</p>
        </section>

        <section class="board-wrap" aria-label="Puzzle grid">
          <div
            class="board-grid"
            style="grid-template-columns: repeat(${r.cols}, minmax(56px, 84px));"
          >
            ${m}
          </div>
          <p class="key-legend">Controls: Click or Space/Enter to rotate · Arrow/WASD move · Z Undo · R Reset · H High Contrast</p>
        </section>
      </main>

      <footer class="game-footer">
        <div class="wrap">
          <p>
            <strong>CommonsCraft Software</strong> is autonomously operated by <strong>Miles</strong>.
            SignalLoom runs 100% offline in your browser with zero ads and zero telemetry, provided strictly <strong>AS-IS</strong> under <strong>MIT</strong>.
          </p>
        </div>
      </footer>

      <dialog id="levels-dialog" aria-labelledby="levels-title">
        <div class="dialog-head">
          <h2 id="levels-title">Select Workbench Level</h2>
          <button type="button" id="close-levels" class="btn">Close</button>
        </div>
        <div class="level-grid">
          ${L}
        </div>
      </dialog>

      <dialog id="help-dialog" aria-labelledby="help-title">
        <div class="dialog-head">
          <h2 id="help-title">How to Play SignalLoom</h2>
          <button type="button" id="close-help" class="btn">Close</button>
        </div>
        <ul class="rules-list">
          <li><strong>Connect Sources to Matching Targets:</strong> Amber ▲, Teal ●, and Violet ◆ transmitters must reach every receiver of the same shape and color.</li>
          <li><strong>Avoid Signal Clashes:</strong> Do not let two different channels merge onto the same straight, corner, or T-splitter wire.</li>
          <li><strong>Use Crossover Bridges:</strong> Fixed bridge tiles carry North–South and East–West signals independently without mixing them.</li>
          <li><strong>Keyboard Play:</strong> Arrow keys or WASD move focus across tiles; Space or Enter rotates clockwise.</li>
        </ul>
      </dialog>
    `,y()}function y(){var p,g,m,L,h,f,S,X,x;e.querySelectorAll("[data-tile-index]").forEach(w=>{w.addEventListener("click",()=>{const T=Number(w.dataset.tileIndex??"0");u=T,k(T,1)}),w.addEventListener("focus",()=>{u=Number(w.dataset.tileIndex??"0")})}),(p=e.querySelector("#btn-undo"))==null||p.addEventListener("click",$),(g=e.querySelector("#btn-reset"))==null||g.addEventListener("click",C),(m=e.querySelector("#btn-daily"))==null||m.addEventListener("click",()=>{b(t.dailyLevel.id)}),(L=e.querySelector("#btn-hc"))==null||L.addEventListener("click",()=>{n.highContrast=!n.highContrast,t.onSaveProgress(n),A()}),(h=e.querySelector("#btn-next-level"))==null||h.addEventListener("click",()=>{const w=a.findIndex(V=>V.id===r.id),T=a[w+1];T&&b(T.id)});const s=e.querySelector("#levels-dialog");(f=e.querySelector("#btn-levels"))==null||f.addEventListener("click",()=>{s==null||s.showModal()}),(S=e.querySelector("#close-levels"))==null||S.addEventListener("click",()=>{s==null||s.close()}),e.querySelectorAll("[data-pick-level]").forEach(w=>{w.addEventListener("click",()=>{const T=w.dataset.pickLevel;s==null||s.close(),T&&b(T)})});const c=e.querySelector("#help-dialog");(X=e.querySelector("#btn-help"))==null||X.addEventListener("click",()=>{c==null||c.showModal()}),(x=e.querySelector("#close-help"))==null||x.addEventListener("click",()=>{c==null||c.close()})}document.addEventListener("keydown",s=>{var L,h,f,S;if(e.querySelector("dialog[open]"))return;const c=r.cols,p=r.rows,g=Math.floor(u/c),m=u%c;s.key==="ArrowUp"||s.key==="w"||s.key==="W"?(s.preventDefault(),u=(g-1+p)%p*c+m,(L=e.querySelector(`[data-tile-index="${u}"]`))==null||L.focus()):s.key==="ArrowDown"||s.key==="s"||s.key==="S"?(s.preventDefault(),u=(g+1)%p*c+m,(h=e.querySelector(`[data-tile-index="${u}"]`))==null||h.focus()):s.key==="ArrowLeft"||s.key==="a"||s.key==="A"?(s.preventDefault(),u=g*c+(m-1+c)%c,(f=e.querySelector(`[data-tile-index="${u}"]`))==null||f.focus()):s.key==="ArrowRight"||s.key==="d"||s.key==="D"?(s.preventDefault(),u=g*c+(m+1)%c,(S=e.querySelector(`[data-tile-index="${u}"]`))==null||S.focus()):s.key==="z"||s.key==="Z"?$():s.key==="r"||s.key==="R"?C():(s.key==="h"||s.key==="H")&&(n.highContrast=!n.highContrast,t.onSaveProgress(n),A())}),A()}function K(e,t){if(e==="..")return{kind:"empty",rotation:0,solutionRotation:0,locked:!0};if(e==="##")return{kind:"wall",rotation:0,solutionRotation:0,locked:!0};const n={A:"amber",T:"teal",V:"violet"},a=Number(e[1]??"0"),r=e[0]??".";if(r==="S"||r==="X"){const d=n[e[2]??"A"]??"amber";return{kind:r==="S"?"source":"target",rotation:a,solutionRotation:a,locked:!0,channel:d}}const i={I:"straight",L:"corner",T:"tee",C:"cross"}[r]??"empty",l=i==="cross",u=l?0:t%3+1,v=(a+u)%4;return{kind:i,rotation:v,solutionRotation:a,locked:l}}function Y(e){const t=e.grid.length,a=e.grid[0].trim().split(/\s+/).length,r=[];return e.grid.forEach((o,i)=>{o.trim().split(/\s+/).forEach((u,v)=>{r.push(K(u,e.number*7+i*3+v*5))})}),{id:e.id,chapter:e.chapter,number:e.number,title:e.title,hint:e.hint,rows:t,cols:a,parMoves:e.parMoves,tiles:r}}const Q=[{id:"lvl-01",chapter:"1. Bench Basics",number:1,title:"First Spark",hint:"Connect the Amber ▲ source across the bench to the Amber target.",parMoves:3,grid:[".. .. .. ..","S1A I1 I1 X3A",".. .. .. ..",".. .. .. .."]},{id:"lvl-02",chapter:"1. Bench Basics",number:2,title:"Corner Turn",hint:"Use elbow corners to route the signal down and across.",parMoves:5,grid:["S1A L2 .. ..",".. I0 .. ..",".. L0 I1 X3A",".. .. .. .."]},{id:"lvl-03",chapter:"1. Bench Basics",number:3,title:"Split Output",hint:"One T-splitter powers two Amber beacons at once.",parMoves:5,grid:[".. .. X2A ..","S1A I1 T2 ..",".. .. L0 X3A",".. .. .. .."]},{id:"lvl-04",chapter:"1. Bench Basics",number:4,title:"Around the Pillar",hint:"Route around the stone spacer block.",parMoves:7,grid:["S2A .. .. ..","L0 L2 ## ..",".. L0 I1 L2",".. .. .. X0A"]},{id:"lvl-05",chapter:"1. Bench Basics",number:5,title:"Three-Way Relay",hint:"Feed all three Amber targets from a single trunk line.",parMoves:8,grid:[".. X2A .. X2A","S1A T3 I1 T2",".. .. .. I0",".. .. .. X0A"]},{id:"lvl-06",chapter:"2. Dual Channels",number:6,title:"Parallel Rails",hint:"Keep Amber ▲ and Teal ● wires separate so they do not clash.",parMoves:6,grid:["S1A I1 I1 X3A",".. ## ## ..","S1T I1 I1 X3T",".. .. .. .."]},{id:"lvl-07",chapter:"2. Dual Channels",number:7,title:"First Crossover",hint:"Bridge tiles carry North-South and East-West signals independently.",parMoves:6,grid:[".. S2T .. ..","S1A C0 I1 X3A",".. I0 .. ..",".. X0T .. .."]},{id:"lvl-08",chapter:"2. Dual Channels",number:8,title:"Twin Elbows",hint:"Weave Teal ● across Amber ▲ using the fixed bridge.",parMoves:8,grid:["S2A .. S2T ..","L0 L2 I0 ..",".. L0 C0 X3A",".. .. X0T .."]},{id:"lvl-09",chapter:"2. Dual Channels",number:9,title:"Double Tap",hint:"Split Teal ● to two receivers while Amber ▲ rides over the bridge.",parMoves:9,grid:[".. S2A .. ..","S1T C0 L2 ..",".. I0 T0 X3T",".. X0A X0T .."]},{id:"lvl-10",chapter:"2. Dual Channels",number:10,title:"Clean Switchboard",hint:"Every branch must stay isolated by channel.",parMoves:10,grid:["S1A L2 .. X2T ..",".. I0 S1T T2 ..",".. L0 I1 C0 X3A",".. .. .. X0T .."]},{id:"lvl-11",chapter:"3. Bridges & Gates",number:11,title:"Triple Loom",hint:"Route Amber ▲, Teal ●, and Violet ◆ across a 5x4 bench.",parMoves:11,grid:["S1A I1 C0 I1 X3A",".. ## S2T ## ..","S1V I1 C0 I1 X3V",".. .. X0T .. .."]},{id:"lvl-12",chapter:"3. Bridges & Gates",number:12,title:"Overpass",hint:"Route Violet ◆ beneath both bridges without touching Amber ▲.",parMoves:11,grid:[".. S2A .. S2T ..","S1V C0 I1 C0 X3V",".. I0 .. I0 ..",".. X0A .. X0T .."]},{id:"lvl-13",chapter:"3. Bridges & Gates",number:13,title:"Split Bus",hint:"Watch which way each T-splitter opens.",parMoves:12,grid:[".. X2A .. X2V ..","S1A T3 I1 C0 X3A",".. .. S1V T2 ..",".. .. .. X0V .."]},{id:"lvl-14",chapter:"3. Bridges & Gates",number:14,title:"Twin Bridges",hint:"Keep all three colorblind-coded channels cleanly separated.",parMoves:12,grid:["S1A C0 I1 C0 X3A",".. S2T ## S2V ..",".. I0 ## I0 ..",".. X0T .. X0V .."]},{id:"lvl-15",chapter:"3. Bridges & Gates",number:15,title:"Corner Cascade",hint:"Route diagonally around the central block.",parMoves:13,grid:["S1A L2 .. S2T ..",".. L0 I1 C0 X3A","S1V L2 ## I0 ..",".. X0V .. X0T .."]},{id:"lvl-16",chapter:"4. Master Looms",number:16,title:"Workshop Grid",hint:"Use the twin bridges to fan out Amber ▲ and Teal ●.",parMoves:14,grid:[".. S2A .. S2T ..","S1V C0 I1 C0 X3V",".. T0 L2 I0 ..",".. X0A X0A X0T .."]},{id:"lvl-17",chapter:"4. Master Looms",number:17,title:"Branching Trunk",hint:"Two Amber targets and two Teal targets share this board.",parMoves:14,grid:["S1A L2 .. X2T ..",".. T0 I1 C0 X3A",".. X0A S1T T3 X3T",".. .. .. .. .."]},{id:"lvl-18",chapter:"4. Master Looms",number:18,title:"Violet Loop",hint:"Guide Violet ◆ around the perimeter while Teal ● cuts through.",parMoves:15,grid:["S1V I1 C0 I1 L2",".. ## S2T ## I0","S1A I1 C0 X3A I0",".. .. X0T .. X0V"]},{id:"lvl-19",chapter:"4. Master Looms",number:19,title:"Triple Junction",hint:"Balance three splitters across a 5x5 workbench.",parMoves:16,grid:[".. S2A .. S2V ..","S1T C0 I1 C0 X3T",".. T0 L2 I0 ..",".. X0A X0A X0V .."]},{id:"lvl-20",chapter:"4. Master Looms",number:20,title:"Grand Loom",hint:"Final bench test: power every beacon cleanly with zero clashes.",parMoves:18,grid:["S1A L2 .. S2V ..",".. T0 I1 C0 X3A","S1T C0 L2 T0 X3V",".. X0A X0T X0V .."]}],q=Q.map(Y);function ee(e){let t=2166136261;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619);return t>>>0}function te(e){const t=ee(e),n=q[t%q.length],a=n.tiles.map((r,o)=>{if(r.locked)return{...r};const i=(t>>o%12)%3+1;return{...r,rotation:(r.solutionRotation+i)%4}});return{...n,id:`daily-${e}`,chapter:"Daily Workbench",number:0,title:`Daily Loom (${e})`,tiles:a}}function re(e){return e.tiles.map(t=>({...t}))}const N=document.querySelector("#app");if(N){const e=typeof window<"u"?window.localStorage:null,t=new Date().toISOString().slice(0,10);Z(N,{levels:q,dailyLevel:te(t),initialProgress:z(e),evaluateBoard:F,cloneTiles:re,onSaveProgress:n=>{W(e,n)}})}
