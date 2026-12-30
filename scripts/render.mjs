import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {network, esc} from '../docs/map.mjs';
import {town} from './town.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const dir=root+'docs/';
const data=JSON.parse(fs.readFileSync(dir+'data.json'));
function write(name,content){
  if (Buffer.byteLength(content)>999999) throw Error('File too large: '+name);
  fs.writeFileSync(dir+name,content.trim().replace(/\r\n/g,'\n').replace(/[ \t]+$/gm,'')+'\n');
}
function avatar(id) {
  if(!/^[a-zA-Z0-9-]{1,39}$/.test(id)) return '';
  for(const ext of ['jpg','png']){
    const name=dir+'icons/'+id+'.'+ext;
    if(fs.existsSync(name)) return 'data:image/'+(ext==='jpg'?'jpeg':'png')+';base64,'+fs.readFileSync(name,'base64');
  }
  return '';
}
function browser(){
  const recording=fs.readFileSync(dir+'demo.gif','base64');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="644" height="407" viewBox="0 0 644 407">
    <title>Aemeath · 手帐、Pure、深色模式与推荐友链实录</title>
    <rect x="1" y="1" width="642" height="405" rx="21" fill="#eaf3ff" stroke="#c6dcf5" stroke-width="2"/>
    <rect x="149" y="11" width="346" height="30" rx="11" fill="#fff"/>
    <circle cx="29" cy="26" r="8" fill="#ff94a5"/><circle cx="55" cy="26" r="8" fill="#ffca73"/><circle cx="81" cy="26" r="8" fill="#6bcbb5"/>
    <text x="322" y="32" text-anchor="middle" font-family="monospace" font-size="19" fill="#426086">rainzt.cn</text>
    <path d="M593 27h12m-6-6v12m15-4h10v-8" stroke="#7190b2" fill="none" stroke-width="3"/>
    <clipPath id="screen"><rect x="7" y="50" width="630" height="350" rx="13"/></clipPath>
    <image href="data:image/gif;base64,${recording}" x="7" y="50" width="630" height="350" clip-path="url(#screen)"/>
  </svg>`;
}

function dashboard(small){
  const w=small?390:848, h=small?200:126;
  const {stars,sites,articles,activity,languages}=data;
  const last=activity.at(-1).date.slice(5).replace('-','.');
  const vals=activity.map(d=>d.contributionCount), sum=vals.reduce((a,b)=>a+b,0), max=Math.max(1,...vals);
  const path=vals.map((v,i)=>[i*216/29,47-v*39/max]);
  const points=path.map(([x,y])=>x.toFixed(2)+','+y.toFixed(2)).join(' ');
  const dots=path.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${vals[i]?3:1.45}" fill="${vals[i]?'#408bdb':'#89aeda'}"><title>${activity[i].date} · ${vals[i]}</title></circle>`).join('');
  const codes=Object.entries(languages), total=codes.reduce((s,p)=>s+p[1],0);
  const bars=codes.slice(0,3).map(([l,n],i)=>`<g transform="translate(0 ${22*i+18})">
    <text y="11" class="sub">${esc(l)}</text><rect x="77" y="4" width="109" height="7" rx="3.5" fill="#e2ebf6"/>
    <rect class="bar" x="77" y="4" rx="3.5" height="7" width="${(109*n/total).toFixed(2)}" fill="${['#9484da','#e78b9d','#5fa2dc'][i]}"/>
    <text class="sub" x="224" y="11" text-anchor="end">${(n*100/total).toFixed(1)}%</text></g>`).join('');
  function count(x,y,n,caption,color) {
    const values=[1,.25,.64,.89,1].map(f=>Math.round(f*n));
    return `<g transform="translate(${x} ${y})">
    <svg width="75" height="34" overflow="hidden" viewBox="0 0 75 34">
    <g class="digits" font-size="26" font-weight="740" fill="${color}">${values.map((v,i)=>`<text x="0" y="${i*34+27}">${v}</text>`).join('')}</g></svg>
    <text y="53" class="sub">${caption}</text></g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <title>截至 ${last} · GitHub 近 30 天公开贡献 ${sum} · Aemeath 语言按代码字节统计</title>
    <style>
      text{font-family:system-ui,'Microsoft YaHei',sans-serif; font-variant-numeric:tabular-nums}
      .sub{fill:#455975;font-size:12px}.head{fill:#293f62;font-size:13px;font-weight:650}
      .digits{transform:translateY(-136px);animation:count 1.1s ease-out .28s}
      .curve{stroke-dasharray:1;animation:trace 1.75s ease-out .28s}
      .bar{transform-origin:77px 0;animation:grow 1.25s ease-out .28s}
      @keyframes count{from{transform:translateY(0)}}
      @keyframes trace{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
      @keyframes grow{from{transform:scaleX(0)}}
      @media(prefers-reduced-motion:reduce){.digits,.bar,.curve{animation:none}}
    </style>
    <rect width="100%" height="100%" rx="13" fill="#f2f7fd"/>
    ${small?'':'<path d="M267 22v82M552 22v82" stroke="#d5e0ef"/>'}
    <g transform="translate(20 26)"><text class="head">Rain / ${last}</text>
      ${count(0,12,stars,'Stars','#9d5b85')}${count(85,12,sites.length,'互联站点','#24857e')}${count(170,12,articles.total,'RSS 文章','#396ead')}
    </g>
    <g transform="translate(${small?'22 127':'299 26'})">
      <text class="head">近 30 天 · GitHub 贡献</text><text class="head" text-anchor="end" x="216">${sum}</text>
      <g transform="translate(0 12)">
        <path d="M0 9H216M0 28H216M0 47H216" stroke="#cad8e7" stroke-dasharray="3 3"/>
        <polyline class="curve" pathLength="1" points="${points}" stroke="#659edb" fill="none" stroke-width="2.2" stroke-linejoin="round"/>${dots}
      </g>
    </g>
    <g transform="translate(${small?'261 26':'590 26'})">
      <text class="head">Aemeath${small?'':' · 语言占比'}</text>
      ${small?codes.slice(0,3).map(([l,n],i)=>`<text y="${24+i*22}" class="sub">${esc(l)}</text><text y="${24+i*22}" class="sub" text-anchor="end" x="114">${Math.round(n*100/total)}%</text>`).join(''):bars}
    </g>
    ${small?'<path d="M20 103h350" stroke="#d5e0ef"/>':''}
    ${small?'<g transform="translate(261 121)">'+codes.slice(0,3).map(([l,n],i)=>`<rect x="0" y="${i*23}" width="110" height="7" rx="3" fill="#dfe9f5"/><rect y="${i*23}" width="${110*n/total}" height="7" rx="3" fill="${["#9484da","#e78b9d","#5fa2dc"][i]}"/>`).join('')+'</g>':''}
  </svg>`;
}
write('preview.svg',browser());
for(const small of [false,true]){
  const suffix=small?'-small.svg':'.svg';
  write('network'+suffix, network(data.sites,small,avatar));
  write('dashboard'+suffix, dashboard(small));
}
write('town.svg',town(fs.readFileSync(root+'assets/railway.svg','utf8'), data));
