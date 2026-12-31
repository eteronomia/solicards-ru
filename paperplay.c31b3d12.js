 
(() => {
  function method(target,name,value) {
    if (!target[name]) Object.defineProperty(target,name,{value,writable:true,configurable:true});
  }
  function at(index) {
    const n=Math.trunc(index)||0, i=n<0 ? this.length+n : n;
    if (i>=0 && i<this.length) return this[i];
  }
  for (const prototype of [Array.prototype,String.prototype,Object.getPrototypeOf(Uint8Array.prototype)]) {
    method(prototype,'at',at);
    if (prototype===String.prototype) continue;
    method(prototype,'findLastIndex',function(test,that) {
      for (let i=this.length-1;i>=0;i--) if (test.call(that,this[i],i,this)) return i;
      return -1;
    });
    method(prototype,'findLast',function(test,that) {
      const i=this.findLastIndex(test,that);
      if (i>=0) return this[i];
    });
  }
  method(String.prototype,'replaceAll',function(find,put) {
    return this.replace(find instanceof RegExp ? find : new RegExp(String(find).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g'),put);
  });
  if (globalThis.Element) {
    for (const prototype of [Element.prototype,Document.prototype,DocumentFragment.prototype]) method(prototype,'replaceChildren',function(...nodes) {
      while (this.lastChild) this.removeChild(this.lastChild);
      this.append(...nodes);
    });
    method(Element.prototype,'getAnimations',()=>[]);
  }
  if (typeof Intl!=='undefined' && !Intl.Segmenter) Intl.Segmenter=class { segment(text) { return [...text].map(segment=>({segment})); } };
  method(Object,'hasOwn',(o,k)=>Object.prototype.hasOwnProperty.call(o,k));
   
  method(globalThis,'structuredClone',value=>{
    const copies=new Map();
    function copy(x) {
      if (!x || typeof x!=='object') return x;
      if (copies.has(x)) return copies.get(x);
      if (ArrayBuffer.isView(x) || x instanceof ArrayBuffer) return x.slice();
      const out=Array.isArray(x)?new Array(x.length):{};
      copies.set(x,out);
      for (const k of Object.keys(x)) out[k]=copy(x[k]);
      return out;
    }
    return copy(value);
  });
})();
 
 
const PaperFold = (() => {
  const eps=1e-8, sides=[-1,1], round=n=>+n.toFixed(5);
  const area=p=>Math.abs(p.reduce((a,[x,y],i)=>{
    const [X,Y]=p[(i+1)%p.length];
    return a+x*Y-X*y;
  },0))/2;
  const point=([x,y])=>round(x)+','+round(y);
  const shape=p=>p.map(point).join(' ');
  function clip(poly,d){
    const out=[];
    poly.forEach((v,i)=>{
      const w=poly[(i+1)%poly.length], a=d(v), b=d(w);
      if(a>=-eps)out.push(v);
      if((a>eps && b < -eps)||(a < -eps && b>eps))
        out.push(v.map((x,j)=>x+(w[j]-x)*a/(a-b)));
    });
    return out;
  }

  function build(id,letter=false){
    const ratio=letter?11/8.5:297/210, frog=id==='frog', tell=id==='tell';
    const height=frog?4:tell?2:2*ratio;
    let layers=[{p:[[-1,0],[1,0],[1,height],[-1,height]].map(([x,y])=>[x,y,x,y]),face:1}];
    const steps=[],print=[],areas=[],angles=Math.SQRT2;
    let step;
    function start(a,b,guides=[]){
      step={before:layers,arrow:[a,b],guides,lines:[],moves:[]};
      steps.push(step);
    }
    const change=(piece,fn,flip=false)=>({...piece,face:flip?-piece.face:piece.face,
      p:piece.p.map(([x,y,u,v])=>[...fn(x,y),u,v])});
    function finish(next,moving,behind=false){
      const turned=moving.map(o=>o.end).reverse();
      layers=behind?[...turned,...next]:[...next,...turned];
      step.moves.push({next,moving,behind,after:layers});
      areas.push(layers.reduce((n,f)=>n+area(f.p),0));
      step.after=layers;
    }
     
    function fold(a,b,c,{mask=()=>true,behind=false,mark={},guide=true,crease=false,record=true}={}){
      const d=([x,y])=>a*x+b*y-c;
      const reflect=(x,y)=>{
        const k=2*d([x,y])/(a*a+b*b);
        return [x-a*k,y-b*k];
      };
      const next=[],moving=[];
      for(const f of layers){
        if(!mask(f)){next.push(f);continue}
        const still=clip(f.p,v=>-d(v)), loose=clip(f.p,d);
        if(area(still)>eps)next.push({...f,p:still});
        if(area(loose)<eps)continue;
        const edge=loose.filter(v=>Math.abs(d(v))<eps);
        if(edge.length>=2){
          const line=[edge[0],edge.at(-1)];
          if(guide)step.lines.push(line);
          if(record)print.push({n:steps.length,line:line.map(p=>p.slice(2))});
        }
        const from={...f,p:loose};
        moving.push({from,end:{...change(from,reflect,true),...mark}});
      }
      const original=layers;
      finish(next,moving,behind);
      if(crease){
        if(guide)step.reopens=true;
        finish(next,moving.map(({from,end})=>({from:end,end:from})).reverse(),behind);
        layers=step.after=original;
      }
    }
    function turn(){
      const all=layers.map(from=>({from,end:change(from,(x,y)=>[-x,y],true)}));
      finish([],all);
    }
    const mid=[[[0,0],[0,height]]];
    const corners=()=>{ for(const s of sides)fold(s,-1,0) };
    const centre=()=>{
      start([.93,height*.57],[-.93,height*.57]);
      fold(1,0,0,{crease:true});
    };
    if(id==='boat'){
      const h=ratio, b=h-1;
      start([-.58,.08],[-.58,2*h-.08]);
      fold(0,-1,-h,{mark:{front:true}});
      start([.93,h+.06],[.06,h+.93],[[[0,h],[0,2*h]]]);
      fold(1,0,0,{crease:true,guide:false});
      for(const s of sides)fold(s,-1,-h,{mark:{front:true}});
      start([.28,2*h],[.28,h+1-b]);
      for(const front of [true,false])fold(0,1,h+1,{mask:f=>!!f.front===front,behind:!front});
      start([1,h+1-b],[1-b,h+1]);
      for(const s of sides)for(const front of [true,false])
        fold(s,-1,-h,{mask:f=>!!f.front===front,behind:front,mark:{front:!front}});
       
       
      function pocket(y,r,first){
        start([-.93*r,y+.97*r],[0,y+.97*r],[[[0,y],[0,y+r]]]);
         
        step.offset=y;
        const next=[],moving=[];
        for(const f of layers)for(const s of sides){
          const p=clip(f.p,([x])=>s*x);
          if(area(p)<eps)continue;
          const from={...f,p}, flip=(s<0)===!!f.front;
          const end=change(from,(x,Y)=>{
            const a=s*x, b=Y-y;
            return [(f.front?a-b:b-a)/angles,(a+b)/angles];
          },flip);
          if(first)end.front=s>0;
          else end.side=f.front?-1:1;
          moving.push({from,end});
          const edge=p.filter(([x])=>Math.abs(x)<eps);
          if(edge.length===2)print.push({n:steps.length,line:edge.map(v=>v.slice(2))});
        }
        moving.sort((a,b)=>Number(a.end.front)-Number(b.end.front));
        finish(next,moving);
      }
      pocket(h,1,true);
      start([0,angles],[0,0]);
      for(const front of [true,false])fold(0,1,1/angles,{mask:f=>f.front===front,behind:!front,mark:{outer:true}});
      pocket(0,1/angles,false);
      start([.02,.04],[.96,1]);
      for(const s of sides)fold(-s,-1,-1,{mask:f=>f.outer&&f.side===s,guide:false,record:false});
      start([.75,1],[.75,1-b]);
      fold(0,1,1-b/2);
    }else if(frog){
      start([-.95,.05],[.95,1.95]);
      fold(-1,-1,-1,{crease:true});
      const diag=[[[-1,0],[1,2]],[[1,0],[-1,2]]];
      start([.95,.05],[-.95,1.95],diag.slice(1));
      fold(1,-1,-1,{crease:true});
      start([.24,0],[.24,2],diag);
      fold(0,-1,-1,{crease:true,behind:true});
      start([1,1],[0,1],[...diag,[[-1,1],[1,1]]]);
       
      fold(0,-1,-1,{mark:{cap:true},record:false});
      for(const s of sides)fold(s,-1,-1,{guide:false,record:false});
      layers=step.after=layers.slice().sort((a,b)=>Number(!!a.cap)-Number(!!b.cap));
      start([1,2],[.707,1.293]);
      for(const s of sides)fold(s*(angles-1),1,2,{mask:f=>f.cap});
      start([1,3],[0,3]);
      for(const s of sides)fold(s,0,.5,{mask:f=>!f.cap});
      start([0,4],[0,1]);
      fold(0,1,2.5,{mark:{tail:true}});
      start([0,1],[0,2.5]);
      fold(0,-1,-1.75,{mask:f=>f.tail,mark:{foot:true}});
      start([.76,1.3],[-.76,1.3]);
      turn();
      step.view='spring';
    }else if(tell){
      centre();
      start([.38,0],[.38,2],mid);
      fold(0,-1,-1,{crease:true});
      start([.96,.04],[0,1],[...mid,[[-1,1],[1,1]]]);
      for(const s of sides)for(const t of sides)fold(s,t,1+t);
      start([.98,1],[-.98,1]);
      turn();
      start([0,.02],[0,1]);
      for(const s of sides){fold(s,0,.5);fold(0,s,.5+s)}
      start([.5,.75],[-.5,.75]);
      fold(1,0,0,{crease:true});
      start([.28,.5],[.28,1.5]);
      fold(0,-1,-1,{crease:true});
      start([.48,.77],[-.48,.77]);
      turn();
      start([.04,.96],[.36,.64]);
      step.after=layers;
      step.view='pockets';
    }else{
      const dart=id==='dart', loop=id==='loop', w=dart?.21:loop?.17:.12;
      centre();
      start([.96,.04],[.04,.96],mid);
      corners();
      if(dart){
        start([1,1],[0,angles],mid);
        for(const s of sides)fold(s,1-angles,0);
      }else{
        start([0,0],[0,1],mid);
        fold(0,-1,-.5);
      }
      start([-.89,2],[.89,2]);
      fold(-1,0,0,{behind:true,mark:{left:true}});
      start([.96,height-.23],[2*w-.96,height-.23]);
      for(const left of [false,true])fold(1,0,w,{mask:f=>!!f.left===left,behind:left,mark:{wing:true}});
       
      start([w-.75,height-.35],[w+.75,height-.35]);
      const moving=layers.map(from=>{
        const sign=from.left?-1:1;
        const end=change(from,(x,y)=>[(from.wing?sign:1)*(w-x),y],!from.left);
        return {from,end};
      });
       
      finish([],moving);
       
      layers=step.after=[...layers.filter(f=>!f.wing),...layers.filter(f=>f.wing&&!f.left),
        ...layers.filter(f=>f.wing&&f.left).reverse()];
      step.view='open';
      if(loop){
        start([.68,height],[.68,height-.2]);
        step.view='trim';
        for(const s of sides)fold(.17*s,1,height+.015,{mask:f=>f.wing,mark:{trim:{s,height}}});
      }
    }
    for(const s of steps)s.lines=hinges(s.lines);
    return {id,height,ratio,steps,print,areas,layers};
  }
   
   
  function hinges(lines){
    const spans=[];
    for(const [a,b] of lines){
      let lo=a,hi=b;
      const dx=b[0]-a[0],dy=b[1]-a[1],axis=Math.abs(dx)>Math.abs(dy)?0:1;
      if(Math.hypot(dx,dy)<eps)continue;
      if(lo[axis]>hi[axis])[lo,hi]=[hi,lo];
      const same=p=>Math.abs(dx*(p[1]-a[1])-dy*(p[0]-a[0]))<eps;
      for(let i=spans.length-1;i>=0;i--){
        const [p,q]=spans[i];
        if(!same(p)||!same(q)||q[axis]<lo[axis]-eps||p[axis]>hi[axis]+eps)continue;
        if(p[axis]<lo[axis])lo=p;
        if(q[axis]>hi[axis])hi=q;
        spans.splice(i,1);
      }
      spans.push([lo,hi]);
    }
    return spans;
  }
   
   
  function project(f,view,skew=false,progress=1){
    return f.p.map(([x,y])=>{
      let z=0;
      if(view==='spring'){
        if(f.tail){
          const h=f.foot?.75:2.5-y;
          z=-h*.72;
          y+=h*(1-Math.sqrt(1-.72**2));
        }
        return [x*.8+y*.6,-x*.36+y*.48-z*.8];
      }
      if(view==='pockets'){
        const tip=Math.max(0,Math.abs(x)+Math.abs(y-1)-.5);
        return [x-Math.sign(x)*tip*.32,y-Math.sign(y-1)*tip*.32];
      }
      if(view && !f.wing){ z=-Math.abs(x); x=0 }
      if(f.trim){
        const a=.17*f.trim.s, k=(f.trim.height+.015-y-a*x)/(1+a*a);
        const tilt=progress*Math.PI/6;
        z=k*Math.hypot(1,a)*Math.sin(tilt);
        y+=k*(1+Math.cos(tilt));
        x+=k*(1+Math.cos(tilt))*a;
      }
      return skew?[x*.78-y*.62,x*.34+y*.43-z*.84]:[x,y-z*.45];
    });
  }
  function frame(step,t){
    if(!t||!step.moves.length)return step.before;
    if(t>=1)return step.after;
    const count=step.moves.length, i=Math.floor(t*count), {next,moving,behind}=step.moves[i];
    const k=(1-Math.cos(Math.PI*(t*count-i)))/2;
    const flap=moving.map(({from,end})=>({...k<.5?from:end,p:from.p.map(([x,y],j)=>{
      const [u,v]=end.p[j];
      return [x+k*(u-x),y+k*(v+(step.offset||0)-y)];
    })}));
    if(k>.5)flap.reverse();
    return behind?[...flap,...next]:[...next,...flap];
  }
  function svg(model,index=-1,t=0){
    const hero=index===-1, step=hero?model.steps.at(-1):model.steps[index];
     
    if(!hero&&step.view==='spring'&&t===1)return svg(model);
    const skew=hero && !!step.view, view=step.view==='trim'||hero||t===1?step.view:null;
    const at=f=>project(f,view,skew,hero?1:t).map(([x,y])=>[x,y+(t===1?step.offset||0:0)]);
    const bounds=f=>project(f,step.view==='trim'?'trim':null);
    const points=hero?model.layers.flatMap(at):step.before.flatMap(bounds).concat(
      step.after.flatMap(bounds).map(([x,y])=>[x,y+(step.offset||0)]),step.arrow);
    const range=i=>points.map(p=>p[i]);
    const x=Math.min(...range(0)), y=Math.min(...range(1)), w=Math.max(...range(0))-x, h=Math.max(...range(1))-y;
    const unit=Math.max(w,h)/160, pad=unit*(hero?5:13);
    const box=[x-pad,y-pad,w+2*pad,h+2*pad].map(round).join(' ');
    const layers=hero||view==='trim'&&t?model.layers:frame(step,t);
    let ink=layers.map(f=>'<polygon points="'+shape(at(f))+'" fill="'+(f.face<0?'#dededb':'#fffefa')+'"/>').join('');
    if(step.view==='pockets'&&(hero||t)){
      const corner=.5-.16*(hero?1:(1-Math.cos(Math.PI*t))/2);
      ink=sides.flatMap(s=>sides.flatMap(r=>{
        const a=[s*.5,1],b=[0,1+r*.5],c=[s*corner,1+r*corner];
        return [[a,b,[0,1]],[a,b,c]].map((v,i)=>'<polygon fill="'+(i?'#fffefa':'#dededb')+'" points="'+shape(v)+'"/>');
      })).join('');
    }
    const path=lines=>lines.map(l=>'M'+shape(l)).join('');
    if(!hero&&t===1&&step.reopens)
      ink+='<path d="'+path([...step.guides,...step.lines])+'" stroke="#929590" fill="none"/>';
    if(!hero&&!t){
      const [[a,b],[c,d]]=step.arrow, dx=c-a,dy=d-b,len=Math.hypot(dx,dy);
      const ox=dy/len, oy=-dx/len, bend=Math.min(len*.31,unit*24);
      const mx=(a+c)/2+ox*bend, my=(b+d)/2+oy*bend;
      const angle=Math.atan2(d-my,c-mx), tip=r=>point([c-unit*9*Math.cos(angle+r),d-unit*9*Math.sin(angle+r)]);
      ink+='<path d="'+path(step.guides)+'" stroke="#929590" fill="none"/>'+
        '<path d="'+path(step.lines)+'" stroke="#fffefa" stroke-width="'+unit*2+'" fill="none"/>'+
        '<path d="'+path(step.lines)+'" stroke-width="'+unit*1.35+'" stroke-dasharray="'+unit*5+' '+unit*4+'" fill="none"/>'+
        '<g stroke="#912e21" stroke-width="'+unit*1.65+'"><path d="M'+point([a,b])+' Q'+point([mx,my])+' '+point([c,d])+'" fill="none"/>'+
        '<path d="M'+tip(.38)+' L'+point([c,d])+' '+tip(-.38)+'" fill="none"/></g>';
    }
    return '<svg viewBox="'+box+'" stroke="#252820" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+round(unit*1.05)+'" aria-hidden="true">'+ink+'</svg>';
  }

   
  function pattern(m){
    const lines=[], labels=[], ids=new Set();
    for(const {n,line} of m.print){
      const [a,b]=line, key=[point(a),point(b)].sort().join('/');
       
      if(Math.abs(a[0]-b[0])<eps&&Math.abs(a[0])>1-eps)continue;
      if(Math.abs(a[1]-b[1])<eps&&(a[1]<eps||a[1]>m.height-eps))continue;
      if(ids.has(key)||Math.hypot(a[0]-b[0],a[1]-b[1])<eps)continue;
      ids.add(key);
      lines.push({n,line,len:Math.hypot(a[0]-b[0],a[1]-b[1])});
    }
    for(const {n,line:[a,b],len} of lines.sort((a,b)=>b.len-a.len)){
      if(len<.145)continue;
      for(const k of [.5,.3,.7,.15,.85,.23,.77]){
        const x=a[0]+k*(b[0]-a[0]),y=a[1]+k*(b[1]-a[1]);
        if(Math.abs(x)>.92||y<.08||y>m.height-.08)continue;
        if(m.id==='tell'&&Math.abs(x)<.51&&Math.abs(y-1)<.51)continue;
        if(lines.some(({line:[p,q],len})=>{
          const u=q[0]-p[0],v=q[1]-p[1],t=((x-p[0])*u+(y-p[1])*v)/(len*len);
          return t>=0&&t<=1&&Math.abs((x-p[0])*v-(y-p[1])*u)<.054*len &&
            Math.abs(u*(b[1]-a[1])-v*(b[0]-a[0]))>eps;
        }))continue;
        if(labels.some(l=>Math.hypot(x-l.x,y-l.y)<(l.n===n?.57:.14)))continue;
        labels.push({n,x,y});break;
      }
    }
    return '<svg viewBox="-1 0 2 '+m.height+'" xmlns="http://www.w3.org/2000/svg"><path stroke="black" stroke-width=".004" stroke-dasharray=".03 .026" fill="none" d="'+
      hinges(lines.map(l=>l.line)).map(line=>'M'+shape(line)).join('')+'"/><g text-anchor="middle" font-size=".056" fill="black">'+
      labels.map(({x,y,n})=>'<circle cx="'+x+'" cy="'+y+'" r=".046" fill="white" stroke="black" stroke-width=".003"/><text x="'+x+'" y="'+(y+.019)+'">'+n+'</text>').join('')+'</g></svg>';
  }
  return {build,area,shape,point,svg,pattern};
})();
if(typeof module!=='undefined')module.exports=PaperFold;
(() => {
  const page=document.querySelector('.book-paper'), size=page.querySelector('#fold-size');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const sections=[...page.querySelectorAll('.fold-model')], models=new Map();
  const inputs=[...page.querySelectorAll('.fold-write input')];
  let stop=()=>{};
  function run(button,m,index){
    stop();
    const picture=button.firstElementChild, start=performance.now();
    const duration=700+400*Math.max(0,m.steps[index].moves.length-1);
    let frame;
    function draw(now){
      const t=reduced.matches?1:Math.min(1,(now-start)/duration);
      picture.innerHTML=PaperFold.svg(m,index,t);
      if(t<1)frame=requestAnimationFrame(draw);
    }
    stop=()=>{
      cancelAnimationFrame(frame);
      picture.innerHTML=PaperFold.svg(m,index);
    };
    draw(start);
  }
  function load(redraw){
    stop();
    for(const section of sections){
      const model=PaperFold.build(section.id,!!size.selectedIndex);
      models.set(model.id,model);
      const done=section.querySelector('.fold-done');
      if(redraw&&done)done.innerHTML=PaperFold.svg(model);
      section.querySelectorAll('.fold-step').forEach((el,k)=>{
        if(redraw)el.firstElementChild.innerHTML=PaperFold.svg(model,k);
        el.onclick=()=>run(el,model,k);
      });
    }
  }
  size.onchange=()=>load(true);
  load(false);

  const play=page.querySelector('.fold-play');
  const answer=n=>inputs[n-1].value.trim()||inputs[n-1].placeholder;
  if(play){
    const mouth=play.querySelector('.fold-mouth'), buttons=[...mouth.children];
    const colors=buttons.map(b=>b.textContent);
    const message=play.querySelector('.fold-message'), say=play.querySelector('.fold-say');
    const first=message.textContent, rhyme=say.textContent, again=play.querySelector('.fold-again');
    let lastPick=0;
    const inks={red:'#98291f',blue:'#244c83',green:'#12603b',gold:'#875606',pink:'#993467',white:'#403e37'};
    const hues={en:'red blue green gold',fr:'blue red green gold',it:'red blue green gold',pt:'blue green pink gold',
      es:'red blue green pink',de:'red blue green gold',pl:'gold green white pink',tr:'blue gold green red',ja:'red blue green gold'}[document.documentElement.lang.split('-')[0]].split(' ');
    let phase, shown;
    const set=(b,s)=>{b.firstElementChild.textContent=s};
    function ready(){
      phase='colour';
      lastPick=0;
      delete mouth.dataset.axis;
      buttons.forEach((b,i)=>{
        set(b,colors[i]); b.style.color=inks[hues[i]];
        b.classList.remove('picked'); b.disabled=false;
      });
      message.textContent=first;
      say.textContent=rhyme;
      again.hidden=true;
    }
    ready();
    again.onclick=()=>{ready();buttons[0].focus({preventScroll:true})};
    async function spell(word){
      phase='moving';
      buttons.forEach(b=>b.disabled=true);
      const letters=Array.from(word);
      for(let j=0;j<letters.length;j++){
        const across=j%2===0;
        shown=across?[1,2,6,5]:[8,3,7,4];
        if(!reduced.matches){
          const half=buttons.map((b,k)=>{
            const axis=across?'X':'Y', dir=across?(k<2?-1:1):(k%2?1:-1);
            return b.animate([{transform:'none'},{transform:'rotate'+axis+'('+dir*83+'deg)'}],
              {duration:185,easing:'ease-in',fill:'forwards'});
          });
          await Promise.all(half.map(a=>a.finished));
          half.forEach(a=>a.reverse());
        }
        mouth.dataset.axis=across?'x':'y';
        say.textContent=letters.slice(0,j+1).join(' · ');
        buttons.forEach((b,k)=>{set(b,shown[k]);b.style.color=''});
        if(!reduced.matches)await new Promise(resolve=>setTimeout(resolve,315));
      }
      phase='number';
      message.textContent=play.dataset.pick;
      buttons.forEach(b=>b.disabled=false);
      buttons[0].focus({preventScroll:true});
    }
    buttons.forEach((b,i)=>b.onclick=()=>{
      if(phase==='colour')return spell(colors[i]);
      if(phase!=='number')return;
      phase='done';
      b.classList.add('picked');
      buttons.forEach(el=>el.disabled=true);
      message.textContent=say.textContent;
      lastPick=shown[i];
      say.textContent=answer(lastPick);
      again.hidden=false;
      again.focus({preventScroll:true});
    });
    inputs.forEach((field,i)=>field.addEventListener('input',()=>{
      if(lastPick===i+1)say.textContent=answer(lastPick);
    }));
  }

  const sheet=page.querySelector('.fold-template'), record=page.querySelector('.fold-record');
  function label(x,y,angle,str,cls){
    const span=document.createElement('span');
    span.style.left=x+'%';span.style.top=y+'%';span.style.rotate=angle+'deg';
    span.textContent=str;span.className=cls;
     
     
    if(cls==='fold-answer'&&[...str].length>18)span.style.fontSize='8.5pt';
    sheet.append(span);
  }
  function messages(){
     
     
    for(let i=0;i<4;i++){
      const rotate=(x,y)=>{
        for(let k=0;k<i;k++)[x,y]=[-y,x];
        return [50+x,50+y];
      };
      label(...rotate(-37.5,-37.5),i*90-45,play.querySelectorAll('button')[[0,1,3,2][i]].dataset.word,'fold-ink');
      for(const sign of [-1,1]){
        const n=i*2+(sign<0?1:2);
        label(...rotate(sign*16.5,-41.5),i*90+90*sign,n,'fold-number');
        label(...rotate(sign*8.5,-16.5),i*90-45*sign,answer(n),'fold-answer');
      }
    }
  }
  if(play)for(const b of play.querySelectorAll('[data-choice]'))b.dataset.word=b.textContent;
  function prepare(id,score){
    record.hidden=!score; sheet.hidden=sheet.nextElementSibling.hidden=score;
    if(score){
      record.querySelector('h2').textContent=sections.length>1?page.querySelector('#'+id+' h2').textContent:page.querySelector('h1').textContent;
      return;
    }
    const model=models.get(id);
    sheet.style.width=(id==='frog'?119:id==='tell'?185:size.selectedIndex?190:188)+'mm';
    sheet.innerHTML=PaperFold.pattern(model);
    if(id==='tell')messages();
  }
  prepare(sections[0].id,false);
  page.querySelectorAll('[data-print],[data-score]').forEach(b=>b.onclick=()=>{
    prepare(b.dataset.print||b.dataset.score,!!b.dataset.score);
    window.print();
  });
  inputs.forEach((input,i)=>input.addEventListener('input',()=>{
    page.querySelectorAll('.fold-key li')[i].textContent=(i+1)+'. '+answer(i+1);
    prepare('tell',false);
  }));
  size.addEventListener('change',()=>prepare(sections[0].id,false));
})();
