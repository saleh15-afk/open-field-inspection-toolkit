export function point(value) {
  const parts = Array.isArray(value) ? value : String(value).split(',');
  if (parts.length !== 2 || parts.some(x => String(x).trim() === '')) throw new Error('Invalid coordinates');
  const [lat, lon] = parts.map(Number);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat)>90 || Math.abs(lon)>180) throw new Error('Invalid coordinates');
  return [lat,lon];
}
export function distance(a,b) {
  const [lat1,lon1]=point(a),[lat2,lon2]=point(b), r=Math.PI/180;
  const h=Math.sin((lat2-lat1)*r/2)**2+Math.cos(lat1*r)*Math.cos(lat2*r)*Math.sin((lon2-lon1)*r/2)**2;
  return 6371*2*Math.asin(Math.sqrt(Math.min(1,Math.max(0,h))));
}
export function routeDistance(start,stops,end) {
  const chain=[point(start),...stops.map(s=>point([s.lat,s.lon])),point(end)];
  return chain.slice(1).reduce((sum,p,i)=>sum+distance(chain[i],p),0);
}
export function optimizeRoute(start,stops,end=start) {
  start=point(start);end=point(end);
  let todo=stops.map(s=>({...s,lat:point([s.lat,s.lon])[0],lon:point([s.lat,s.lon])[1]}));
  let out=[], prev=start;
  while(todo.length){
    let best=0;for(let i=1;i<todo.length;i++)if(distance(prev,[todo[i].lat,todo[i].lon])<distance(prev,[todo[best].lat,todo[best].lon]))best=i;
    let [s]=todo.splice(best,1);out.push(s);prev=[s.lat,s.lon];
  }
  // Bounded 2-opt, including the fixed start and end edges.
  for(let pass=0;pass<20;pass++){
    let changed=false;
    for(let i=0;i<out.length-1;i++)for(let j=i+1;j<out.length;j++){
      const coord=s=>[s.lat,s.lon], a=i===0?start:coord(out[i-1]), b=coord(out[i]), c=coord(out[j]), d=j===out.length-1?end:coord(out[j+1]);
      if(distance(a,c)+distance(b,d)+1e-8<distance(a,b)+distance(c,d)){
        out.splice(i,j-i+1,...out.slice(i,j+1).reverse());changed=true;
      }
    }
    if(!changed)break;
  }
  return {stops:out,km:routeDistance(start,out,end)};
}
export function parseDelimited(input) {
  const s=String(input).replace(/^\uFEFF/,'');
  if(!s.trim())return [];
  const sep=s.split(/\r?\n/,1)[0].includes('\t')?'\t':',';
  let rows=[],row=[],cell='',quoted=false;
  for(let i=0;i<s.length;i++){
    const c=s[i];
    if(quoted){if(c==='"'&&s[i+1]==='"'){cell+='"';i++;}else if(c==='"')quoted=false;else cell+=c;}
    else if(c==='"'&&cell==='')quoted=true;
    else if(c===sep){row.push(cell);cell='';}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&s[i+1]==='\n')i++;row.push(cell);if(row.some(v=>v.trim()))rows.push(row);row=[];cell='';}
    else cell+=c;
  }
  if(quoted)throw new Error('Unclosed quoted field');
  row.push(cell);if(row.some(v=>v.trim()))rows.push(row);
  return rows;
}
export function importVisits(input) {
  const rows=parseDelimited(input), headers=rows.shift()?.map(x=>x.trim().toLowerCase())||[];
  const fields=['id','stage','lat','lon','status','notes'];
  if(!['id','stage','lat','lon'].every(k=>headers.includes(k)))throw new Error('Required columns: id, stage, lat, lon');
  if(rows.length>200)throw new Error('Maximum 200 visits');
  const seen=new Set();
  return rows.map((row,i)=>{
    const v=Object.fromEntries(fields.map(k=>[k,row[headers.indexOf(k)]?.trim()||'']));
    if(!v.id||!v.stage||seen.has(v.id))throw new Error('Missing or duplicate ID/stage on row '+(i+2));
    seen.add(v.id);try{[v.lat,v.lon]=point([v.lat,v.lon]);}catch{throw new Error('Invalid coordinates on row '+(i+2));}
    return v;
  });
}
export function exportVisits(visits) {
  const fields=['id','stage','lat','lon','status','notes'];
  const quote=v=>{let s=String(v??'');if(/^[\s]*[=+@-]/.test(s)&&!/^\s*-?\d+(\.\d+)?\s*$/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
  return [fields.join(','),...visits.map(v=>fields.map(k=>quote(v[k])).join(','))].join('\r\n');
}
export function visitMessage(v,lang='ar') {
  return lang==='ar'?
    'السلام عليكم،\nنرجو التأكد من جاهزية أعمال '+v.stage+' قبل الزيارة الميدانية.\nمرجع المشروع: '+v.id+'\nالموقع: https://maps.google.com/?q='+v.lat+','+v.lon+'\nيرجى تأكيد الجاهزية وإرفاق المستندات المطلوبة حسب المشروع.':
    'Hello,\nPlease confirm readiness for the '+v.stage+' field inspection.\nProject reference: '+v.id+'\nLocation: https://maps.google.com/?q='+v.lat+','+v.lon+'\nPlease provide the required project documents.';
}
