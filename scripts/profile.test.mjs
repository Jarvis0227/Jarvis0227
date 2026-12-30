import {readFileSync, statSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {dailySites,network,stations,route} from '../docs/map.mjs';
import {ticket} from './ticket.mjs';
import {town} from './town.mjs';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const snapshot=JSON.parse(read('docs/data.json'));
const track=read('assets/railway.svg');

test('maps grow without collisions at desktop and phone widths',()=>{
  for(const small of [true,false]){
    for(let n=1;n<=64;n++){
      const sites=Array.from({length:n},(_,i)=>({name:'site '+i,id:String(i)}));
      const {points,w,h}=stations(sites,small);
      assert.equal(points.length,n);
      assert.equal(new Set(points.map(p=>p.radius)).size,1);
      points.forEach(({x,y,radius},i)=>{
        assert.ok(x>radius && x+radius<w && y>radius && y+radius+21<h);
        for (const b of points.slice(i+1)){
          assert.ok(Math.hypot(b.x-x,b.y-y)>radius+b.radius+6);
        }
      });
    }
  }
  const map=network([{name:'A&<B>',id:'rain'}],true,()=>null);
  assert.ok(map.includes('A&amp;&lt;B&gt;'));
  assert.ok(!map.includes('undefined'));
});

test('no member owns a seat or acts as a mandatory relay',()=>{
  const sites=Array.from({length:9},(_,i)=>({id:String(i),name:'site '+i}));
  const dates=sites.map((_,i)=>'2026-12-0'+(i+1));
  const cycles=dates.map(day=>dailySites(sites,day));
  for(let i=0;i<sites.length;i++){
    assert.equal(new Set(cycles.map(row=>row[i].id)).size,sites.length);
  }
  assert.deepEqual(dailySites([...sites].reverse(),dates[0]),cycles[0]);
  for(const small of [false,true]){
    const {points}=stations(sites,small);
    const svg=network(sites,small,()=>null);
    assert.equal((svg.match(/class="rim"/g)||[]).length,sites.length);
    assert.ok(!svg.includes('data-wire'));
    for(const a of points)for(const b of points){
      const d=route(a,b);
      assert.ok(d.startsWith('M'+a.x+' '+a.y+'Q')&&d.endsWith(' '+b.x+' '+b.y));
    }
  }
});

test('station data drives the town in every season',()=>{
  for(const [month,season] of [['01','冬'],['03','春'],['06','夏'],['09','秋']]){
    const sample={...snapshot,day:'2026-'+month+'-09',commits:7};
    const svg=town(track,sample);
    assert.ok(svg.includes('听雨站 · '+season));
    assert.equal(svg.match(/class="lights"/g)?.length,7);
    assert.equal(svg.match(/cy="116"/g)?.length,sample.sites.length);
  }
  const svg=town(track,{...snapshot,day:snapshot.articles.latest[0].date});
  assert.ok(svg.includes('class="mail"'));
});

test('published snapshots have valid destinations, real counts and working assets',()=>{
  assert.equal(snapshot.activity.length,30);
  assert.ok(snapshot.activity.every(d=>Number.isInteger(d.contributionCount)&&d.contributionCount>=0));
  assert.ok(snapshot.sites.every(s=>/^https:\/\//.test(s.link)));
  for(const name of ['network','network-small','dashboard','dashboard-small','town','preview']){
    const svg=read('docs/'+name+'.svg');
    const markup=svg.replace(/data:image\/\w+;base64,[^"]+/g,'embedded');
    assert.ok(!/undefined|NaN|<script/.test(markup),name+' has invalid markup');
    assert.ok(Buffer.byteLength(svg)<1000000);
    if(name.startsWith('network'))assert.equal((svg.match(/class="station"/g)||[]).length,snapshot.sites.length);
  }
  for(const match of read('README.md').matchAll(/(?:src|srcset)="\.\/(.*?)"/g)){
    assert.ok(statSync(new URL('../'+match[1],import.meta.url)).size<1000000);
  }
  assert.ok(snapshot.articles.latest.every(article=>read('README.md').includes(article.url)));
});

test('the profile ticket contains a single train and four exact figures even on quiet days',()=>{
  assert.ok(!read('README.md').includes('town.svg'));
  for(const small of [false,true]){
    for(const contributions of [0,7]){
      const data={...snapshot,activity:snapshot.activity.map(day=>({...day,contributionCount:contributions}))};
      const result=ticket(data,town(track,data),small);
      assert.ok(result.includes('GitHub 贡献 '+contributions*30+' 次'));
      assert.deepEqual(Array.from(result.matchAll(/class="value"[^>]*>(\d+)</g),m=>Number(m[1])),
        [data.stars,data.sites.length,data.articles.total,contributions*30]);
      assert.equal((result.match(/class="train"/g)||[]).length,1);
      assert.ok(result.includes('prefers-reduced-motion:reduce'));
      assert.ok(!result.includes('<polyline'));
      assert.ok(result.includes('viewBox="0 0 '+(small?'390 184':'848 190')+'"'));
    }
  }
});
