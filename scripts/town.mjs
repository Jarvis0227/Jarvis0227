// A miniature waterfront above the original track. The same snapshot always
// generates the same skyline, even when an Actions run is retried.
import {esc} from '../docs/map.mjs';
export function town(track, data, stopInset=10) {
  const month=Number(data.day.slice(5,7));
  const season=Math.floor(month%12/3);
  const [name,leaf,flower]=[
    ['冬','#759eb0','#fff'],['春','#df85a9','#ffcae0'],['夏','#389c86','#95d995'],['秋','#d47c47','#ffbe73']
  ][season];
  const fresh=Date.parse(data.day)-Date.parse(data.articles.latest[0].date)<7*86400000;
  let seed=227;
  function rnd(max){seed=seed*16807%2147483647;return Math.floor(seed%max)}
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const stars=repeat(Math.min(320,data.stars),i=>{
    const x=rnd(847), y=rnd(51);
    return i%11?`<rect x="${x}" y="${y}" width="1.5" height="1.5"/>`:`<path d="M${x} ${y}h5m-2.5-2.5v5" stroke="white"/>`;
  });
  const trees=[9,31,98,180,321,458,506,676,796,820,842].map((x,i)=>`
    <g transform="translate(${x} ${69-i%3*3})">
      <rect x="-2" width="4" y="-23" height="33" fill="#936b64"/>
      <path d="M-13 0v-14h4v-7h5v-5h9v6h5v7h4V0z" fill="${leaf}"/>
      <path d="M-14 -8v-6h4v-7h5v-5H6v5h5v7H8v-3h-9v5h-6v4z" fill="${flower}"/>
    </g>`).join('');
  const houses=[55,116,252,381,612,744].map((x,i)=>`
    <g transform="translate(${x} ${72-(i%2)*7})">
      <rect x="-22" y="-24" width="44" height="41" fill="${['#ffeba8','#fff3e3','#fcd7d7'][i%3]}"/>
      <path d="M-26 -22v-5h4v-5h5v-6h34v6h5v5h4v5z" fill="${['#d37180','#578ca3'][i%2]}"/>
      <path d="M-22 -32h6v-6h32v6h6" fill="none" stroke="${season?'#ffd1ab':'#fff'}" stroke-width="4"/>
      ${repeat(4,j=>`<rect x="${-18+j%2*24}" y="${-19+Math.floor(j/2)*12}" width="11" height="8" fill="#4e738d"/>${i+6*j<data.commits?`<rect class="lights" x="${-17+j%2*24}" y="${-18+Math.floor(j/2)*12}" width="9" height="6" fill="#fff485"/>`:''}`)}
    </g>`).join('');
  const stops=data.sites.map(({name},i)=>{
    const x=Math.floor(stopInset+i*(848-2*stopInset)/Math.max(1,data.sites.length-1));
    return `<g><title>${esc(name)}</title><circle cx="${x}" cy="116" r="3.8" fill="#fff" stroke="#db708e" stroke-width="2"/></g>`;
  }).join('');
  const flakes=season===2?'':repeat(36,i=>`<rect x="${rnd(846)}" y="${rnd(114)-24}" width="${season?4:2}" height="2" rx="1" fill="${flower}"/>`);
  const sky=`<rect width="848" height="88" fill="url(#day)"/>
    <rect class="night" width="848" height="88" fill="url(#night)"/>
    <circle cx="632" cy="26" r="13" fill="#ffeab1"/>
    <circle class="night" cx="638" cy="22" r="12" fill="#928fcf"/>
    <g class="night" fill="#fff">${stars}</g>
    <use href="#cloud" x="187" y="5"/><use href="#cloud" x="696" y="16"/>
    <use href="#cloud" x="404" y="14"/>
    <g transform="translate(0 46)">
    ${track.slice(track.indexOf('<path fill="#a2cbcd"'),track.indexOf('<path fill="none" stroke="#526f84"'))}</g>
    ${houses}${trees}
    <g transform="translate(0 46)">
    ${track.slice(track.indexOf('<path fill="none" stroke="#526f84"'),track.lastIndexOf('  </g>'))}</g>
    <g transform="translate(715 83)">
      <path d="M0 0v15" stroke="#895b58" stroke-width="3"/>
      <rect x="-9" y="-10" width="18" height="14" rx="3" fill="#de5e64"/>
      <path stroke="#fff" d="M-6 -6H6"/>
      ${fresh?'<g class="mail"><rect x="-8" y="-27" width="16" height="10" fill="white" stroke="#be5477"/><path d="M-8 -27l8 6 8-6" fill="none" stroke="#be5477"/></g>':''}
    </g>
    <g class="snow">${flakes}</g>
    <rect y="106" width="848" height="20" fill="#f8f1ed"/>
    <path d="M${stopInset} 116H${848-stopInset}" stroke="#e9a3b8" stroke-width="2"/>${stops}`;
  return track.slice(0,track.indexOf('<g clip-path="url(#edge)"'))
    .replace('height="60" viewBox="0 0 848 60"','height="126" viewBox="0 0 848 126"')
    .replace('height="60" rx="7"','height="126" rx="9"')
    .replace('听雨站，开往海边的列车',`听雨站 · ${name} · ${data.sites.length} 站 · ${data.commits} 盏灯 · ${data.stars} Stars`)
    +`<defs>
      <linearGradient id="day" x2="0" y2="1"><stop stop-color="#a2daff"/><stop offset="1" stop-color="#ffefd5"/></linearGradient>
      <linearGradient id="night" x2="0" y2="1"><stop stop-color="#7e86cc"/><stop offset=".54" stop-color="#bdade8"/><stop offset="1" stop-color="#ffc3aa"/></linearGradient>
    </defs>
    <style>
      .night{opacity:.05;animation:dusk 45s ease-in-out -9s infinite}
      .lights{animation:lit 45s ease-in-out -9s infinite}
      .snow{animation:fall 8s linear infinite}
      .mail{animation:float 1.6s ease-in-out infinite alternate}
      @keyframes dusk{0%,18%,100%{opacity:.04}49%,72%{opacity:1}}
      @keyframes lit{0%,18%,100%{opacity:.45}49%,72%{opacity:1}}
      @keyframes fall{from{transform:translate(-15px,-14px);opacity:0}30%,70%{opacity:.95}to{transform:translate(20px,50px);opacity:0}}
      @keyframes float{to{transform:translateY(-6px)}}
      @media(prefers-reduced-motion:reduce){.night,.lights,.snow,.mail{animation:none}}
    </style>
    <g clip-path="url(#edge)" shape-rendering="crispEdges">${sky}</g></svg>`;
}
