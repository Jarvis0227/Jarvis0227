// Original pixel scenery, drawn on a two-pixel grid. Avoid external assets in README SVGs.
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');

export function sky(w,h,small){
  let seed=226;
  function rnd(limit){seed=seed*16807%2147483647;return seed%limit}
  const clouds=(y,zoom,opacity,fill,shade)=>`<g transform="translate(-40 ${y}) scale(${zoom})" opacity="${opacity}">
    ${repeat(Math.ceil(w/(zoom*64))+2,i=>`<g transform="translate(${64*i} ${rnd(17)})">
      <path fill="${fill}" d="M-16 15h12v-5h9V6h7V0h7v-5h16v4h7v6h5v5h15v5h10v80h-88z"/>
      <path fill="${shade}" d="M-14 24H-3v-6h10v-3h10v-5h8V5h16v6h6v3h13v5h13v80h-87z"/>
      <path fill="white" opacity=".72" d="M11 2h8v2h-8zm12-6h9v2h-9zM0 24h10v1H0z"/>
    </g>`)}
  </g>`;
  const canopy=`<g id="canopy">
    <path fill="#835e78" d="M0 0h14v9h19V5h12v-5h4v8h-8v6H21v6H11v12H6v9H0z"/>
    <path stroke="#796886" stroke-width="2" fill="none" d="M9 27h12v6h10M21 8h15v11h10"/>
    ${[[1,0],[19,2],[38,3],[57,-3],[3,13],[20,14],[5,28],[34,13],[15,24],[48,5],[29,-3],[7,42]].map(([x,y],i)=>`<g transform="translate(${x} ${y})">
      <path fill="${i%3?'#f78da8':'#ec819e'}" d="M-10-5h5v-4H5v3h6V5H6v4H-6V6h-4z"/>
      <path fill="${i%2?'#ffbad1':'#ffd1dd'}" d="M-10-6h4v-4H5v4h5V0H6v4H-6V1h-4z"/>
      <path fill="#fff2e9" d="M-7-4h3v3h-3zm5-4h4v3h-4zm5 6h4v3H3z"/>
      <path fill="#ffcd80" d="M-3 0h3v3h-3z"/>
    </g>`).join('')}
  </g>`;
  return `<defs>
    <linearGradient id="soda" x2="0" y2="1">
      <stop stop-color="#79c5fb"/><stop offset=".5" stop-color="#b7ecff"/>
      <stop offset=".78" stop-color="#fff0cb"/><stop offset="1" stop-color="#fedde7"/>
    </linearGradient>
    <path id="glint" fill="#fff" d="M-1-6h2v4h2v1h3v2H2v2H1v3h-2V2h-2V1h-3v-2h4v-2h1z"/>
    <g id="winged-mail" stroke-linejoin="round">
      <path fill="#fff" stroke="#77aace" stroke-width="1.3" d="M-7 0l-12-6q0 5 4 7-1 4 8 5M7 0l12-6q0 5-4 7 1 4-8 5"/>
      <rect x="-10" y="-7" width="20" height="14" rx="2.5" fill="#fffdf6" stroke="#be6887" stroke-width="1.4"/>
      <path d="M-9-5L0 1 9-5" fill="none" stroke="#df849e" stroke-width="1.3"/>
      <path d="M-4 0Q-4-4 0-2 4-4 4 0L0 4Z" fill="#ff668b"/>
    </g>
    ${canopy}
  </defs>
  <g shape-rendering="crispEdges">
    <rect width="${w}" height="${h}" fill="url(#soda)"/>
    ${repeat(small?16:32,i=>`<path fill="white" opacity=".52" d="M${rnd(w)} ${rnd(h*.56|0)+14}h${rnd(35)+5}v2h-${rnd(7)}v-1h-18z"/>`)}
    ${clouds(h-106,1.9,.56,'#fffffa','#fff6ec')}
    ${clouds(h-67,1.5,.87,'#fffefd','#ffe2df')}
    ${clouds(h-43,1.7,1,'#fff6ef','#f8d3df')}
    ${clouds(h-21,1.3,.98,'#fffaf6','#e2def9')}
    <g transform="scale(${small ? .68:1.5})"><use href="#canopy"/></g>
    <g transform="translate(${w} 0) scale(${small?-.68:-1.5} ${small ? .68:1.5})"><use href="#canopy"/></g>
    ${repeat(2,i=>`<g class="glints" style="animation-delay:-${i*2}s">${repeat(small?13:21,()=>`<use href="#glint" transform="translate(${rnd(w)} ${rnd(h-50)}) scale(${rnd(3)*.34+.38})"/>`)}</g>`)}
    ${repeat(3,i=>`<g class="petals" style="animation-delay:-${i*3}s">${repeat(small?5:8,()=>`<path transform="translate(${rnd(w)} ${rnd(h)})" fill="${rnd(2)?'#ff99b2':'#ffccdf'}" d="M0 0h4v-2h3v3H5v2H0z"/>`)}</g>`)}
  </g>`;
}

export function teahouse(w,h,small){
  const arch=['#ff96ae','#ffc49a','#ffed9b','#a2e5b7','#94caf9','#c6aff5'].map((color,j)=>{
    const radius=52-j*2;
    const steps=Array.from({length:radius+1},(_,i)=>Math.round(.5*Math.sqrt(radius*radius-(radius-i)**2))*2);
    return `<path d="M-${radius} 0${steps.map((y,i)=>'V-'+y+'H'+(i-radius)).join('')}V0Z" fill="${color}"/>`;
  }).join('');
  const scale=small?1.49:1.94;
  return `<g class="shop" transform="translate(${w/2} ${h/2-3}) scale(${scale})" shape-rendering="crispEdges">
    <defs>
      <g id="lamp">
        <path d="M0 0v5" stroke="#844957"/>
        <path d="M-3 3h6v2h1v8H3v2h-6v-2h-1V5h1z" fill="#9d4a51"/>
        <path d="M-3 5h6v8h-6z" fill="#f8636e"/>
        <path d="M-2 5h3v8h-3z" fill="#ff9b73"/>
        <path d="M-2 6h1v5h-1z" fill="#fff1b5"/>
        <path d="M-1 15h2v3h-2z" fill="#dc5952"/>
      </g>
      <g id="planter">
        <path fill="#698480" d="M-7-2H7v4H5v2H-5V2h-2z"/>
        <path fill="#489e83" d="M-9-2v-4h5v-4h4v2h6v2h3v5H-9z"/>
        <path fill="#80cd8c" d="M-8-4v-2h4v-4h4v2h5v2H1v1h-4v1z"/>
        <path fill="#ff87a7" d="M-6-6h3v3h-3zm7-3h3v3H1zm3 5h3v3H4z"/><path fill="#fff3b4" d="M-1-5h2v2h-2z"/>
      </g>
    </defs>
    <g transform="translate(0 8) scale(1.12 .91)" opacity=".8">
      <g id="arc">${arch}<path d="M-40 0A40 40 0 0 1 0-40V0Z" fill="#bdeaff"/></g>
      <use href="#arc" transform="scale(-1 1)"/>
    </g>
    ${[-1,1].map(sign=>`<g transform="scale(${sign} 1)">
      <path d="M45 4h5v-5h5v-5h8v4h5v4h9v4H45Z" fill="#ffffff"/>
      <path d="M48 6h29v2H62v2H48Zm22 5h9v1h-9z" fill="#e3edfc"/>
    </g>`).join('')}
    <path fill="#a8ccec" d="M-52 16h105v5h-6v3h-9v2H27v2h-54v-2h-11v-2h-10v-3h-4z"/>
    <path fill="#fffbf4" d="M-55 18v-5h4V9h7v-4h10v6h70V6h6V4h6v7h5v5h4v3h-9v2h-9v2h-69v-1h-7v1h-8v-3h-6v-2z"/>
    <path fill="#79506a" d="M-39-8h78v25h5v3h-88v-3h5z"/>
    <path fill="#fde2a7" d="M-37-6h74v23h-74z"/>
    <path fill="#ecab77" d="M-37-6h74v7h-74zM-37 14h74v3h-74z"/>
    <path fill="#975960" d="M-12 2h24v15h-24z"/>
    <path fill="#5b8690" d="M-10 4h9v12h-9zm11 0h9v12H1z"/>
    <path fill="#93ced1" d="M-10 4h8v7h-8zm11 0h8v7H1z"/>
    <path fill="#f8ca91" d="M-43 17h86v1h-86zm29 2h28v2h-28zm-2 3h32v2h-32z"/>
    ${[-1,1].map(dir=>`<g transform="scale(${dir} 1)">
      <path fill="#924c52" d="M13 2h17v12H13zm19-7h2v22h-2z"/>
      <path fill="#ffecae" d="M14 3h15v10H14z"/>
      <path stroke="#be7a57" d="M19 3v10m5 0V3M14 8h15"/>
      <use href="#lamp" x="39" y="-5"/>
      <use href="#planter" x="32" y="14"/>
    </g>`).join('')}
    <path fill="#365970" d="M-46-11h6v-3h5v-4h5v-4h60v4h5v4h5v3h6v4h-4v2h-84v-2h-4z"/>
    <path fill="#268b92" d="M-43-10h5v-3h5v-4h5v-3h56v3h5v4h5v3h5v2h-86z"/>
    <path fill="#78ded0" d="M-31-21h62v2h-62zM-43-10h5v-3h5v-3h3v5h-6v2h-7zm86 0h-5v-3h-5v-3h-3v5h6v2h7z"/>
    ${repeat(13,i=>`<rect x="${(i-6)*5}" y="-18" width="2" height="8" fill="#51c1b6"/>`)}
    ${repeat(18,i=>`<rect x="${-44+i*5}" y="-8" width="4" height="2" fill="#70c8bb"/>`)}
    <path fill="#e35b7e" d="M-30-4h60v6h-60z"/>
    ${repeat(8,i=>`<path fill="${i%2?'#f6748e':'#ff99a7'}" d="M${-30+i*7.5} -3h6.5v6h-6.5z"/>`)}
    <rect x="-25" y="-16" width="50" height="17" rx="1" fill="#8d554f"/>
    <rect x="-24" y="-15" width="48" height="15" rx="1" fill="#fff5d5" stroke="#edac62" stroke-width="1"/>
    <text y="-3.7" font-size="10.1" letter-spacing=".8" font-weight="800" fill="#1e6370" shape-rendering="auto">听雨茶室</text>
    <path fill="#396f83" d="M-7-31H7v2h4v5H6v2H4v2h-8v-2h-2v-2h-1z"/>
    <path fill="#fffcee" d="M-6-30H6v5H5v2H3v1h-6v-1h-2v-2h-1zm13 2h3v3H7z"/>
    <path fill="#f36e88" d="M-3-28h2v1h2v-1h2v2H2v1H1v1h-2v-1h-1v-1h-1z"/>
    <path class="vapor" stroke="#fff" fill="none" stroke-width="1.5" d="M-2-32v-2h-1v-3m5 5v-3h1v-3"/>
  </g>`;
}
