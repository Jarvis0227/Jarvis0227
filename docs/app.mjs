import {dailySites, network, stations, route} from './map.mjs';

const $ = id => document.getElementById(id);
const media = matchMedia('(max-width:650px)');
const reduce = matchMedia('(prefers-reduced-motion:reduce)');
const shots = [...document.querySelectorAll('[data-shot]')];
function change(button) {
  shots.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  $('film').alt = 'Aemeath · '+button.textContent;
  $('film').src = reduce.matches && button.dataset.shot==='glow.webp' ? 'spark5.webp' : button.dataset.shot;
}
shots.forEach(b=>b.onclick=()=>change(b));
change(shots[reduce.matches?1:0]);

function nav(){
  document.querySelectorAll('nav a').forEach(link=>link.setAttribute('aria-current',String((location.hash||'#map')===link.hash)));
}
window.addEventListener('hashchange',nav);
nav();

function renderBreakdown({activity,languages}) {
  const total=activity.reduce((acc,day)=>acc+day.contributionCount,0);
  const max=Math.max(1,...activity.map(day=>day.contributionCount));
  $('summary').textContent='GitHub 近 30 天贡献 · '+total+' 次';
  const selected=activity.findLastIndex(day=>day.contributionCount>0);
  const calendar=$('calendar');
  function show(index) {
    const day=activity[index];
    $('reading').textContent=day.date+'　'+day.contributionCount+' 次贡献';
    Array.from(calendar.children).forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(i===index));
      button.tabIndex=i===index?0:-1;
    });
  }
  for(const [i,day] of activity.entries()){
    const cell=document.createElement('button');
    cell.type='button';
    cell.title=day.date+' · '+day.contributionCount+' 次贡献';
    cell.setAttribute('aria-label',cell.title);
    cell.dataset.level=Math.ceil(day.contributionCount*4/max);
    cell.onclick=()=>show(i);
    cell.onkeydown=event=>{
      const columns=media.matches?10:30;
      const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns}[event.key];
      if(!delta)return;
      event.preventDefault();
      const next=Math.max(0,Math.min(activity.length-1,i+delta));
      show(next);
      calendar.children[next].focus();
    };
    calendar.append(cell);
  }
  show(selected<0?activity.length-1:selected);
  const colors=['#9682da','#f4869b','#5a9bea','#57bfae','#e8b867','#9aa6bc'];
  const rows=Object.entries(languages).sort((a,b)=>b[1]-a[1]);
  const bytes=rows.reduce((sum,[,n])=>sum+n,0);
  if(rows.length>colors.length){
    const rest=rows.splice(colors.length-1);
    rows.push(['其他',rest.reduce((sum,[,n])=>sum+n,0)]);
  }
  for(const [i,[name,n]] of rows.entries()){
    const share=100*n/bytes;
    const item=document.createElement('li');
    const segment=document.createElement('span');
    item.textContent=name+' '+(share<.1?'<0.1':share.toFixed(1))+'%';
    item.style.setProperty('--dot',colors[i]);
    segment.style.backgroundColor=colors[i];
    segment.style.width=share+'%';
    $('legend').append(item);
    $('bar').append(segment);
  }
  $('breakdown').hidden=false;
}

async function load(){
  const response=await fetch('./data.json',{cache:'no-cache'});
  if (!response.ok) throw Error('不能读取公开快照');
  const data=await response.json(), sites=dailySites(data.sites,data.day);
  $('count').textContent=sites.length+' 站互联';
  $('date').textContent='更新于 '+data.day;
  renderBreakdown(data);
  const from=$('from'),to=$('to'),map=$('network'),send=$('send'),swap=$('swap');
  const submit=send.querySelector('button');
  for(const [index,site] of sites.entries()){
    for(const input of [from,to])input.add(new Option(site.name,index));
  }
  from.selectedIndex=Math.max(0,sites.findIndex(site=>site.id==='Jarvis0227'));
  const guestCount=sites.length-1;
  const distance=guestCount?1+Math.floor(Date.parse(data.day)/86400000)%guestCount:0;
  to.selectedIndex=(from.selectedIndex+distance)%sites.length;
  let points=[],busy=false;
  function refresh(){
    const src=from.selectedIndex,dst=to.selectedIndex;
    for(const option of to.options)option.disabled=option.index===src;
    map.querySelectorAll('.station').forEach((el,i)=>{
      el.setAttribute('aria-pressed', String(i===dst));
      el.classList.remove('arrived');
    });
    const target=sites[dst];
    $('visit').href=target.link;
    $('visit').textContent='打开「'+target.name+'」聊天室 ↗';
    submit.disabled=sites.length<2;
    $('delivery').hidden=true;
    $('status').textContent='仅在本页模拟，内容不会发到真实聊天室。';
  }
  function draw(){
    const small=media.matches;
    points=stations(sites,small).points;
    map.innerHTML=network(sites,small,id=>data.icons[id]?'icons/'+id+'.'+data.icons[id]:'',true);
    map.querySelectorAll('image').forEach(img=>img.addEventListener('error',()=>img.remove()));
    map.querySelectorAll('.station').forEach((node,i)=>{
      function select(){
        if(busy)return;
        if(from.selectedIndex===i)from.selectedIndex=to.selectedIndex;
        to.selectedIndex=i;
        refresh();
      }
      node.onclick=select;
      node.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();select()}};
    });
    refresh();
  }
  from.onchange=()=>{
    if(to.selectedIndex===from.selectedIndex)to.selectedIndex=(from.selectedIndex+1)%sites.length;
    refresh();
  };
  to.onchange=refresh;
  swap.onclick=()=>{
    const index=from.selectedIndex;
    from.selectedIndex=to.selectedIndex;to.selectedIndex=index;refresh();
  };
  media.addEventListener('change',()=>{if(!busy)draw()});
  draw();
  send.onsubmit=async e=>{
    e.preventDefault();
    const message=$('message').value.trim(),src=from.selectedIndex,dst=to.selectedIndex;
    if(busy||src===dst)return;
    if(!message){$('status').textContent='写点内容再发送吧。';$('message').focus();return}
    busy=true;
    const mobile=media.matches;
    const controls=[from,to,swap,submit,$('message')];
    controls.forEach(el=>el.disabled=true);
    $('delivery').hidden=true;
    map.querySelectorAll('.arrived').forEach(el=>el.classList.remove('arrived'));
    const svg=map.querySelector('svg');
    const path=document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',route(points[src],points[dst]));
    path.setAttribute('stroke','#cf4d79');
    path.setAttribute('fill','none');
    path.setAttribute('stroke-dasharray','4 4');
    path.setAttribute('stroke-width','2.5');
    path.setAttribute('pointer-events','none');
    const packet=document.createElementNS(svg.namespaceURI,'use');
    packet.setAttribute('href','#winged-mail');
    packet.setAttribute('pointer-events','none');
    try {
      $('status').textContent='模拟中 · '+sites[src].name+' → '+sites[dst].name;
      if(!reduce.matches){
        svg.querySelector('.station').before(path);
        svg.append(packet);
        const length=path.getTotalLength();
        const duration=Math.min(2100,950+length*1.6);
        await new Promise(done=>{
          const begin=performance.now();
          function tick(now){
            const fraction=Math.max(0,Math.min(1,(now-begin)/duration));
            const p=path.getPointAtLength(length*fraction);
            packet.setAttribute('transform','translate('+p.x+' '+p.y+') scale(1.25)');
            if(fraction<1)requestAnimationFrame(tick);else done();
          }
          tick(begin);
        });
      }
    }finally{
      packet.remove();
      path.remove();
      busy=false;controls.forEach(el=>el.disabled=false);
      if(mobile!==media.matches)draw();
    }
    map.querySelector('[data-index="'+dst+'"]').classList.add('arrived');
    $('status').textContent='模拟送达 · 没有向外部发送任何内容。';
    $('delivery').hidden=false;
    $('delivery').querySelector('.route').textContent=sites[src].name+' → '+sites[dst].name;
    $('delivery').querySelector('.bubble').textContent=message;
  };
  if(['#theme','#activity'].includes(location.hash))$(location.hash.slice(1)).scrollIntoView();
}
load().catch(()=>{$('status').textContent='站点列表加载失败，请刷新后重试。'});
