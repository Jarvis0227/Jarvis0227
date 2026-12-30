// Shared by the GitHub preview and the interactive station map.
export const esc = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));

export function stations(sites, small = false) {
  const count = sites.length - 1;
  const columns = Math.min(4, Math.max(1, Math.ceil(count / 2)));
  const rows = Math.max(1, Math.ceil(count / (columns * 2)));
  const w = small ? 390 : 848, h = (small ? 250 : 192) + 148 * (rows - 1);
  const points = sites.map((site, i) => {
    if (!i) return {...site, x:w/2, y:h/2-5, radius:small ? 26 : 29};
    const side = i % 2 ? -1 : 1;
    const k = Math.floor((i-1)/2);
    const row = Math.floor(k/columns);
    const rowCount = Math.min(columns, Math.ceil((count - (side > 0 ? 1 : 0)) / 2) - row * columns);
    let x = w * ((k % columns)+.5)/rowCount;
    if (!small && rowCount % 2 && Math.abs(x-w/2)<1) x += side*92;
    if (!small && rowCount === 4) x += x < w/2 ? 18 : -18;
    const y = h/2-7 + side * ((small ? 78 : 54) + row*74);
    return {...site,x:Math.round(x), y, radius:small ? 18 : 20};
  });
  return {w,h,points};
}

export function route(from, to) {
  const bend = (to.y - from.y) * 0.84;
  const dx = to.x - from.x;
  return `M${from.x} ${from.y}C${from.x+dx*.35} ${from.y} ${from.x+dx*.58} ${from.y+bend} ${to.x} ${to.y}`;
}

export function network(sites, small, icon, interactive=false) {
  const {w,h,points} = stations(sites,small);
  const ink = ['#4c88d9','#d37395','#3eaaa6','#9877cd'];
  const wire = points.slice(1).map((pt,index) => {
    const color=ink[(index+Math.floor(index/2))%4], d=route(points[0],pt);
    const period = 5 + index%4*.58;
    const t = ((index+1)*.83)%period;
    return `<g data-wire="${index+1}" fill="none" stroke="${color}">
      <path d="${d}" stroke-width="6" opacity=".085"/>
      <path d="${d}" opacity=".43" stroke-width="1.3"/>
      <path class="flow" d="${d}" stroke-dasharray="3 18" stroke-linecap="round" stroke-width="2" opacity=".85"/>
      <g class="letter" stroke-width="1.2">
        <rect x="-7" y="-5" width="14" height="10" rx="2.5" fill="#fff"/>
        <path d="M-6 -3.5 0 1 6 -3.5"/>
        <animateMotion path="${d}" dur="${period}s" begin="-${t}s" repeatCount="indefinite"/>
      </g></g>`;
  }).join('');
  const nodes = points.map(({x,y,radius:r,name,id},i)=>{
    const url=icon(id),color=i?ink[(i-1+Math.floor((i-1)/2))%4]:'#d55b87';
    const label=i?name:'听雨茶室';
    const len=small?(/^[ -~]+$/.test(label)?12:7):13,short=Array.from(label).slice(0,len).join('')+(Array.from(label).length>len?'…':'');
    const attrs=interactive?`tabindex="0" role="button" aria-label="选择${esc(name)}" aria-pressed="${i===0}"`:'';
    return `<g class="station" data-index="${i}" transform="translate(${x} ${y})" ${attrs}>
      <title>${esc(name)}</title>
      <clipPath id="disc-${i}"><circle r="${r}"/></clipPath>
      ${i?'':`<circle class="pulse" r="${r+8}" fill="#f8acc9" opacity=".28"/><circle class="pulse" r="${r+8}" stroke="#f8acc9" fill="none" style="animation-delay:-1.5s"/>`}
      <circle r="${r+4}" stroke="${color}" stroke-width="${i?1.25:2}" fill="#fff"/>
      <circle r="${r}" fill="#edf5ff"/><text y="6" fill="#366591" font-size="18">${esc(Array.from(name)[0]||'·')}</text>
      ${url?`<image x="-${r}" y="-${r}" width="${r*2}" height="${r*2}" clip-path="url(#disc-${i})" href="${esc(url)}"/>`:''}
      <circle cx="${r*.81}" cy="${r*.7}" r="4.5" fill="${color}" stroke="white" stroke-width="1.7"/>
      <text font-size="${small?11.5:13}" y="${r+21}" fill="#264060" font-weight="${i?550:700}" stroke="#f5fbff" stroke-width="4" paint-order="stroke">${esc(short)}</text>
    </g>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="${interactive?'group':'img'}" aria-label="听雨茶室 · ${sites.length} 站互联，模拟信件传递">
    <defs>
      <linearGradient id="sky" x2="1" y2=".6"><stop stop-color="#fff2f6"/><stop offset=".51" stop-color="#f2f9ff"/><stop offset="1" stop-color="#e4f9fa"/></linearGradient>
      <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".9" fill="#879bbd" opacity=".27"/></pattern>
    </defs>
    <style>
      .station{font-family:system-ui,'Microsoft YaHei',sans-serif;text-anchor:middle}
      .pulse{animation:ripple 3s ease-out infinite}
      @keyframes ripple{0%{transform:scale(.93);opacity:.6}100%{transform:scale(1.5);opacity:0}}
      .flow{animation:drift 1.8s linear infinite}
      @keyframes drift{to{stroke-dashoffset:-42}}
      @media(prefers-reduced-motion:reduce){.flow,.pulse{animation:none}.letter{display:none}}
    </style>
    <rect width="100%" height="100%" rx="14" fill="url(#sky)"/>
    <rect width="100%" height="100%" rx="14" fill="url(#dots)"/>
    ${wire}${nodes}
  </svg>`;
}
