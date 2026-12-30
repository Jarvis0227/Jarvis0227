// The same positions and artwork drive the profile SVG and the interactive demo.
import {sky, teahouse} from './tea-sky.mjs';
export const esc = text => String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));

// Rotate through every seat once per cycle. The feed order never assigns a permanent place.
export function dailySites(sites, day) {
  if (sites.length<2) return sites.slice();
  const ordered=[...sites].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  const offset=Math.floor(Date.parse(day)/86400000)%ordered.length;
  return [...ordered.slice(offset),...ordered.slice(0,offset)];
}

export function stations(sites,small=false) {
  const w=small?390:848, n=sites.length;
  const top=Math.min(small?3:4,Math.max(0,Math.ceil((n-2)/2)));
  let bottom=Math.min(top,Math.max(0,n-2-top));
  if(small && top===3 && bottom===3 && (n-top-bottom)%2)bottom--;
  const right=Math.ceil((n-top-bottom)/2), left=n-top-bottom-right;
  const h=(small?366:282)+Math.max(0,right-(small?2:1))*96;
  const points=[];
  const add=(x,y)=>points.push({...sites[points.length],x:Math.round(x),y:Math.round(y),radius:small?22:23});
  function row(count,lower) {
    const span=Math.min(w-(small?136:304),Math.max(0,count-1)*(small?156:209));
    for(let i=0;i<count;i++) {
      const t=count===1?0:2*i/(count-1)-1;
      const depth=count===2?5:t*t*(small?10:15);
      add(w/2+(lower?-1:1)*span*t/2,lower?h-56-depth:37+depth);
    }
  }
  function side(count,east) {
    const margin=small?58:75;
    for(let i=0;i<count;i++) {
      add(east?w-margin:margin,h/2-9+(east?1:-1)*(i-(count-1)/2)*94);
    }
  }
  row(top,false);side(right,true);row(bottom,true);side(left,false);
  return {w,h,points};
}

// Send directly between the selected stations. No member is a relay.
export function route(a,b) {
  const dx=b.x-a.x, dy=b.y-a.y, length=Math.max(1,Math.hypot(dx,dy));
  const lift=Math.min(64,length*.25)/length;
  return `M${a.x} ${a.y}Q${(a.x+b.x)/2+dy*lift} ${(a.y+b.y)/2-dx*lift} ${b.x} ${b.y}`;
}

function orbit(points) {
  const n=points.length;
  if(n<2)return '';
  if(n===2)return route(points[0],points[1])+' '+route(points[1],points[0]);
  const at=i=>points[(i+n)%n];
  return 'M'+at(0).x+' '+at(0).y+points.map((p,i)=>{
    const prev=at(i-1),next=at(i+1),after=at(i+2);
    const axis=k=>[Math.round(p[k]+(next[k]-prev[k])/6),Math.round(next[k]-(after[k]-p[k])/6)];
    const [x1,x2]=axis('x'),[y1,y2]=axis('y');
    return `C${x1} ${y1} ${x2} ${y2} ${next.x} ${next.y}`;
  }).join('')+'Z';
}

function mailRoute(points,interactive){
  const path=orbit(points);
  if(!path)return '';
  const length=Math.min(4,Math.ceil(points.length/3));
  const seconds=Math.max(18,points.length*2.7);
  const letters=interactive?'':Array.from({length},(_,i)=>`<g class="flying">
    <use href="#winged-mail"/>
    <animateMotion path="${path}" dur="${seconds}s" begin="-${((i+.21)*seconds/length).toFixed(2)}s" repeatCount="indefinite"/>
  </g>`).join('');
  return `<g fill="none" stroke-linecap="round">
    <path d="${path}" stroke="#fff" stroke-width="6" opacity=".62"/>
    <path d="${path}" stroke="#4389b4" stroke-width="1.8" stroke-dasharray="3 7" class="breeze"/>
    </g>${letters}`;
}

function caption(name,small){
  const max=small?96:131;
  let s='',len=0;
  for(const c of name){
    const dx=/[\x20-\x7E]/.test(c)?(/[il .:]/.test(c)?4.5:9):14;
    if(len+dx>max) return {s:s+'…',width:max+18};
    s+=c;len+=dx;
  }
  return {s,width:Math.max(50,Math.ceil(len+16))};
}

export function network(sites,small,icon,interactive=false) {
  const {w,h,points}=stations(sites,small);
  const nodes=points.map(({x,y,radius:r,name,id},i)=>{
    const url=icon(id);
    const {s,width}=caption(name,small);
    const attrs=interactive?`tabindex="0" role="button" aria-label="选择${esc(name)}" aria-pressed="false"`:'';
    return `<g class="station" data-index="${i}" transform="translate(${x} ${y})" ${attrs}>
      <title>${esc(name)}</title>
      <clipPath id="disc-${i}"><circle r="${r}"/></clipPath>
      <circle cy="3" r="${r+5}" fill="#517dad" opacity=".24"/>
      <circle class="rim" r="${r+4}" stroke="#80b9d8" stroke-width="1.2" fill="white"/>
      <circle r="${r}" fill="#eeefff"/>
      <text y="6" fill="#366591" font-size="18">${esc(Array.from(name)[0]||'·')}</text>
      ${url?`<image x="-${r}" y="-${r}" width="${r*2}" height="${r*2}" clip-path="url(#disc-${i})" href="${esc(url)}"/>`:''}
      <g transform="translate(0 ${r+12})">
        <rect x="-${width/2}" y="-9" width="${width}" height="21" rx="10.5" fill="#4d77a9" opacity=".18"/>
        <rect class="plate" x="-${width/2}" y="-11" width="${width}" height="21" rx="10.5" fill="#fffeff" stroke="#a7cfe9"/>
        <text y="4" font-size="${small?12.5:13}" fill="#254465" font-weight="650">${esc(s)}</text>
      </g>
    </g>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="${interactive?'group':'img'}" aria-label="听雨茶室 · ${sites.length} 站互联，站点位置每日轮换">
    <style>
      .station,.shop{font-family:system-ui,'Microsoft YaHei',sans-serif;text-anchor:middle}
      .breeze{animation:post 3s linear infinite}
      .glints{animation:shimmer 3s ease-in-out infinite alternate}
      .vapor{animation:vapor 3s ease-out infinite}
      .petals{animation:petals 9s linear infinite}
      @keyframes post{to{stroke-dashoffset:-40}}
      @keyframes shimmer{to{opacity:.18}}
      @keyframes vapor{0%{transform:translateY(3px);opacity:0}35%{opacity:1}100%{transform:translateY(-5px);opacity:0}}
      @keyframes petals{0%{transform:translate(-28px,-48px);opacity:0}20%,75%{opacity:1}100%{transform:translate(35px,48px);opacity:0}}
      @media(prefers-reduced-motion:reduce){.breeze,.glints,.vapor,.petals{animation:none}.flying{display:none}}
    </style>
    <defs><clipPath id="view"><rect width="${w}" height="${h}" rx="15"/></clipPath></defs>
    <g clip-path="url(#view)">
      ${sky(w,h,small)}
      ${mailRoute(points,interactive)}
      ${teahouse(w,h,small)}
      ${nodes}
    </g>
  </svg>`;
}
