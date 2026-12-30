 
 
 
function nearby(date, country=globalThis.soliCountry || '', feastOnly=false) {
  const holidays={
    2025:[304,420,420,129,1020,301,29],
    2026:[217,405,412,217,1108,218,30],
    2027:[209,328,502,206,1029,208,29],
    2028:[229,416,416,126,1017,128,29],
    2029:[213,401,408,213,1105,116,29],
    2030:[305,421,428,203,1026,105,30,1226,29],
    2031:[225,413,413,123,1114,1216,29],
    2032:[210,328,502,211,1102,1204,30],
    2033:[301,417,424,131,1022,1123,30],
    2034:[221,409,409,219,1110,1112,30],
    2035:[206,325,429,208,1030,1101,30]
  };
  const y=date.getFullYear(), m=date.getMonth(), d=date.getDate();
   
  const day=Date.UTC(y,m,d), ids=new Set();
  function include(id,mmdd,before=0,after=0,year=y) {
    if (!mmdd) return;
    const delta=(day-Date.UTC(year,Math.floor(mmdd/100)-1,mmdd%100))/86400000;
    if (feastOnly ? delta===0 : delta>=-before && delta<=after) ids.add(id);
  }
  const [carnival,easter,pascha,lunar,diwali]=holidays[y] || [];
  const orthodox=['RS','GE','RU','BY','MK','ME','MD','KZ','EG'].includes(country);
  const eastern=orthodox || ['GR','CY','RO','BG','UA'].includes(country);
  for (const year of [y-1,y,y+1]) {
    if (!orthodox) include('christmas',1225,24,12,year);
     
    include('christmas',107,orthodox?14:1,1,year);
    include('newyear',101,7,6,year);
    const row=holidays[year] || [];
    for (let i=5;i<row.length;i+=2) include('ramadan',row[i],0,row[i+1]-1,year);
  }
  if (!eastern) include('easter',easter,14,1);
  include('easter',pascha,eastern?14:6,1);
  include('lunar',lunar,7,14);
  include('diwali',diwali,7,2);
  include('nowruz',321,7,12);
  include('valentines',214,13);
  include('carnival',carnival,14);
  if (!country || country==='BR') include('junina',624,23,6);
  if (!country || country==='MX') include('muertos',1102,8);
  if (!country || country==='US' || country==='CA') {
    const [month,weekday,n]=country==='CA'?[10,1,2]:[11,4,4];
    const first=new Date(y,month-1,1).getDay();
    include('thanksgiving',month*100+1+(weekday+7-first)%7+7*(n-1),14,1);
  }
  include('halloween',1031,20);
  if (!feastOnly) {
    const south='AR AU BO BR CL EC ID NZ PE PY UY ZA NA ZW BW MZ AO MG MU RE FJ WS TO PF NC PG TL'.split(' ').includes(country);
    ids.add(['winter','spring','summer','fall'][Math.floor((m+1+(south?6:0))%12/3)]);
  }
  return [...ids];
}
if (typeof module!=='undefined') module.exports=nearby;
if (typeof document!=='undefined') {
  const ids=nearby(new Date());
  for (const list of document.querySelectorAll('[data-seasons]')) {
    const rank=e=>{
      const i=ids.indexOf(e.dataset.season);
      const local=e.id==='posada' && globalThis.soliCountry==='MX';
      return (i<0?ids.length:i) - (local ? 0.5 : 0);
    };
    const items=[...list.children].sort((a,b)=>rank(a)-rank(b));
    list.append(...items);
    if (list.hasAttribute('data-brief'))
      for (const item of items) item.hidden=!ids.includes(item.dataset.season) && !['babyshower','roadtrip'].includes(item.dataset.season);
  }
}
