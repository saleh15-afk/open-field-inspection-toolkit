import {importVisits,exportVisits,optimizeRoute,routeDistance,point,visitMessage} from './src/toolkit.js';
const $=id=>document.getElementById(id);
const ar=Object.fromEntries([...document.querySelectorAll('[data-t]')].map(e=>[e.dataset.t,e.textContent]));
const en={brand:'Field inspection tools',eyebrow:'Open-source engineering tools',title:'Plan your field visits',subtitle:'Import projects, optimize visit order, and prepare client messages.',sample:'Load sample data',visits:'Visit count',before:'Distance before optimization',after:'Distance after optimization',import:'Visit data',format:'CSV or pasted Excel table. Columns: id, stage, lat, lon, status, notes.',file:'Choose CSV / TSV file',paste:'Or paste your table here',load:'Import visits',route:'Route setup',start:'Start (latitude, longitude)',end:'End (blank = return to start)',notice:'Distances are straight-line estimates, not actual driving distances. Do not use them to estimate arrival times.',optimize:'Optimize order',list:'Visit list',export:'Export CSV',id:'Project',stage:'Stage',status:'Status',notes:'Notes',actions:'Actions',empty:'Import your visits or load sample data to get started.',message:'Visit message',copy:'Copy message',whatsapp:'Open WhatsApp',footer:'Open Field Inspection Toolkit · MIT · Data stays in your browser. Opening Maps or WhatsApp sends content to that service.'};
let lang='ar',visits=[],selected=null;
const tr=(a,b)=>lang==='ar'?a:b;
const notify=(s,error=false)=>{$('feedback').textContent=s;$('feedback').classList.toggle('error',error);};
const resetMetrics=()=>{$('before').textContent=$('after').textContent='—';};
function render(){
 $('count').textContent=visits.length;$('empty').hidden=visits.length>0;$('optimize').disabled=$('export').disabled=!visits.length;
 $('rows').replaceChildren();
 visits.forEach((v,i)=>{
  const row=document.createElement('tr');
  const add=value=>{const cell=document.createElement('td');if(value instanceof Node)cell.append(value);else cell.textContent=value;row.append(cell);};
  add(i+1);add(v.id);add(v.stage);
  for(const field of ['status','notes']){const input=document.createElement('input');input.value=v[field];input.setAttribute('aria-label',tr(field==='status'?'حالة المشروع':'ملاحظات المشروع',field)+' '+v.id);input.addEventListener('input',()=>v[field]=input.value);add(input);}
  const actions=document.createElement('div');actions.className='actions';
  const message=document.createElement('button');message.textContent=tr('رسالة','Message');message.onclick=()=>{selected=v;showMessage();$('messagePanel').scrollIntoView({behavior:'smooth'});};
  const map=document.createElement('a');map.textContent=tr('الموقع','Map');map.className='secondary';map.href='https://maps.google.com/?q='+v.lat+','+v.lon;map.target='_blank';map.rel='noopener noreferrer';
  actions.append(message,map);add(actions);$('rows').append(row);
 });
}
function showMessage(){if(!selected)return;$('messagePanel').hidden=false;$('message').value=visitMessage(selected,lang);syncWhatsApp();}
function syncWhatsApp(){$('whatsapp').href='https://wa.me/?text='+encodeURIComponent($('message').value);}
function load(){try{visits=importVisits($('data').value);selected=null;$('messagePanel').hidden=true;resetMetrics();render();notify(tr('تم استيراد الزيارات.','Visits imported.'));}catch(e){notify(e.message,true);}}
$('language').onclick=()=>{lang=lang==='ar'?'en':'ar';document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';$('language').textContent=tr('English','العربية');document.querySelectorAll('[data-t]').forEach(e=>e.textContent=(lang==='ar'?ar:en)[e.dataset.t]);render();if(selected)showMessage();notify('');};
$('sample').onclick=()=>{$('data').value='id,stage,lat,lon,status,notes\nDEMO-01,Foundations,26.398,50.103,Pending,Synthetic sample\nDEMO-02,Columns,26.420,50.075,Pending,Synthetic sample\nDEMO-03,Roof,26.433,50.128,Pending,Synthetic sample\nDEMO-04,Waterproofing,26.387,50.113,Pending,Synthetic sample';$('start').value='26.410,50.100';$('end').value='';load();};
$('upload').onchange=async()=>{const file=$('upload').files[0];if(!file)return;if(file.size>2*1024*1024){notify(tr('الملف أكبر من 2 MB.','File exceeds 2 MB.'),true);return;}try{$('data').value=await file.text();load();}catch(e){notify(e.message,true);}};
$('import').onclick=load;
for(const k of ['start','end'])$(k).addEventListener('input',resetMetrics);
$('optimize').onclick=()=>{try{const start=point($('start').value),end=$('end').value.trim()?point($('end').value):start;const old=routeDistance(start,visits,end),r=optimizeRoute(start,visits,end);if(r.km<=old)visits=r.stops;const fmt=v=>v.toFixed(2)+' km';$('before').textContent=fmt(old);$('after').textContent=fmt(Math.min(old,r.km));render();notify(tr('تم تحسين الترتيب تقديريًا.','Estimated route order updated.'));}catch(e){notify(tr('تحقق من الإحداثيات: ','Check coordinates: ')+e.message,true);}};
$('export').onclick=()=>{const blob=new Blob(['\uFEFF',exportVisits(visits)],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='field-visits.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('message').oninput=syncWhatsApp;
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('message').value);notify(tr('تم النسخ.','Message copied.'));}catch{$('message').select();notify(tr('حدد النص وانسخه يدويًا.','Select and copy the message manually.'));}};
render();
