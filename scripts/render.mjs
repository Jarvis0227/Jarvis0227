import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dailySites,network} from '../docs/map.mjs';
import {ticket} from './ticket.mjs';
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

const track=fs.readFileSync(root+'assets/railway.svg','utf8');
const panorama=town(track,data);
write('preview.svg',browser());
for(const small of [false,true]){
  const suffix=small?'-small.svg':'.svg';
  write('network'+suffix, network(dailySites(data.sites,data.day),small,avatar));
  write('dashboard'+suffix, ticket(data,small?town(track,data,25):panorama,small));
}
write('town.svg',panorama);
