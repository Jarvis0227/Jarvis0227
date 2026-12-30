// The profile ticket shares the exact same train, day cycle and seasons as town.svg.
import {esc} from '../docs/map.mjs';

const icons=[
  // Enamel star
  `<path fill="#a65a34" d="M9 1h3v2h1v2h1v2h6v3h-1v1h-1v1h-2v3h1v4h-4v-1h-2v-1h-1v1H8v1H4v-4h1v-3H3v-1H2v-1H1V7h6V5h1V3h1z"/>
   <path fill="#ffb13c" d="M10 2h1v2h1v2h1v2h6v1h-1v1h-1v1h-2v4h1v3h-2v-1h-2v-1H9v1H7v1H5v-3h1v-4H4v-1H3V9H2V8h6V6h1V4h1z"/>
   <path fill="#ffdf69" d="M10 2h1v2h1v2h1v2h5v1h-2v1h-2v4h1v2h-1v-1h-2v-1H9v1H7v1H6v-5H4v-1H3V9H2V8h6V6h1V4h1z"/>
   <path fill="#fffbe7" d="M3 8h5v1H3zm6-2h1v2H9zm1-2h1v2h-1z"/>
   <path fill="#945334" d="M8 10h1v3H8zm4 0h1v3h-1z"/>
   <path fill="#ff9670" d="M6 13h2v1H6zm7 0h2v1h-2z"/>
   <path class="wink" d="M17 1v4m-2-2h4M2 15v3m-1.5-1.5h3" stroke="#efa440" fill="none"/>`,
  // Tea with a heart on the cup
  `<path class="steam" d="M7 5V3H6V1 M11 5V3h-1V1" stroke="#70b4b4" fill="none"/>
   <path fill="#316976" d="M2 6h14v2h3v1h1v4h-1v1h-4v1h-1v1h-2v1H6v-1H4v-1H3v-2H2zM1 17h17v1h-2v1H3v-1H1z"/>
   <path fill="#91e3d5" d="M3 7h12v2h4v4h-4v-1h2v-2h-2v3h-1v1h-1v1h-2v1H7v-1H5v-1H4v-2H3z"/>
   <path fill="#eefefa" d="M3 7h12v2H3zm1 3h1v3H4zm12 0h2v2h-2zM3 17h12v1H3z"/>
   <path fill="#bc784b" d="M4 7h10v1H4z"/><path fill="#5bb9b7" d="M13 9h2v4h-1v1h-1v1h-2v-1h1v-1h1z"/>
   <path fill="#eb6d85" d="M7 10h2v1h1v-1h2v2h-1v1h-1v1H9v-1H8v-1H7z"/>`,
  // Notebook
  `<path fill="#994c68" d="M5 2h13v17H4v-1H3V4h1V3h1z"/>
   <path fill="#ff9eb3" d="M5 3h12v11H5v1H4V4h1z"/><path fill="#eb7795" d="M6 3h1v11H6zm1 10h10v1H7z"/>
   <path fill="#ffe3df" d="M5 3h1v11H5zm2 0h10v1H7z"/>
   <path fill="#fff9eb" d="M5 15h12v3H5v-1H4v-1h1zM9 6h6v4H9z"/>
   <path fill="#f3beaf" d="M5 17h12v1H5zm5-10h4v1h-4z"/>
   <path fill="#a4476d" d="M12 15h3v5h-1v-1h-1v1h-1z"/><path fill="#f47492" d="M13 15h1v4h-1z"/>
   <path fill="#ffce52" d="M2 7h3v1H2zm0 4h3v1H2z"/>`,
  // Tiny terminal
  `<path fill="#514580" d="M3 3h15v1h1v12h-1v1h-5v1h2v1H6v-1h2v-1H3v-1H2V4h1z"/>
   <path fill="#b8adfb" d="M3 4h15v12H3z"/><path fill="#e4daff" d="M3 4h15v1H3zm0 1h1v9H3z"/>
   <path fill="#50629b" d="M4 5h13v9H4z"/><path fill="#6579ad" d="M4 5h8v1h-2v1H9v1H7v1H6v1H4z"/>
   <path fill="#fbf9ff" d="M6 7h1v1h1v1h1v1H8v1H7v1H6v-1h1v-1h1V9H7V8H6z"/>
   <path class="cursor" fill="#a4fff5" d="M10 11h4v1h-4z"/><path fill="#ffe9b9" d="M15 15h2v1h-2z"/>`
];

function stamp(day){
  // Decorative stripes, no encoded data.
  const stripes=[2,1,3,1,1,2,2,4,1,2,1,1,4,1,3,2,1,2,3,1,1,2,1,3,1,2,1,4,1,1,2,2,1,3,1,2];
  let x=0;
  const bars=stripes.map(v=>{
    const bar=`M${x} 0h${v}v16h-${v}z`;
    x+=v+1;
    return bar;
  }).join('');
  return `<g transform="rotate(-11)" fill="#c75970" stroke="#c75970">
    <circle r="49" fill="none" stroke-width="2.2"/><circle r="44.8" fill="none" stroke-dasharray="1 2.2" stroke-width="1.8"/>
    <g stroke="none" text-anchor="middle" font-weight="700">
      <text y="-24" font-size="14" letter-spacing="2">听雨站</text>
      <text y="32" font-size="9.4" letter-spacing="1.15">RAIN STN.</text>
      <text y="20" font-family="monospace" font-size="11.5">${esc(day.replaceAll('-','.'))}</text>
      <path d="M-14-13q0-7 7-7H7q7 0 7 7V1a4 4 0 0 1-4 4H-10a4 4 0 0 1-4-4z"/>
      <path d="M-11-13h10v9h-10zm13 0h9v9H2zM-4-18h8v2h-8z" fill="#fff8ed"/>
      <circle cx="-8" r="2" fill="#fff8ed"/><circle cx="8" r="2" fill="#fff8ed"/>
      <path d="M-10 4l-4 5h4l4-5zm20 0 4 5h-4L6 4z"/>
      <path id="spark" d="M-28-12l2.3 5.8L-20-4l-5.7 2.1L-28 4l-2.3-5.9L-36-4l5.7-2.2z"/>
      <use href="#spark" transform="scale(-1 1)"/>
    </g>
    <path fill="none" stroke-width="1.2" d="M-35 9h70M-34 23h68"/>
  </g>
  <g fill="#604e5c" transform="translate(0 61)"><path transform="translate(${-x/2} 0)" d="${bars}"/>
    <text text-anchor="middle" y="30" font-family="monospace" font-weight="bold" font-size="11" letter-spacing="2.2">JARVIS0227</text>
  </g>`;
}

export function ticket(data,town,small=false) {
  const w=small?390:848, h=small?184:190, tear=small?310:700;
  const sum=data.activity.reduce((a,b)=>a+b.contributionCount,0);
  const metrics=[
    [data.stars,'Aemeath Stars'],[data.sites.length,'互联站点'],
    [data.articles.total,'博客文章'],[sum,'近 30 天贡献']
  ];
  const cells=metrics.map(([value,label],i)=>{
    const dx=small?12+i%2*149:[29,211,374,534][i];
    const dy=small?16+Math.floor(i/2)*57:20;
    const size=small?2:2.3;
    return `<g transform="translate(${dx} ${dy})">
      <g shape-rendering="crispEdges" transform="translate(0 2) scale(${size})">${icons[i]}</g>
      <g transform="translate(${small?49:58} 0)">
        <text class="value" font-size="${Math.min(small?24:27,Math.floor(125/String(value).length))}" y="23">${value}</text>
        <text class="caption" y="43">${label}</text>
      </g>
    </g>`;
  }).join('');
  const border=`M14 1H${tear-8}a8 8 0 0 0 16 0H${w-14}q13 0 13 13V${h-14}q0 13-13 13H${tear+8}a8 8 0 0 0-16 0H14q-13 0-13-13V14Q1 1 14 1Z`;
  const top=h-tear*126/848;
  const scene=town.replace(/^<svg[^>]*>/,`<svg y="${top}" width="${tear}" height="${h-top}" viewBox="0 0 848 126">`)
    .replace('height="126" rx="9"','height="126"')
    .replace(/<title[^>]*>.*?<\/title>/,'');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title">
    <title id="title">听雨站 · ${esc(data.day)} · Aemeath ${data.stars} Stars · 互联 ${data.sites.length} 站 · 博客 ${data.articles.total} 篇 · 近 30 天 GitHub 贡献 ${sum} 次（含私仓）</title>
    <defs>
      <clipPath id="paper"><path d="${border}"/></clipPath>
      <linearGradient id="haze" x2="0" y2="1">
        <stop stop-color="#fffdf9"/><stop offset=".55" stop-color="#f6fbff"/>
        <stop offset="${small ? .90 : .86}" stop-color="#e2f5ff"/><stop offset="1" stop-color="#e2f5ff" stop-opacity="0"/>
      </linearGradient>
      <pattern id="lines" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <path stroke="#f8d1c1" stroke-width="1.5" opacity=".36" d="M0 0V7"/>
      </pattern>
    </defs>
    <style>
      text{font-family:system-ui,'Microsoft YaHei',sans-serif}
      .value{font-weight:750;fill:#233e60;font-variant-numeric:tabular-nums}
      .caption{font-weight:500;font-size:${small?13:13.5}px;fill:#45627a}
      .wink{animation:sparkle 2.6s ease-in-out infinite}
      .cursor{animation:blink 1.3s steps(1) infinite}
      .steam{animation:rise 3s ease-in-out infinite}
      @keyframes sparkle{50%{opacity:.2}}
      @keyframes blink{70%{opacity:.18}}
      @keyframes rise{0%{transform:translateY(1px);opacity:.2}45%{opacity:1}100%{transform:translateY(-1px);opacity:.2}}
      @media(prefers-reduced-motion:reduce){.wink,.cursor,.steam{animation:none}}
    </style>
    <g clip-path="url(#paper)">
      <rect width="100%" height="100%" fill="#fff9ef"/>
      ${scene}
      <rect width="${tear}" height="${top+16}" fill="url(#haze)"/>
      ${cells}
      <rect x="${tear}" width="${w-tear}" height="100%" fill="url(#lines)"/>
      <path d="M${tear} 12V${h-12}" stroke="#c7a3a3" stroke-width="1.6" stroke-dasharray="4 4"/>
      <g transform="translate(${(w+tear)/2} ${small?68:74}) scale(${small ? .68 : 1.06})">${stamp(data.day)}</g>
    </g>
    <path d="${border}" fill="none" stroke="#496180" stroke-opacity=".21" stroke-width="1.5"/>
  </svg>`;
}
