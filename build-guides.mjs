import {readFileSync,writeFileSync} from 'node:fs';
const base='https://cupid0320.github.io/where-to-stay/',repo='https://github.com/Cupid0320/where-to-stay';
const notes={
tyo:['tokyo','新宿还是浅草？','Shinjuku or Asakusa?','浅草 Richmond 五晚少花 40,000 日元。从成田到酒店快 24 分钟，去新宿赶富士山巴士却多花 21 分钟。','Richmond Asakusa saves ¥40,000 over Gracery Shinjuku for five nights. It cuts 24 minutes from the Narita transfer but adds 21 minutes to the Fuji bus stop.'],
bcn:['barcelona','住海滩附近还是方便去机场？','Beach night or airport transfers?','ZT Golden 到 Bogatell 海滩只要 23 分钟，比 Indigo 快 21 分钟。但两趟机场交通合计多花 58 分钟。试试把机场改为一次。','ZT Golden is 23 minutes from Bogatell beach, 21 minutes quicker than Indigo. Two airport transfers cost it 58 extra minutes. Try just one airport trip.'],
bud:['budapest','坐火车去维也纳，住哪里？','Catching the train to Vienna?','Mercure Korona 到 Keleti 火车站要 9 分钟，比 Hampton 快 10 分钟。两晚只多花 6 欧元，按示例路线共省 24 分钟。','Mercure Korona is 9 minutes from Keleti, 10 minutes closer than Hampton. For €6 more over two nights, it saves 24 minutes across these trips.'],
vie:['vienna','中央车站还是环城大道？','Central station or the Ring?','从中央车站到 ibis 只要 2 分钟，去机场也比 Chotek 快 27 分钟。但每次去环城文化区，Chotek 都能省 5 分钟。','The ibis is two minutes from the main station and saves 27 minutes on the airport trip. Chotek saves five minutes on each trip to the Ring museums and opera.']};
const trips=['tokyo-2027','europe-2026'].map(id=>JSON.parse(readFileSync('skills/where-to-stay/examples/'+id+'.json')));
const cities=trips.flatMap(t=>t.cities),urls=[];
for(const trip of trips)for(const c of trip.cities)for(const lang of ['zh','en']){
const zh=lang==='zh', t=(a,b)=>zh?a:b, local=x=>x[lang]||x.en||x;
const path=(city,l)=>'stay-'+notes[city.id][0]+'-'+l+'.html';
const [,q,e,detail,description]=notes[c.id], file=path(c,lang),title=t(c.name.zh+'住哪里？'+q,'Where to stay in '+c.name.en+' · '+e);
const nav=cities.map(x=>'<a '+(x===c?'aria-current="page" ':'')+'href="'+path(x,lang)+'">'+local(x.name)+'</a>').join(' ');
const legs=Object.entries(c.legs),rows=c.hotels.map(h=>({name:h.name,price:h.price*c.nights,times:legs.map(([k])=>h.transit[k].min)}));
const total=r=>r.times.reduce((s,m,i)=>s+m*legs[i][1],0);
const route=legs.map(([k])=>local(c.destinations.find(d=>d.id===k).name));
if(!rows.every(r=>Number.isFinite(total(r))))throw Error(file);
urls.push(base+file);
const html=`<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${t(detail,description)}">
<link rel="canonical" href="${base+file}">${['en','zh'].map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+base+path(c,l)+'">').join('')}
<style>
*{box-sizing:border-box}body{font:16px/1.6 system-ui,sans-serif;background:#faf8f1;color:#143f38;max-width:980px;margin:auto;padding:24px clamp(16px,4vw,44px) 64px}a,button{color:#126457;text-underline-offset:4px}header,nav,.line,footer{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center}header{font:bold 15px monospace;letter-spacing:1px}nav{justify-content:start;gap:18px;margin:24px 0 36px;border-block:1px solid #c4d0c8;padding:12px 0;font-size:14px}[aria-current]{color:#aa421d;font-weight:700}h1{font-size:clamp(30px,5vw,52px);line-height:1.2;margin:12px 0;letter-spacing:-.035em}p{max-width:69ch}small{color:#47635a}section{background:white;border:1px solid #d5dfd8;border-radius:18px;padding:16px 20px;margin:24px 0}.hotel{padding:12px 0}.track{height:7px;margin-top:10px;background:#edf2ed;border-radius:9px}.track i{display:block;border-radius:9px;background:#659a8d;height:100%}.best i{background:#c45323}.best strong{color:#a83c12}strong{font-variant-numeric:tabular-nums}h2{font-size:20px}button{background:transparent;border:1px solid #90aa9d;border-radius:8px;font:inherit;padding:6px 12px;cursor:pointer}.stops{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));column-gap:30px}label{padding:10px 0;border-top:1px solid #d4ddd4}input{font:inherit;width:68px;border:1px solid #90aa9d;border-radius:6px;padding:6px;background:white;color:inherit}footer{margin:28px 0}.cta{background:#124c41;color:white;padding:11px 16px;border-radius:8px;text-decoration:none}summary{cursor:pointer}details{margin:18px 0}li{margin-bottom:8px}
</style>
<header>WHERE TO STAY <a href="${path(c,t('en','zh'))}">${t('English','中文')}</a></header><nav>${nav}</nav>
<main><small>${t('示例行程 · '+c.nights+' 晚 · '+rows.length+' 家酒店',c.nights+' nights · '+rows.length+' hotels · Sample trip')}</small>
<h1>${title}</h1><p>${t(detail,description)}</p>
<section><b>${t('房费合计 · 累计交通时间（越短越好）','Room total · Travel time across selected trips (shorter is better)')}</b>
<div aria-live="polite">${rows.map(r=>`<div class="hotel"><div class="line"><span>${r.name}</span><strong>${trip.currency}${r.price.toLocaleString('en-US')} · <output>${total(r)}</output> ${t('分钟','min')}</strong></div><div class="track"><i style="width:${100*total(r)/Math.max(...rows.map(total))}%"></i></div></div>`).join('')}</div></section>
<div class="line"><h2>${t('每段路走几次？','How many trips to each stop?')}</h2><button type="reset" form="plan">${t('恢复示例','Reset trip')}</button></div>
<p>${t('按酒店和目的地之间的单程计数，往返填 2，不去填 0。这里只计算交通时间，不含景点之间的接驳。','Count one-way trips between the hotel and each stop. Enter 2 for a round trip or 0 to skip. Trips between sights are excluded.')}</p>
<form class="stops" id="plan">${legs.map(([,v],i)=>`<label class="line">${route[i]}<input type="number" min="0" max="99" step="1" value="${v}"></label>`).join('')}</form>
<details><summary>${t('查看单程时间明细（分钟）','See one-way times in minutes')}</summary>${rows.map(r=>'<p><b>'+r.name+'</b><br>'+route.map((d,i)=>d+' '+r.times[i]).join(' · ')+'</p>').join('')}</details>
<p><small>${local(trip.checked)} · ${local(trip.sourceNote)} ${t('费用和时间仅供比较，预订前请按实际日期和班次复查。','Illustrative prices and times. Check current fares and schedules before booking.')}</small></p></main>
<footer><a class="cta" href="${c.id==='tyo'?'tokyo.html':'index.html'}?city=${c.id}&amp;lang=${lang}">${t('查看原始行程地图与评价','Original trip map and reviews')} ↗</a><a href="${repo}#install">${t('用自己的行程比较酒店','Compare your own hotels')}</a><a href="${repo}">☆ GitHub</a></footer>
<script>
const times=${JSON.stringify(rows.map(r=>r.times))},form=document.querySelector('form');
function recalc(){
const n=Array.from(form.querySelectorAll('input'),x=>Math.min(99,Math.max(0,Math.floor(Number(x.value)||0))));
const sums=times.map(row=>row.reduce((s,v,i)=>s+n[i]*v,0));
document.querySelectorAll('.hotel').forEach((el,i)=>{
el.querySelector('output').value=sums[i];
el.querySelector('i').style.width=100*sums[i]/Math.max(1,...sums)+'%';
el.classList.toggle('best',sums[i]===Math.min(...sums)&&sums[i]>0);
})}
form.oninput=recalc;form.onreset=()=>setTimeout(recalc,0);recalc();
</script></html>`;
writeFileSync('docs/'+file,html);
}
writeFileSync('docs/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[base,base+'tokyo.html',...urls].map(url=>'<url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>\n');
