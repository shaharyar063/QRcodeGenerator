/* Runs the writing search away from the screen, so the app stays smooth. */
/* Pen engine: written, paint and trace styles. Finds QR filler data that lets the drawing be the code. */
const Pen=(()=>{
let S={},c;const Q=4,TAU=Math.PI*2;
const SPEC={1:[26,19],2:[44,34],3:[70,55],4:[100,80],5:[134,108]};
const mul=(a,b)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11d);z^=((b>>>i)&1)*a}return z};
const ecc=(data,n)=>{
  let g=Array(n).fill(0),r=1;g[n-1]=1;
  for(let i=0;i<n;i++){for(let j=0;j<n;j++){g[j]=mul(g[j],r);if(j+1<n)g[j]^=g[j+1]}r=mul(r,2)}
  const o=Array(n).fill(0);
  for(const b of data){const f=b^o.shift();o.push(0);g.forEach((c,i)=>o[i]^=mul(c,f))}
  return o};
const MASK=[(x,y)=>(x+y)%2,(x,y)=>y%2,(x,y)=>x%3,(x,y)=>(x+y)%3,(x,y)=>((x/3|0)+(y/2|0))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
const cache={};
function layout(v){
  if(cache[v])return cache[v];
  const [t,d]=SPEC[v],n=17+4*v,m=new Uint8Array(n*n),kind=new Uint8Array(n*n),bit=new Int16Array(n*n).fill(-1);
  /* kind: 0 data, 1 corner square and its white edge, 2 small square, 3 format, 5 timing */
  const set=(x,y,b,q)=>{if(x>=0&&y>=0&&x<n&&y<n){m[y*n+x]=b?1:0;kind[y*n+x]=q}};
  for(let i=0;i<n;i++){set(6,i,i%2==0,5);set(i,6,i%2==0,5)}
  for(const [X,Y] of [[3,3],[n-4,3],[3,n-4]])for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){const r=Math.max(Math.abs(x),Math.abs(y));set(X+x,Y+y,r!=2&&r!=4,1)}
  if(v>1)for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)set(n-7+x,n-7+y,Math.max(Math.abs(x),Math.abs(y))!=1,2);
  const fmt=(M,q)=>{const D=1<<3|q;let r=D;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);
    const b=(D<<10|r)^0x5412,g=i=>(b>>>i)&1,s=(x,y,z)=>{M[y*n+x]=z;kind[y*n+x]=3};
    for(let i=0;i<6;i++)s(8,i,g(i));s(8,7,g(6));s(8,8,g(7));s(7,8,g(8));for(let i=9;i<15;i++)s(14-i,8,g(i));
    for(let i=0;i<8;i++)s(n-1-i,8,g(i));for(let i=8;i<15;i++)s(8,n-15+i,g(i));s(8,n-8,1)};
  fmt(m,0);let i=0;
  for(let R=n-1;R>0;R-=2){if(R==6)R=5;for(let q=0;q<n;q++)for(let j=0;j<2;j++){const x=R-j,y=((R+1)&2)==0?n-1-q:q,p=y*n+x;if(!kind[p])bit[p]=i++}}
  const W=(t*8+31)>>5,spread=Array.from({length:d*8},(_,u)=>{const w=new Uint32Array(W),by=u>>3,on=k=>w[k>>5]|=1<<(k&31);on(u);
    ecc([1<<(7-(u&7)),...Array(d-1-by).fill(0)],t-d).forEach((e,z)=>{for(let k=0;k<8;k++)if(e>>(7-k)&1)on((d+z)*8+k)});return w});
  return cache[v]={v,n,t,d,m,kind,bit,fmt,spread,W}}

const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* a smooth pen line that passes through every point */
function trace(x,p){x.moveTo(p[0][0],p[0][1]);if(p.length<2){x.lineTo(p[0][0]+.01,p[0][1]);return}
  for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],d=p[i+1],e=p[i+2]||d,k=1/6;x.bezierCurveTo(b[0]+(d[0]-a[0])*k,b[1]+(d[1]-a[1])*k,d[0]-(e[0]-b[0])*k,d[1]-(e[1]-b[1])*k,d[0],d[1])}}
const ink=(p,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();trace(c,p);c.stroke()};

const GL={A:'06 14 30;30 43 56;14 44',B:'00 03 06;00 20 31 32 03;03 33 44 35 06',C:'41 20 02 04 26 45',D:'00 03 06;00 30 42 44 36 06',E:'40 00;00 03 06;03 33;06 46',F:'40 00;00 03 06;03 33',G:'41 20 02 04 26 45 43;43 23',H:'00 03 06;40 43 46;03 43',I:'00 03 06',J:'30 33 35 16 05',K:'00 03 06;40 03;03 46',L:'00 03 06;06 46',M:'06 00;00 33;33 60;60 66',N:'06 00;00 46;46 40',O:'20 01 03 05 26 45 43 41 20',P:'00 03 06;00 30 41 32 03',Q:'20 01 03 05 26 45 43 41 20;34 56',R:'00 03 06;00 30 41 32 03;23 46',S:'41 20 01 12 33 45 26 05',T:'00 40;20 23 26',U:'00 04 26 44 40',V:'00 26;26 40',W:'00 16;16 32;32 56;56 60',X:'00 46;40 06',Y:'00 23;40 23 06',Z:'00 40;40 06;06 46',
0:'20 01 03 05 26 45 43 41 20;24 32',1:'01 10;10 13 16',2:'01 20 31 33 06;06 46',3:'00 40;40 23;23 44 26 05',4:'30 04;04 44;30 33 36',5:'40 00;00 02;02 32 44 26 05',6:'30 12 04 26 44 23 04',7:'00 40;40 23 16',8:'23 11 20 31 23 05 26 45 23',9:'42 23 01 20 42 34 26',
'!':'00 02 04;06',"?":'01 20 31 23 24;26','.':'06',',':'05 07',"'":'00 01','"':'00 01;20 21','-':'03 33',':':'02;05','/':'40 06','&':'46 11 20 31 04 16 43','+':'03 43;21 25','(':'20 02 04 26',')':'00 22 24 06','@':'33 22 13 24 33;33 45;45 53 40 11 03 16 46','#':'10 06;40 36;02 52;04 54','=':'02 42;04 44','♥':'22 10 01 03 26;22 30 41 43 26','→':'03 53;31 53;53 35','$':'41 20 01 12 33 45 26 05;20 26','%':'40 06;00 11;35 46','*':'01 45;41 05;20 26'};
function dense(P){ /* curve -> evenly spaced points */
  if(P.length<2)return[P[0].slice()];const o=[];
  for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],d=P[i+1],e=P[i+2]||d,N=Math.max(1,Math.ceil(Math.hypot(d[0]-b[0],d[1]-b[1])/.34));
    for(let j=0;j<N;j++){const t=j/N,f=z=>.5*(2*b[z]+(d[z]-a[z])*t+(2*a[z]-5*b[z]+4*d[z]-e[z])*t*t+(3*b[z]-a[z]-3*d[z]+e[z])*t*t*t);o.push([f(0),f(1)])}}
  o.push(P.at(-1).slice());return o}
function closest(st,n){ /* nearest pen point to every square's centre */
  const N=n*n,d=new Float32Array(N).fill(81),X=new Float32Array(N),Y=new Float32Array(N);
  for(const P of st){const m=Math.max(1,P.length-1);for(let i=0;i<m;i++){const a=P[i],b=P[i+1]||a,ax=a[0],ay=a[1],vx=b[0]-ax,vy=b[1]-ay,il=1/(vx*vx+vy*vy||1);
    const x0=Math.max(0,Math.floor(Math.min(ax,b[0])-1.9)),x1=Math.min(n-1,Math.floor(Math.max(ax,b[0])+1.9)),y0=Math.max(0,Math.floor(Math.min(ay,b[1])-1.9)),y1=Math.min(n-1,Math.floor(Math.max(ay,b[1])+1.9));
    for(let y=y0;y<=y1;y++){const dy=y+.5-ay;for(let x=x0;x<=x1;x++){const dx=x+.5-ax;let t=(dx*vx+dy*vy)*il;t=t<0?0:t>1?1:t;const ex=dx-vx*t,ey=dy-vy*t,q=ex*ex+ey*ey,p=y*n+x;if(q<d[p]){d[p]=q;X[p]=ax+vx*t;Y[p]=ay+vy*t}}}}}
  for(let p=0;p<N;p++)d[p]=Math.sqrt(d[p]);
  return{d,X,Y}}
function bend(L,M,st,w){ /* nudge the writing so lines cross black centres and miss white ones */
  const {n,kind}=L,pts=st.flat(),C=pts.length,hx=new Float32Array(C),hy=new Float32Array(C),Dx=new Float32Array(C),Dy=new Float32Array(C),sx=new Float32Array(C),sy=new Float32Array(C),sw=new Float32Array(C);
  pts.forEach((p,i)=>{hx[i]=p[0];hy[i]=p[1]});
  const out=w/2+.22,edgeIn=Math.max(.05,w/2-.15);let best=1e9,wait=0;
  for(let it=0;it<130;it++){
    const {d,X,Y}=closest(st,n),soft=(it<95?1:.6)*.55;let any=0,left=0;sx.fill(0);sy.fill(0);sw.fill(0);
    for(let p=0;p<n*n;p++){const k=kind[p],e=d[p];if(k==5||e>1.5)continue;let need=0;
      if(M[p]&&(!k||k==3)){if(e>edgeIn&&e<1.02)need=e-edgeIn+.04}else{const o=out+(k==1||k==2?.33:0);if(e<o)need=e-o-.04}
      if(!need)continue;any=1;left+=need<0?-need:need;const px=X[p],py=Y[p];let ux=p%n+.5-px,uy=(p/n|0)+.5-py,l=Math.sqrt(ux*ux+uy*uy);if(l<.02){ux=Math.cos(p);uy=Math.sin(p);l=1}
      const f=need*soft/l;ux*=f;uy*=f;
      for(let i=0;i<C;i++){const a=pts[i][0]-px;if(a>1.3||a<-1.3)continue;const b=pts[i][1]-py,r=a*a+b*b;if(r<1.7){const g=Math.exp(-r/.34);sx[i]+=ux*g;sy[i]+=uy*g;sw[i]+=g}}}
    if(!any)break;if(left<best-.05){best=left;wait=0}else if(++wait>14)break;
    for(let i=0;i<C;i++){const z=sw[i]>1?sw[i]:1;let x=Dx[i]*.985+sx[i]/z,y=Dy[i]*.985+sy[i]/z;const l=Math.sqrt(x*x+y*y);if(l>.8){x*=.8/l;y*=.8/l}Dx[i]=x;Dy[i]=y}
    /* keep lines smooth */
    let k=0;for(const P of st){for(let i=k+1;i<k+P.length-1;i++){Dx[i]=Dx[i]*.72+(Dx[i-1]+Dx[i+1])*.14;Dy[i]=Dy[i]*.72+(Dy[i-1]+Dy[i+1])*.14}k+=P.length}
    for(let i=0;i<C;i++){pts[i][0]=hx[i]+Dx[i];pts[i][1]=hy[i]+Dy[i]}}
  let q=0;for(let i=0;i<C;i++)q+=Dx[i]*Dx[i]+Dy[i]*Dy[i];return q/Math.max(1,C)}
function fillers(L,M,d,w,r){ /* leftover black squares become underlines, ticks and tiny doodles */
  const {n,kind}=L,left=new Set;for(let p=0;p<n*n;p++)if(M[p]&&(kind[p]==0||kind[p]==3)&&d[p]>w/2-.04)left.add(p);
  const count=left.size,lines=[],marks=[],free=(x,y)=>x<0||y<0||x>=n||y>=n||(!M[y*n+x]&&kind[y*n+x]!=1&&kind[y*n+x]!=2&&d[y*n+x]>1.05);
  const nb=(p,diag)=>{const x=p%n,y=p/n|0,o=[];for(const [a,b] of diag?[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]:[[1,0],[0,1],[-1,0],[0,-1]]){const q=(y+b)*n+x+a;if(x+a>=0&&x+a<n&&y+b>=0&&y+b<n&&left.has(q))o.push(q)}return o};
  while(left.size){let s=[...left].sort((a,b)=>(nb(a,1).length||9)-(nb(b,1).length||9)||a-b)[0],path=[s],dir=null;left.delete(s);
    for(;;){const p=path.at(-1),o=nb(p,1);if(!o.length||path.length>7)break;const sc=q=>{const v=[q%n-p%n,(q/n|0)-(p/n|0)];return(dir?-(v[0]*dir[0]+v[1]*dir[1])*1.2:0)+(v[0]&&v[1]?.7:0)};o.sort((a,b)=>sc(a)-sc(b));const q=o[0];dir=[q%n-p%n,(q/n|0)-(p/n|0)];path.push(q);left.delete(q)}
    const P=path.map(p=>[p%n+.5+(r()-.5)*.14,(p/n|0)+.5+(r()-.5)*.14]);
    if(P.length==1){const [x,y]=P[0],X=path[0]%n,Y=path[0]/n|0,open=free(X-1,Y)&&free(X+1,Y)&&free(X,Y-1)&&free(X,Y+1);marks.push([x,y,open&&r()<.4?7:4+(r()*3|0),r()*TAU])}
    else{const a=P[0],b=P[1],y=P.at(-1),z=P.at(-2),e=.2;a[0]+=(a[0]-b[0])*e;a[1]+=(a[1]-b[1])*e;y[0]+=(y[0]-z[0])*e;y[1]+=(y[1]-z[1])*e;lines.push(P)}}
  return{lines,marks,count}}
function guide(P){
  const {n,L,M}=P,miss=new Set(P.miss),over=new Set(P.over),h=.17;
  for(let p=0;p<n*n;p++){if(L.kind[p]==1||L.kind[p]==2)continue;const x=p%n+.5,y=(p/n|0)+.5;c.lineWidth=.06;
    if(M[p]){c.fillStyle=miss.has(p)?'#0c0c10':'#138a4a';c.strokeStyle=miss.has(p)?'#e0184f':'#138a4a';c.fillRect(x-h,y-h,2*h,2*h);c.strokeRect(x-h,y-h,2*h,2*h)}
    else{const o=over.has(p);c.fillStyle=o?'#ffd21f':'#fff';c.strokeStyle='#e0184f';c.lineWidth=o?.1:.05;const k=o?h*1.25:h;c.fillRect(x-k,y-k,2*k,2*k);c.strokeRect(x-k,y-k,2*k,2*k)}}}
/* ---------- the link, packed as tightly as a QR code allows ---------- */
const AN='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
function pack(t){ /* web address names ignore case, so capitals pack into fewer squares; the path keeps its case */
  t=t.trim();if(!t)return null;if(!/^[a-z][a-z0-9+.-]*:/i.test(t)&&/^[^\s\/]+\.[a-z]{2,}(\/|$|\?|#)/i.test(t))t='https://'+t;
  let A='',B=t;const m=t.match(/^(https?:\/\/[^\/?#\s]+)(\/?)(.*)$/i);
  if(m&&[...m[1].toUpperCase()].every(k=>AN.includes(k))){A=m[1].toUpperCase();B=m[3]?m[2]+m[3]:''}
  if(B[0]=='/'&&A){A+='/';B=B.slice(1)}
  const bits=[],put=(x,k)=>{for(let i=k-1;i>=0;i--)bits.push(x>>>i&1)};
  if(A){put(2,4);put(A.length,9);for(let i=0;i<A.length;i+=2)i+1<A.length?put(AN.indexOf(A[i])*45+AN.indexOf(A[i+1]),11):put(AN.indexOf(A[i]),6)}
  if(B){const b=[...new TextEncoder().encode(B)];put(4,4);put(b.length,8);b.forEach(x=>put(x,8))}
  put(0,4);while(bits.length%8)bits.push(0);
  const known=[];for(let i=0;i<bits.length;i+=8)known.push(parseInt(bits.slice(i,i+8).join(''),2));
  return{text:A+B,known}}
function solve(L,known,want,cost,rank,all){
  const {n,t,d,W,bit}=L,base=new Uint32Array(W),D=[...known,...Array(d-known.length).fill(0)];
  [...D,...ecc(D,t-d)].forEach((e,z)=>{for(let k=0;k<8;k++)if(e>>(7-k)&1)base[(z*8+k)>>5]|=1<<((z*8+k)&31)});
  const order=[];for(let p=0;p<n*n;p++)if(bit[p]>=0&&bit[p]<t*8)order.push(p);order.sort((a,b)=>rank[a]-rank[b]);
  const rows=L.spread.slice(known.length*8).map(r=>r.slice()),piv=[];let u=0;
  for(const p of order){if(u==rows.length)break;const w=bit[p]>>5,s=1<<(bit[p]&31);let q=u;while(q<rows.length&&!(rows[q][w]&s))q++;if(q==rows.length)continue;
    const R=rows[q];rows[q]=rows[u];rows[u]=R;for(let k=0;k<rows.length;k++)if(k!=u&&rows[k][w]&s){const K=rows[k];for(let z=0;z<W;z++)K[z]^=R[z]}piv.push([p,R,w,s]);u++}
  return MASK.map((f,q)=>{const flip=p=>f(p%n,p/n|0)?0:1,c=base.slice();
    for(const [p,R,w,s] of piv)if(((c[w]&s)?1:0)!=(want[p]^flip(p)))for(let z=0;z<W;z++)c[z]^=R[z];
    const M=L.m.slice();let bad=0;L.fmt(M,q);
    for(let p=0;p<n*n;p++){if(bit[p]>=0)M[p]=(bit[p]<t*8?c[bit[p]>>5]>>>(bit[p]&31)&1:0)^flip(p);if(!L.kind[p]||L.kind[p]==3)if(M[p]!=want[p])bad+=cost[p]}
    return{M,bad}}).sort((a,b)=>a.bad-b.bad)}

/* ---------- letters that adapt to the squares ---------- */
/* second shapes for some letters, so the search has a choice */
const ALT={A:['06 02 20 42 46;04 44','41 20 02 04 26 44;40 43 46'],E:['03 43 41 20 02 04 26 45'],H:['00 03 06;03 22 43 46'],N:['00 03 06;02 20 41 46'],R:['00 03 06;03 20 41'],T:['20 24 36 46;02 42'],I:['00 20;10 13 16;06 26','02 04 06;00'],U:['00 04 26 44;40 43 46'],Y:['00 23;40 23 16'],M:['00 03 06;02 10 22 26;22 40 52 56'],B:['00 03 06;03 23 44 26 06'],D:['40 43 46;43 23 04 26 46'],W:['00 05 16 25 22;25 36 45 40'],G:['41 20 02 23 42;40 45 26 05'],F:['40 21 23 26;03 43'],L:['00 04 26 46'],O:['20 01 04 26 44 41 20']};
const parse=g=>{const st=g.split(';').map(s=>s.split(' ').map(p=>[+p[0],+p[1]]));return{st,w:Math.max(...st.flat().map(p=>p[0]))}};
const SH={};for(const k in GL)SH[k]=[GL[k],...(ALT[k]||[])].map(parse);
const clean=t=>t.toUpperCase().replace(/<3|❤️?|💖/g,'♥').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'").replace(/[“”]/g,'"').split('').map(k=>k==' '||k=='\n'||GL[k]?k:'').join('').trim().split(/\s+/).filter(Boolean).join(' ');
const letters=t=>clean(t).replace(/ /g,'').length;
const STEP=.25;
function lines(L,m){ /* m rows of writing; each row looks after its own strip of squares */
  const {n}=L,P=n/m;return Array.from({length:m},(_,j)=>{const ys=[];for(let y=0;y<n;y++)if(y+.5>=j*P&&y+.5<(j+1)*P)ys.push(y);
    let a=0,b=n;if(ys[0]<8){a=8;b=n-8}if(ys.at(-1)>n-9)a=8;
    return{j,y:j*P+.4,h:P-.82,ys,a,b,K:Math.round((b-a)/STEP)}})}
const SCALE=[.36,.47,.58,.7,.85,1.02];
function choices(ch){const o=[],seen=new Set;SH[ch].forEach((g,v)=>{for(const s of SCALE){let w=Math.round(g.w*s/STEP)*STEP;if(!g.w&&s!=SCALE[0])continue;const k=v+'/'+w;if(seen.has(k))continue;seen.add(k);for(const vv of[0,1,2])o.push({g,v,w,vv,pen:Math.abs(s-.58)*1.6+(vv?.12:0)+(v?.1:0)})}});return o}
const chCache={};
/* For one row of writing and one letter: every size, shape and quarter-square shift, with the cost of each
   nearby square being black or white. Built once, then reused for every pattern we test. */
const tables=new Map;
function table(ln,ch,n,tag){
  const key=tag+'|'+ln.j+ch;let T=tables.get(key);if(T)return T;if(tables.size>900)tables.clear();
  const ops=chCache[ch]??=choices(ch),rel=[],cd=[],cl=[],at=new Int32Array(ops.length*4+1),far=new Int8Array(ops.length*4),adv=Uint8Array.from(ops,o=>Math.round((o.w+1)/STEP)),pen=Float32Array.from(ops,o=>o.pen);
  ops.forEach((o,k)=>{const y0=ln.y+[0,.4,0][o.vv],h=ln.h-[0,.4,.4][o.vv],kx=o.g.w?o.w/o.g.w:0,sg=[];
    for(const s of o.g.st){const D=dense(s.map(([a,b])=>[.5+a*kx,y0+b*h/6]));for(let i=0;i<Math.max(1,D.length-1);i++){const a=D[i],b=D[i+1]||a;sg.push(a[0],a[1],b[0]-a[0],b[1]-a[1])}}
    for(let f=0;f<4;f++){const fr=f*STEP,c0=Math.ceil(fr-.5),c1=Math.ceil(fr+o.w+.5);far[k*4+f]=c1-1;
      for(let x=c0;x<c1;x++)for(const y of ln.ys){let m=81;for(let i=0;i<sg.length;i+=4){const dx=x+.5-fr-sg[i],dy=y+.5-sg[i+1],vx=sg[i+2],vy=sg[i+3];let t=(dx*vx+dy*vy)/(vx*vx+vy*vy||1);t=t<0?0:t>1?1:t;const ex=dx-vx*t,ey=dy-vy*t,q=ex*ex+ey*ey;if(q<m)m=q}
        m=Math.sqrt(m);rel.push(y*n+x);cd.push(m<.27?0:m<.95?(m-.27)*1.1:1.25);cl.push(m>.45?0:(.45-m)*2.6)}
      at[k*4+f+1]=rel.length}});
  T={adv,pen,at,far,rel:Int16Array.from(rel),cd:Float32Array.from(cd),cl:Float32Array.from(cl),K:ops.length};tables.set(key,T);return T}
const WIDE=32;
function fit(L,M,text,ls,tag){ /* best way to write the whole text so its lines sit on the black squares of M */
  const {n,kind}=L,T=text.length,N=T+1,big=1e9,chars=[...new Set(text.replace(/ /g,''))],A=chars.length,cid=Int16Array.from({length:T},(_,i)=>chars.indexOf(text[i])),start=Uint8Array.from({length:N},(_,i)=>i==0||text[i-1]==' '?1:0);
  const dk=new Float32Array(n*n),lt=new Float32Array(n*n);for(let p=0;p<n*n;p++){const k=kind[p];if(k==1||k==2)lt[p]=9;else if(k!=5){if(M[p])dk[p]=1;else lt[p]=1}}
  const off=[];let tot=0;for(const l of ls){off.push(tot);tot+=(l.K+1)*N}
  const F=new Float32Array(tot).fill(big),B=new Int32Array(tot),O=new Int16Array(tot).fill(-1),cost=new Float32Array(A*WIDE),pick=new Int16Array(A*WIDE),done=new Uint8Array(A);F[0]=0;
  for(const l of ls){const base=off[l.j],K=l.K,hole=L.v>1&&l.ys.some(y=>y>=n-9&&y<n-4),h0=(n-9.3-l.a)/STEP,h1=(n-3.8-l.a)/STEP,tb=chars.map(c=>table(l,c,n,tag));
    const blank=new Float32Array(K+5);for(let q=0;q<K;q++){const x=l.a+q*STEP;if(Math.abs((x%1)-.5)<.01){const X=Math.floor(x);for(const y of l.ys)blank[q]+=dk[y*n+X]*1.25}}
    for(let q=0;q<=K;q++){done.fill(0);const X=l.a+(q>>2),f=q&3,room=K+1-q;
      for(let i=0;i<=T;i++){const s=base+q*N+i,v=F[s];if(v>=big)continue;const sp=i<T&&cid[i]<0;
        if(q==K){if(l.j+1<ls.length){let to=off[l.j+1]+i,z=v;if(i<T&&!start[i]){if(sp)to++;else z+=i>1&&!start[i-1]&&i+1<T&&cid[i+1]>=0?6:8.5}if(z<F[to]){F[to]=z;B[to]=s;O[to]=-1}}continue}
        let z=v+blank[q]+(i==T||start[i]||sp?.012:hole&&q>h0-1&&q<h1?9:.55),to=s+N;if(z<F[to]){F[to]=z;B[to]=s;O[to]=-1}
        if(i==T)continue;
        if(sp){if(q+4<=K){z=v+blank[q]+blank[q+1]+blank[q+2]+blank[q+3];to=s+4*N+1;if(z<F[to]){F[to]=z;B[to]=s;O[to]=-1}}continue}
        const c=cid[i],c0=c*WIDE;
        if(!done[c]){done[c]=1;for(let a=0;a<WIDE;a++)cost[c0+a]=big;const t=tb[c],{adv,pen,at,far,rel,cd,cl}=t;
          for(let o=0;o<t.K;o++){const a=adv[o];if(a>room||hole&&q+a-1>h0&&q+1<h1)continue;let y=pen[o];const w=c0+(a<K-q?a:K-q),lim=cost[w];if(y>=lim)continue;const u=o*4+f,e=at[u+1],over=X+far[u]>=l.b;
            for(let k=at[u];k<e;k++){const p=X+rel[k];if(over&&p%n>=l.b)continue;y+=dk[p]*cd[k]+lt[p]*cl[k];if(y>=lim)break}
            if(y<lim){cost[w]=y;pick[w]=o}}}
        for(let a=1;a<WIDE&&q+a<=K;a++){z=v+cost[c0+a];to=s+a*N+1;if(z<F[to]){F[to]=z;B[to]=s;O[to]=pick[c0+a]}}}}}
  const end=off.at(-1)+ls.at(-1).K*N+T;if(F[end]>=big)return null;
  const put=[];let splits=0;for(let s=end;s>0;){const f=B[s];if(O[s]>=0){let j=ls.length-1;while(off[j]>f)j--;const r=f-off[j],q=r/N|0,i=r%N;put.push({l:ls[j],q,i,o:chCache[text[i]][O[s]]})}s=f}
  put.reverse();for(let i=1;i<put.length;i++)if(put[i].l!=put[i-1].l&&put[i].i==put[i-1].i+1)splits++;
  return{cost:F[end],put,splits}}
function strokesOf(put,r){return put.flatMap(({l,q,o})=>{const x0=l.a+q*STEP+.5,y0=l.y+[0,.4,0][o.vv],h=l.h-[0,.4,.4][o.vv],kx=o.g.w?o.w/o.g.w:0;
  return o.g.st.map(s=>dense(s.map(([a,b])=>[x0+a*kx+(r()-.5)*.1,y0+b*h/6+(r()-.5)*.1])))})}
const FIX=[0,0,1,2,3,4]; /* spare repairs we may use to drop a stray mark, leaving the rest for the camera */
const ROWS={1:[6,5,7],2:[6,7],3:[7,8],4:[8,9],5:[9,10]};
const RANGE={1:[20,28],2:[28,44],3:[42,64],4:[60,86],5:[80,110]};
const tick=()=>new Promise(r=>setTimeout(r));
let job=0;
const minV=known=>{let v=1;while(v<=5&&known.length>SPEC[v][1])v++;return v};
/* Bend one layout onto its code, count the leftovers, and score how clean it looks. */
function finishOne(L,c0,w,r,text){
  const {n,kind,bit,v}=L,st=strokesOf(c0.put,r),wob=bend(L,c0.M,st,w),{d:q}=closest(st,n),E=new Map,add=(p,s)=>{const k=bit[p]>=0?bit[p]>>3:'f'+p;const e=E.get(k)||{hit:0,miss:[]};s?e.hit++:e.miss.push(p);E.set(k,e)};let tight=0;
  for(let p=0;p<n*n;p++){if(kind[p]&&kind[p]!=3)continue;if(!c0.M[p]){if(q[p]<w/2+.03)add(p,1);else if(q[p]<w/2+.12)tight++}else if(q[p]>w/2-.04)add(p,0);else if(q[p]>w/2-.09)tight++}
  const wrong=[...E].filter(e=>e[1].hit);let bud=FIX[v]-wrong.length;const skip=new Set(wrong.map(e=>e[0]));
  [...E].filter(e=>!e[1].hit&&typeof e[0]=='number').sort((a,b)=>b[1].miss.length-a[1].miss.length).forEach(e=>{if(bud>0){skip.add(e[0]);bud--}});
  const M2=c0.M.slice();for(const [k,e] of E)if(skip.has(k)&&typeof k=='number')for(const p of e.miss)M2[p]=0;
  const f=fillers(L,M2,q,w,r),marks=f.lines.length+f.marks.length,over=Math.max(0,wrong.length-FIX[v]);
  /* extra marks touching a letter make it harder to read than marks in open space */
  let clash=0;for(const l of f.lines)for(const [x,y] of l){const p=Math.floor(y)*n+Math.floor(x);if(q[p]<w+.18)clash++}for(const [x,y] of f.marks){const p=Math.floor(y)*n+Math.floor(x);if(q[p]<w+.18)clash++}
  return{lt:c0.put.flatMap((u,i)=>u.o.g.st.map(()=>i)),L,n,M:c0.M,st,f,w,marks,wrong:wrong.length,v,text,tight,splits:c0.splits,wob,score:marks+f.count*.35+over*9+wob*22+c0.splits*.7+tight*.12+clash*.5}}
/* Shows a first answer at once, then keeps improving it until the time is up or it stops getting better. */
async function plan(P0,text,seed,show,ms=900){
  const me=++job,w=S.pen/100,len=letters(text),v0=minV(P0.known);let vs=[];
  for(let v=v0;v<=5;v++)vs.push(v);
  /* the size whose room matches the text best */
  vs.sort((a,b)=>{const f=v=>len<RANGE[v][0]?RANGE[v][0]/len:len>RANGE[v][1]?1.6*len/RANGE[v][1]:1;return f(a)-f(b)||a-b});
  const all=[],t0=performance.now();let last=t0;
  for(const v of vs.slice(0,2)){const L=layout(v),{n}=L,r=rng(seed*7919+v),sets=ROWS[v].map(m=>[lines(L,m),v+'/'+m]);let low=1e9,stale=0;
    const tryM=(Ms,k,ls,tag)=>{let b=null;for(let i=0;i<k&&i<Ms.length;i++){const f=fit(L,Ms[i].M,text,ls,tag);if(f&&(!b||f.cost<b.cost)){b=f;b.M=Ms[i].M}}return b};
    for(let k=0;k<400&&sets.length;k++){const [ls,tag]=sets[k%sets.length],rk=Float32Array.from({length:n*n},()=>r()),z=new Float32Array(n*n);
      let cur=tryM(solve(L,P0.known,Uint8Array.from(rk,()=>r()<.4?1:0),z,rk),k?k<sets.length?3:2:1,ls,tag);if(!cur){sets.splice(k%sets.length,1);k--;continue}
      for(let it=0,most=k?5:1;it<most;it++){const q=closest(strokesOf(cur.put,()=>.5),n).d,want=new Uint8Array(n*n),cost=new Float32Array(n*n),rank=new Float32Array(n*n);
        for(let p=0;p<n*n;p++){const e=q[p];want[p]=e<.4?1:0;cost[p]=e<.15?1:e<.4?.6:e<.6?.2:e<.95?.6:1.25;rank[p]=-cost[p]+r()*.5}
        const nx=tryM(solve(L,P0.known,want,cost,rank),k?2:1,ls,tag);if(nx&&nx.cost<cur.cost-.01)cur=nx;else break}
      if(cur.cost<low*1.12){low=Math.min(low,cur.cost);const one=finishOne(L,cur,w,r,P0.text),top=all[0];all.push(one);all.sort((a,b)=>a.score-b.score);all.length=Math.min(all.length,8);if(!top||one.score<top.score){stale=0;show?.(one)}else stale++}else stale+=.5
      const t=performance.now();if(t-last>12){await tick();last=performance.now();if(me!=job)return null}
      if(t-t0>ms||stale>60)break}
    if(all.length)break}
  return all.length?all:null}

function linkEdge(L,len){ /* first column holding squares fixed by the link itself */
  const {n,bit}=L,fix=(len+2)*8;for(let x=9;x<n;x++)for(let y=9;y<n-9;y++){const b=bit[y*n+x];if(b>=0&&b<fix)return x}return n}
const G=14;
const inZone=(x,y,n,e)=>x>6&&x<e&&y>8&&y<n-9;
const oval=(x,y,a,b,t,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,t,0,TAU);c.fill()};
const limb=(p,w=.55,col='#0c0c10')=>ink(p,w,col);
/* original little painters: body about 7 squares tall, centre x,y; arm holds a brush towards bx,by */
function painter(type,x,y,s,bx,by,col,r){
  const K='#0c0c10';c.save();c.translate(x,y);c.scale(s,s);bx=(bx-x)/s;by=(by-y)/s;const sd=Math.sign(bx)||1,l=Math.hypot(bx,by),hx=bx*.62,hy=by*.62;
  limb([[sd*1.7,.6],[hx*.8,hy*.8+.35],[hx,hy]]);
  ink([[hx-bx*.07,hy-by*.07],[bx*.9,by*.9]],.4,'#7a4f1d');
  c.save();c.translate(bx,by);c.rotate(Math.atan2(by,bx)+Math.PI/2);c.fillStyle='#4a4f58';c.fillRect(-.42,.25,.84,.5);c.fillStyle=col;c.beginPath();c.moveTo(-.55,.3);c.quadraticCurveTo(-.95,-.6,-.1,-1.25);c.quadraticCurveTo(.95,-.7,.55,.3);c.fill();c.restore();
  limb([[-sd*1.8,.7],[-sd*2.6,1.1],[-sd*3,.4]]);
  for(const k of[-1,1])limb([[k*.9,2],[k*.9,3.2],[k*1.55,3.3]]);
  if(type=='cats'){oval(0,.3,2.25,2.05,0,K);c.fillStyle=K;for(const k of[-1,1]){c.beginPath();c.moveTo(k*2.15,-.1);c.lineTo(k*2.05,-2.75);c.lineTo(k*.45,-1.5);c.fill()}
    for(const k of[-1,1]){oval(k*.95,-.05,.72,.82,0,'#fff');oval(k*.95+sd*.2,.0,.34,.46,0,K)}ink([[-.45,1.1],[0,1.4],[.45,1.1]],.2,'#fff')}
  else if(type=='ghosts'){c.fillStyle=K;c.beginPath();c.moveTo(-2.1,2.3);c.lineTo(-2.1,-.6);c.bezierCurveTo(-2.1,-3.6,2.1,-3.6,2.1,-.6);c.lineTo(2.1,2.3);c.quadraticCurveTo(1.6,1.6,1.05,2.3);c.quadraticCurveTo(.5,1.6,0,2.3);c.quadraticCurveTo(-.5,1.6,-1.05,2.3);c.quadraticCurveTo(-1.6,1.6,-2.1,2.3);c.fill();
    for(const k of[-1,1]){oval(k*.8,-.9,.6,.8,0,'#fff');oval(k*.8+sd*.15,-.75,.3,.42,0,K)}oval(0,.6,.5,.6,0,'#fff')}
  else{oval(0,.75,2.55,1.65,0,K);for(const k of[-1,1]){oval(k*1.2,-1,1.05,1.05,0,K);oval(k*1.2,-1.1,.66,.66,0,'#fff');oval(k*1.2+sd*.2,-1.05,.32,.36,0,K)}ink([[-1.35,.75],[0,1.35],[1.35,.75]],.26,'#fff')}
  c.restore()}
function scene(P,r0){ /* artwork inside the free area, in square units */
  const {n,edge:e,cols}=P,r=rng(r0),mid=(7.5+e)/2;
  if(S.cast!='none'&&P.n){const y0=9.2,y1=n-9.2,W=e-7.5,H=y1-y0,two=W>=14.5,s=Math.min(1.22,Math.max(1,W/19.5));
    if(two){const f=r()<.5?1:0,X=t=>7.6+W*(f?1-t:t),cL=cols[f?1:0],cR=cols[f?0:1];
painter(S.cast,X(.29),y0+3*s,s,X(.07),y0+1.6,cL,r);if(W>19)painter(S.cast,X(.73),y0+3.6*s,s,X(.94),y0+1.7,cR,r);painter(S.cast,X(.44),y1-3.6*s,s,X(.74),y1-4.6*s,cols[2],r)}
    else painter(S.cast,mid-.2,y0+H/2+.1,Math.min(1.25,H/7.2,W/7.6),e-1.4,y0+H*.2,cols[1],r)}
  for(const p of S.strokes)ink(p.map(([a,b])=>[a*n,b*n]),.9,'#0c0c10')}
function planSplat(bytes){
  let L,edge,v;const need=S.cast=='none'?5:14;
  for(v=S.cast=='none'&&!S.strokes.length?3:5;v<=5;v++){if(bytes.length+3>SPEC[v][1])continue;L=layout(v);edge=linkEdge(L,bytes.length);
    if(edge-7.5>=need)break}
  if(!L)return{err:'long'};
  const n=L.n,cols=S.cols,P={kindOf:'splat',L,n,edge,cols},N=n*G,k=document.createElement('canvas');k.width=k.height=N;
  c=k.getContext('2d',{willReadFrequently:true});c.setTransform(G,0,0,G,0,0);c.lineCap='round';scene(P,S.seed);
  const d=c.getImageData(0,0,N,N).data,r=rng(S.seed*131),want=new Uint8Array(n*n),art=new Float32Array(n*n),any=new Float32Array(n*n),cost=new Float32Array(n*n),rank=new Float32Array(n*n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){let s=0,a=0,m=0;for(let b=0;b<G;b++)for(let i=0;i<G;i++){const q=((y*G+b)*N+x*G+i)*4,o=d[q+3]/255;a+=o;if(b>3&&b<10&&i>3&&i<10){s+=o*(1-(d[q]*.3+d[q+1]*.59+d[q+2]*.11)/255);m++}}
    const p=y*n+x;art[p]=s/m;any[p]=a/(G*G)}
  const near=p=>{const x=p%n,y=p/n|0;let m=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if(x+a>=0&&x+a<n&&y+b>=0&&y+b<n)m=Math.max(m,any[(y+b)*n+x+a]);return m>.12};
  P.near=new Uint8Array(n*n);
  for(let p=0;p<n*n;p++){const z=inZone(p%n,p/n|0,n,edge),q=near(p),hard=any[p]>.35;P.near[p]=q;want[p]=q?art[p]>.45:r()<.27;cost[p]=hard?5:0;rank[p]=(hard?0:q?1:z?2:3)+r()*.5}
  const s=solve(L,bytes.known,want,cost,rank)[0];P.M=s.M;P.wrong=s.bad/5;P.art=art;
  /* paint = the leftover squares, softened into blobs */
  const g=new Float32Array((n+2)*(n+2)),on=(x,y)=>g[(y+1)*(n+2)+x+1];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const p=y*n+x,b=L.kind[p]==2?s.M[p]:s.M[p];if(b&&!(P.near[p]&&art[p]>.3))g[(y+1)*(n+2)+x+1]=1}
  P.on=on;
  /* one colour per blob, by its nearest corner */
  const col=new Int8Array((n+2)*(n+2)).fill(-1);P.colAt=(x,y)=>col[(y+1)*(n+2)+x+1];
  const cor=[[3.5,3.5],[n-3.5,3.5],[3.5,n-3.5]],jx=r()*2-1;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(on(x,y)&&P.colAt(x,y)<0){const Z=[[x,y]];col[(y+1)*(n+2)+x+1]=9;for(let i=0;i<Z.length&&Z.length<70;i++)for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]]){const X=Z[i][0]+a,Y=Z[i][1]+b;if(on(X,Y)&&P.colAt(X,Y)<0){col[(Y+1)*(n+2)+X+1]=9;Z.push([X,Y])}}
    const mx=Z.reduce((q,z)=>q+z[0],0)/Z.length,my=Z.reduce((q,z)=>q+z[1],0)/Z.length,D=cor.map(q=>Math.hypot(q[0]-mx,q[1]-my));if(mx+my>n*1.1)D[2]-=(my-mx)*.6+jx*2;const w=D.indexOf(Math.min(...D));for(const z of Z)col[(z[1]+1)*(n+2)+z[0]+1]=w}
  return P}
function paintSplat(P,px){
  const {n,on,colAt,cols}=P,s=px/(n+2*Q),A=8,W=(n+2)*A,F=new Float32Array(W*W),r=rng(S.seed*17+5);
  for(let y=0;y<W;y++)for(let x=0;x<W;x++)F[y*W+x]=on((x/A|0)-1,(y/A|0)-1)||0;
  let B=F;for(let t=0;t<3;t++)for(const st of[1,W]){const o=new Float32Array(W*W);for(let i=3*W;i<W*W-3*W;i++)o[i]=(B[i-2*st]+B[i-st]+B[i]+B[i+st]+B[i+2*st])/5;B=o}
  /* wobble */
  const Z=n+12,na=Array.from({length:Z*Z},()=>r()*2-1),nb=Array.from({length:Z*Z},()=>r()*2-1),noise=(T,x,y)=>{x*=.8;y*=.8;const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,f=t=>t*t*(3-2*t),p=(b+2)*Z+a+2;return(T[p]*(1-f(u))+T[p+1]*f(u))*(1-f(v))+(T[p+Z]*(1-f(u))+T[p+Z+1]*f(u))*f(v)};
  const im=c.getImageData(0,0,px,px),D=im.data,rgb=cols.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))),sh=s*.55;
  for(let Y=0;Y<px;Y++){const y0=(Y+.5)/s-Q;if(y0<-.7||y0>n+.7)continue;for(let X=0;X<px;X++){const x0=(X+.5)/s-Q;if(x0<-.7||x0>n+.7)continue;
    const x=x0+noise(na,x0,y0)*.27,y=y0+noise(nb,x0,y0)*.27,fx=(x+1)*A-.5,fy=(y+1)*A-.5,a=Math.floor(fx),b=Math.floor(fy),u=fx-a,v=fy-b;if(a<0||b<0||a>=W-1||b>=W-1)continue;const i=b*W+a,f=(B[i]*(1-u)+B[i+1]*u)*(1-v)+(B[i+W]*(1-u)+B[i+W+1]*u)*v,t=Math.max(0,Math.min(1,(f-.47)*sh*2+.5));if(!t)continue;
    const cx=Math.floor(x),cy=Math.floor(y);let k=colAt(cx,cy);if(!(k>=0)){let m=9;for(let q=-1;q<2;q++)for(let z=-1;z<2;z++){const w=cx+z>=0&&cy+q>=0&&cx+z<n&&cy+q<n?colAt(cx+z,cy+q):-1,l=Math.hypot(cx+z+.5-x,cy+q+.5-y);if(w>=0&&l<m){m=l;k=w}}}if(!(k>=0))continue;
    const g=(Y*px+X)*4;for(let z=0;z<3;z++)D[g+z]=255*(1-t)+rgb[k][z]*t}}
  c.putImageData(im,0,0);c.setTransform(s,0,0,s,Q*s,Q*s);scene(P,S.seed)}

function planTrace(bytes){
  let v=1;while(v<=5&&bytes.length+2>SPEC[v][1])v++;if(v>5)return{err:'long'};
  const L=layout(v),n=L.n,z=new Float32Array(n*n),all=solve(L,bytes.known,new Uint8Array(n*n),z,z),w=S.pen/100;
  /* solve() sorts by cost; with no cost the order is the mask number */
  const P={kindOf:'trace',L,n,M:all[S.mask%8].M,w,st:S.strokes.map(p=>p.map(([a,b])=>[a*n,b*n])),f:{lines:[],marks:[]}};
  P.d=closest(P.st.map(dense),n).d;P.miss=[];P.over=[];
  for(let p=0;p<n*n;p++){if(L.kind[p]==1||L.kind[p]==2)continue;if(P.M[p]){if(P.d[p]>w/2+.02)P.miss.push(p)}else if(P.d[p]<w/2+.02)P.over.push(p)}
  return P}
function finish(){ /* fill the black squares that are still uncovered */
  const P=S.plan,n=P.n,k={n,kind:P.L.kind.map(q=>q==5?0:q)},f=fillers(k,P.M,P.d,P.w,rng(S.seed+S.strokes.length)),o=[...f.lines];
  for(const [x,y,t,a] of f.marks){const l=t<4?.3:.24,b=t==4?-1.1:t==5?1.57:t==6?.15:a;o.push([[x-l*Math.cos(b),y-l*Math.sin(b)],[x+l*Math.cos(b),y+l*Math.sin(b)]]);if(t==1||t==0)o.push([[x+l*Math.sin(b),y-l*Math.cos(b)],[x-l*Math.sin(b),y+l*Math.cos(b)]])}
  return([...S.strokes,...o.map(p=>p.map(([a,b])=>[+(a/n).toFixed(4),+(b/n).toFixed(4)]))])}


const near3=(n,cols)=>(x,y)=>{const D=[[3.5,3.5],[n-3.5,3.5],[3.5,n-3.5]].map(q=>Math.hypot(q[0]-x,q[1]-y));return cols[D.indexOf(Math.min(...D))]};
function paintPen(P,faint){
  const {n,st,f,w}=P,cols=faint?['#0c0c10','#0c0c10','#0c0c10']:S.cols,pick=near3(n,cols),grey='#a9a9ad';
  [[0,0],[n-7,0],[0,n-7]].forEach(([x,y],i)=>{c.fillStyle=cols[i];c.beginPath();c.rect(x,y,7,7);c.rect(x+1,y+1,5,5);c.fill('evenodd');c.fillRect(x+2,y+2,3,3)});
  if(P.v>1){const x=n-6.5,y=n-6.5,R=[],k=pick(x,y);for(let i=0;i<=20;i++){const a=i/20*TAU,z=2/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)),.8)*(1+.02*Math.sin(i*2.3));R.push([x+z*Math.cos(a),y+z*Math.sin(a)])}ink(R,.85,k);c.fillStyle=k;c.beginPath();c.arc(x,y,.58,0,TAU);c.fill()}
  const mid={};P.lt?.forEach((g,i)=>(mid[g]??=[]).push(...st[i]));for(const g in mid)mid[g]=mid[g].reduce((a,q)=>[a[0]+q[0]/mid[g].length,a[1]+q[1]/mid[g].length],[0,0]);
  st.forEach((p,i)=>ink(p,w,faint?grey:pick(...(P.lt?mid[P.lt[i]]:p[p.length>>1]))));for(const p of f.lines)ink(p,w,faint?grey:pick(...p[0]));
  for(const [x,y,t] of f.marks){const k=faint?grey:pick(x,y);if(t==7){c.fillStyle=k;c.beginPath();c.arc(x,y,.33,0,TAU);c.fill()}else{const b=t==4?-1.1:t==5?1.57:.15,l=.24;ink([[x-l*Math.cos(b),y-l*Math.sin(b)],[x+l*Math.cos(b),y+l*Math.sin(b)]],w,k)}}
  if(faint){const all=[...st,...f.lines,...f.marks.map(m=>[[m[0]-.1,m[1]],[m[0]+.1,m[1]]])],d=P.d||closest(all,n).d,miss=[],over=[];for(let p=0;p<n*n;p++){if(P.kind[p]==1||P.kind[p]==2||P.write&&P.kind[p]==5)continue;if(P.M[p]?d[p]>w/2+.02:d[p]<w/2+(P.write?0:.02))(P.M[p]?miss:over).push(p)}
    guide({n,M:P.M,miss,over,L:{kind:P.write?P.kind.map(q=>q==5?1:q):P.kind}})}}
function draw(canvas,px,P,s,faint){ /* s: style settings */
  S=s;canvas.width=canvas.height=px;c=canvas.getContext('2d',{willReadFrequently:true});c.fillStyle='#fff';c.fillRect(0,0,px,px);
  if(P.kindOf=='splat')return paintSplat({...P,cols:S.cols},px);const k=px/(P.n+2*Q);c.setTransform(k,0,0,k,Q*k,Q*k);paintPen(P,faint)}
const size=P=>({length:P.known.length-2,known:P.known});
const slim=P=>({score:P.score,kindOf:P.kindOf||'write',write:!P.kindOf,n:P.n,v:P.L.v,kind:P.L.kind,M:P.M,st:P.st,lt:P.lt,f:P.f,w:P.w,marks:P.marks,text:P.text});
return{pack,letters,clean,minV,RANGE,draw,near3,
  write:async(s,P,show)=>{S=s;const r=await plan(P,clean(s.text),s.seed,b=>show(slim(b)),s.ms);return r&&r.slice(0,7).map(slim)},
  splat:(s,P)=>{S=s;const r=planSplat(size(P));return r.err?r:Object.assign(r,{v:r.L.v,text:P.text})},
  trace:(s,P)=>{S=s;const r=planTrace(size(P));return r.err?r:Object.assign(slim(r),{kindOf:'trace',write:false,d:r.d,miss:r.miss,over:r.over,L:r.L,text:P.text})},
  finish:(s,p)=>{S={...s,plan:p};return finish()},
  live:(canvas,p,pts,w,col)=>{const k=canvas.width/(p.n+8);c=canvas.getContext('2d');c.setTransform(k,0,0,k,4*k,4*k);ink(pts,w,col)}};
})();
/* Tile engine: critters, icons and scribble. Keeps the strongest error correction. */
const Tiles=(()=>{
const Q=4,TAU=Math.PI*2;let S={},qr,COLS;
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* ---------- QR encoder: byte mode, highest error correction, versions 1-10 ---------- */
const BL=[,[[1,26,9]],[[1,44,16]],[[2,35,13]],[[4,25,9]],[[2,33,11],[2,34,12]],[[4,43,15]],[[4,39,13],[1,40,14]],[[4,40,14],[2,41,15]],[[4,36,12],[4,37,13]],[[6,43,15],[2,44,16]]];
const AL=[,[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
const blocks=v=>BL[v].flatMap(([n,t,d])=>Array.from({length:n},()=>({t,d})));
const cap=v=>blocks(v).reduce((s,b)=>s+b.d,0)-(v>9?3:2);
const mul=(a,b)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11d);z^=((b>>>i)&1)*a}return z};
const ecc=(data,n)=>{
  let g=Array(n).fill(0),r=1;g[n-1]=1;
  for(let i=0;i<n;i++){for(let j=0;j<n;j++){g[j]=mul(g[j],r);if(j+1<n)g[j]^=g[j+1]}r=mul(r,2)}
  const o=Array(n).fill(0);
  for(const b of data){const f=b^o.shift();o.push(0);g.forEach((c,i)=>o[i]^=mul(c,f))}
  return o};
const MASK=[(x,y)=>(x+y)%2,(x,y)=>y%2,(x,y)=>x%3,(x,y)=>(x+y)%3,(x,y)=>((x/3|0)+(y/2|0))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
function encode(bytes,minV){
  let v=1;while(v<=10&&cap(v)<bytes.length)v++;
  if(v>10)return null;v=Math.max(v,minV);
  const bs=blocks(v),total=bs.reduce((s,b)=>s+b.d,0),bits=[];
  const put=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push((x>>>i)&1)};
  put(4,4);put(bytes.length,v>9?16:8);bytes.forEach(b=>put(b,8));
  put(0,Math.min(4,total*8-bits.length));while(bits.length%8)bits.push(0);
  const d=[];for(let i=0;i<bits.length;i+=8)d.push(parseInt(bits.slice(i,i+8).join(''),2));
  for(let p=0xec;d.length<total;p^=0xec^0x11)d.push(p);
  let k=0;for(const b of bs){b.data=d.slice(k,k+=b.d);b.ec=ecc(b.data,b.t-b.d)}
  const seq=[],own=[],md=Math.max(...bs.map(b=>b.d)),ne=bs[0].ec.length;
  for(let i=0;i<md;i++)bs.forEach((b,j)=>{if(i<b.d){seq.push(b.data[i]);own.push(j)}});
  for(let i=0;i<ne;i++)bs.forEach((b,j)=>{seq.push(b.ec[i]);own.push(j)});
  const n=17+4*v,m=new Uint8Array(n*n),kind=new Uint8Array(n*n),word=new Int16Array(n*n).fill(-1);
  /* kind: 0 data, 1 finder zone, 2 alignment, 3 timing/format */
  const set=(x,y,b,q)=>{if(x>=0&&y>=0&&x<n&&y<n){m[y*n+x]=b?1:0;kind[y*n+x]=q}};
  for(let i=0;i<n;i++){set(6,i,i%2==0,3);set(i,6,i%2==0,3)}
  for(const [X,Y] of [[3,3],[n-4,3],[3,n-4]])for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){const r=Math.max(Math.abs(x),Math.abs(y));set(X+x,Y+y,r!=2&&r!=4,1)}
  const al=[],a=AL[v];
  for(const X of a)for(const Y of a){if((X==6&&Y==6)||(X==6&&Y==n-7)||(X==n-7&&Y==6))continue;al.push([X,Y]);
    for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)set(X+x,Y+y,Math.max(Math.abs(x),Math.abs(y))!=1,2)}
  const fmt=(M,q)=>{
    const D=2<<3|q;let r=D;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);
    const b=(D<<10|r)^0x5412,g=i=>(b>>>i)&1,s=(x,y,z)=>{M[y*n+x]=z;kind[y*n+x]=3};
    for(let i=0;i<6;i++)s(8,i,g(i));s(8,7,g(6));s(8,8,g(7));s(7,8,g(8));
    for(let i=9;i<15;i++)s(14-i,8,g(i));
    for(let i=0;i<8;i++)s(n-1-i,8,g(i));for(let i=8;i<15;i++)s(8,n-15+i,g(i));s(8,n-8,1)};
  fmt(m,0);
  if(v>6){let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1f25);const b=v<<12|r;
    for(let i=0;i<18;i++){const A=n-11+i%3,B=i/3|0;set(A,B,(b>>>i)&1,3);set(B,A,(b>>>i)&1,3)}}
  let i=0;
  for(let R=n-1;R>0;R-=2){if(R==6)R=5;for(let q=0;q<n;q++)for(let j=0;j<2;j++){
    const x=R-j,y=((R+1)&2)==0?n-1-q:q,p=y*n+x;
    if(!kind[p]&&i<seq.length*8){m[p]=(seq[i>>3]>>>(7-(i&7)))&1;word[p]=i>>3;i++}}}
  const all=MASK.map((f,q)=>{const M=m.slice();for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!kind[y*n+x]&&!f(x,y))M[y*n+x]^=1;fmt(M,q);return M});
  return {v,n,kind,word,own,al,masks:all,t:ne>>1,nb:bs.length};
}
const penalty=(M,n)=>{let s=0;
  for(let a=0;a<n;a++)for(const g of [i=>M[a*n+i],i=>M[i*n+a]]){let l='';for(let i=0;i<n;i++)l+=g(i);
    for(const r of l.match(/0{5,}|1{5,}/g)||[])s+=r.length-2;
    s+=40*(l.match(/(?=10111010000|00001011101)/g)||[]).length}
  for(let y=0;y<n-1;y++)for(let x=0;x<n-1;x++){const c=M[y*n+x];if(c==M[y*n+x+1]&&c==M[y*n+n+x]&&c==M[y*n+n+x+1])s+=3}
  return s};

/* ---------- drawing helpers (1 unit = one QR square) ---------- */
let c,R,INK,PAP;
const nInk=()=>COLS[R()*COLS.length|0];
const fill=(f,col=INK)=>{c.fillStyle=col;c.beginPath();f();c.fill()};
const line=(pts,w,col=INK)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(...pts[0]);
  if(pts.length<3)c.lineTo(...(pts[1]||pts[0]));
  else{for(let i=1;i<pts.length-1;i++){const e=i==pts.length-2,q=pts[i+1];c.quadraticCurveTo(...pts[i],...(e?q:[(pts[i][0]+q[0])/2,(pts[i][1]+q[1])/2]))}}
  c.stroke()};
const dot=(x,y,r,col=INK)=>fill(()=>c.arc(x,y,r,0,TAU),col);
const arc=(x,y,r,a,b,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.arc(x,y,r,a,b);c.stroke()};
const poly=(pts,col=INK,r=.1)=>{c.fillStyle=c.strokeStyle=col;c.lineWidth=r;c.lineJoin='round';c.beginPath();pts.forEach(p=>c.lineTo(...p));c.closePath();c.fill();c.stroke()};
const j=a=>(R()-.5)*2*a;
const star=(x,y,r,k=.5,n=5)=>Array.from({length:n*2},(_,i)=>{const a=-Math.PI/2+i*Math.PI/n,q=i%2?r*k:r;return[x+q*Math.cos(a),y+q*Math.sin(a)]});
const heart=(x,y,r,col=INK)=>fill(()=>{c.moveTo(x,y+r);c.bezierCurveTo(x-r*1.7,y-r*.1,x-r*.9,y-r*1.4,x,y-r*.5);c.bezierCurveTo(x+r*.9,y-r*1.4,x+r*1.7,y-r*.1,x,y+r)},col);
function face(x,y,s,mood=R()){
  const e=.2*s,o=.24*s,lk=j(.06)*s;
  if(mood<.72)for(const k of[-1,1]){dot(x+k*o,y-.08*s,e,PAP);dot(x+k*o+lk,y-.05*s,e*.5)}
  else for(const k of[-1,1])arc(x+k*o,y-.02*s,e*.75,Math.PI*1.1,Math.PI*1.9,.08*s,PAP);
  if(mood<.5)arc(x,y+.2*s,.13*s,.15*Math.PI,.85*Math.PI,.08*s,PAP);
  else if(mood<.72)dot(x,y+.27*s,.075*s,PAP);else arc(x,y+.14*s,.17*s,.1*Math.PI,.9*Math.PI,.08*s,PAP)}
function wobRing(x,y,h,w){ /* hand-drawn square ring, outer half-size h */
  const r=h-w/2,p=[],k=.72;for(const [a,b] of [[-k,-1],[0,-1],[k,-1],[1,-1],[1,-k],[1,0],[1,k],[1,1],[k,1],[0,1],[-k,1],[-1,1],[-1,k],[-1,0],[-1,-k],[-1,-1]])p.push([x+a*r+j(.05),y+b*r+j(.05)]);
  c.strokeStyle=INK;c.lineWidth=w;c.lineJoin='round';c.beginPath();
  p.forEach((q,i)=>{const z=p[(i+1)%16],m=[(q[0]+z[0])/2,(q[1]+z[1])/2];i?c.quadraticCurveTo(...q,...m):c.moveTo(...m)});
  c.quadraticCurveTo(...p[0],(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2);c.closePath();c.stroke()}
function eyesQR(n,al,plain){ /* corner and alignment patterns as faces */
  for(const [x,y] of [[3.5,3.5],[n-3.5,3.5],[3.5,n-3.5]]){INK=nInk();
    if(S.style=='own')fill(()=>c.rect(x-4.5,y-4.5,9,9),PAP);
    wobRing(x,y,3.5,1);poly([[x-1.3,y-1.3],[x+1.3,y-1.3],[x+1.3,y+1.3],[x-1.3,y+1.3]],INK,.4);
    /* eyes stay off the centre row, centre column and diagonals that scanners measure */
    if(!plain)for(const k of[-1,1]){dot(x+k*.5,y-1.02,.25,PAP);dot(x+k*.5+.05,y-.97,.12)}}
  for(const [X,Y] of S.style=='own'?al.slice(-1):al){INK=nInk();const x=X+.5,y=Y+.5;if(S.style=='own')fill(()=>c.rect(x-2.6,y-2.6,5.2,5.2),PAP);wobRing(x,y,2.5,.95);dot(x,y,.52);}}

/* ---------- auto styles ---------- */
function critters(g,n){
  const id=new Int32Array(n*n).fill(-1),P=[],on=(x,y)=>x>=0&&y>=0&&x<n&&y<n&&g[y*n+x];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(on(x,y)&&id[y*n+x]<0){
    const L=[[x,y]],q=P.length,want=1+(R()*R()*9|0)+(R()<.6?2:0);id[y*n+x]=q;
    while(L.length<want){const o=[];for(const [a,b] of L)for(const [u,w] of [[a+1,b],[a-1,b],[a,b+1],[a,b-1]])if(on(u,w)&&id[w*n+u]<0)o.push([u,w,L.filter(z=>Math.abs(z[0]-u)<2&&Math.abs(z[1]-w)<2).length+R()]);
      if(!o.length)break;o.sort((a,b)=>b[2]-a[2]);id[o[0][1]*n+o[0][0]]=q;L.push(o[0].slice(0,2))}
    P.push(L)}
  const faces=[];
  P.forEach((L,q)=>{INK=nInk();const has=(x,y)=>x>=0&&y>=0&&x<n&&y<n&&id[y*n+x]==q,w=.86;
    let f=null;
    for(const [x,y] of L){const X=x+.5,Y=y+.5;
      line([[X+j(.03),Y],[X,Y+.01]],w);
      if(has(x+1,y))line([[X,Y],[X+.5,Y+j(.07)],[X+1,Y]],w);
      if(has(x,y+1))line([[X,Y],[X+j(.07),Y+.5],[X,Y+1]],w);
      const r=has(x+1,y),d=has(x,y+1);
      if(r&&d&&has(x+1,y+1)){fill(()=>c.rect(X,Y,1,1));if(!f||f[3]<3)f=[x+1,y+1,1.15,3]}
      else if(r&&(!f||f[3]<2))f=[x+1,Y,.82,2];else if(d&&(!f||f[3]<1))f=[X,y+1.02,.8,1]}
    if(!f)f=[L[0][0]+.5,L[0][1]+.53,.72,0];
    /* limbs grow only into the edges of empty squares, never their centres */
    let legs=0;
    for(const [x,y] of L){const X=x+.5;
      if(!on(x,y+1)&&legs<3&&R()<.75){legs++;for(const k of[-1,1])line([[X+k*.2,y+.85],[X+k*.24,y+1.1],[X+k*.36,y+1.16]],.1)}
    }
    const top=L.filter(([x,y])=>!on(x,y-1)).sort((a,b)=>Math.abs(a[0]+.5-f[0])-Math.abs(b[0]+.5-f[0])+(a[1]-b[1]))[0];
    if(top){const X=top[0]+.5,y=top[1],t=R();
      if(t<.34)for(const k of[-1,1])poly([[X+k*.36,y+.3],[X+k*.36,y-.12],[X+k*.08,y+.12]],INK,.08);
      else if(t<.6)for(const k of[-1,1]){line([[X+k*.12,y+.15],[X+k*.16,y-.06],[X+k*.32,y-.16]],.08);dot(X+k*.33,y-.17,.09)}
      else if(t<.75)for(const k of[-.3,-.1,.1,.3])line([[X+k*.8,y+.15],[X+k*1.1,y-.1]],.08);
      else if(t<.9)for(const k of[-1,1])line([[X+k*.25,y+.2],[X+k*.34,y-.2]],.17)}
    const sd=L.find(([x,y])=>!on(x+1,y));if(sd&&R()<.5)line([[sd[0]+.8,sd[1]+.7],[sd[0]+1.14,sd[1]+.84],[sd[0]+1.2,sd[1]+.6]],.09);
    faces.push([f,INK])});
  for(const [f,k] of faces){INK=k;face(f[0],f[1],f[2])}
}
/* silhouettes: x,y = top-left, every covered square's centre stays inked */
const ICON={
 '11':[
  (x,y)=>heart(x+.5,y+.52,.47),
  (x,y)=>poly(star(x+.5,y+.53,.45,.6),INK,.14),
  (x,y)=>{for(let i=0;i<5;i++){const a=i*TAU/5-1.57;dot(x+.5+.27*Math.cos(a),y+.5+.27*Math.sin(a),.2)}dot(x+.5,y+.5,.2);for(let i=0;i<5;i++){const a=i*TAU/5-.94;dot(x+.5+.27*Math.cos(a),y+.5+.27*Math.sin(a),.05,PAP)}},
  (x,y)=>{dot(x+.5,y+.55,.39);for(const k of[-1,1]){poly([[x+.5+k*.34,y+.5],[x+.5+k*.35,y+.1],[x+.5+k*.08,y+.25]],INK,.08);dot(x+.5+k*.2,y+.46,.075,PAP);line([[x+.5+k*.3,y+.68],[x+.5+k*.47,y+.7]],.05)}arc(x+.5,y+.68,.09,.1*Math.PI,.9*Math.PI,.06,PAP)},
  (x,y)=>{fill(()=>{c.moveTo(x+.12,y+.95);c.lineTo(x+.12,y+.45);c.arc(x+.5,y+.45,.38,Math.PI,0);c.lineTo(x+.88,y+.95);c.lineTo(x+.69,y+.8);c.lineTo(x+.5,y+.95);c.lineTo(x+.31,y+.8)});dot(x+.34,y+.36,.08,PAP);dot(x+.64,y+.36,.08,PAP)},
  (x,y)=>{dot(x+.37,y+.57,.3);dot(x+.63,y+.57,.3);line([[x+.5,y+.3],[x+.55,y+.08]],.09);fill(()=>c.ellipse(x+.7,y+.12,.14,.07,-.4,0,TAU));arc(x+.35,y+.56,.18,Math.PI,1.5*Math.PI,.06,PAP)}],
 '21':[
  (x,y)=>{fill(()=>c.ellipse(x+.85,y+.5,.78,.42,0,0,TAU));poly([[x+1.45,y+.5],[x+1.88,y+.16],[x+1.8,y+.5],[x+1.88,y+.84]],INK,.12);dot(x+.33,y+.38,.1,PAP);dot(x+.31,y+.39,.05);arc(x+.62,y+.5,.24,-.9,.9,.06,PAP);arc(x+1.1,y+.36,.1,.3,2.6,.05,PAP)},
  (x,y)=>{dot(x+.45,y+.58,.36);dot(x+.95,y+.42,.38);dot(x+1.5,y+.56,.38);fill(()=>c.rect(x+.45,y+.55,1.1,.39));face(x+1,y+.55,.62,.9)},
  (x,y)=>{fill(()=>c.roundRect(x+.08,y+.4,1.84,.42,.14));fill(()=>c.roundRect(x+.3,y+.1,1.2,.6,.22));for(const k of[.45,1.55]){dot(x+k,y+.82,.17);dot(x+k,y+.82,.06,PAP)}fill(()=>c.roundRect(x+.68,y+.17,.16,.18,.04),PAP);fill(()=>c.roundRect(x+.96,y+.17,.2,.18,.04),PAP)}],
 '12':[
  (x,y)=>{line([[x+.5,y+.45],[x+.5,y+1.7]],.56);line([[x+.5,y+1.15],[x+.12,y+1.12],[x+.13,y+.82]],.15);line([[x+.5,y+1.3],[x+.88,y+1.28],[x+.87,y+.98]],.15);dot(x+.38,y+.82,.07,PAP);dot(x+.62,y+.82,.07,PAP);arc(x+.5,y+.98,.08,.1*Math.PI,.9*Math.PI,.05,PAP)},
  (x,y)=>{poly([[x+.2,y+.86],[x+.8,y+.86],[x+.5,y+1.92]],INK,.1);dot(x+.5,y+.5,.42);line([[x+.16,y+.86],[x+.84,y+.86]],.16);line([[x+.32,y+1.0],[x+.62,y+1.3]],.04,PAP);line([[x+.68,y+1.0],[x+.38,y+1.3]],.04,PAP);dot(x+.35,y+.3,.06,PAP);dot(x+.66,y+.25,.05,PAP)},
  (x,y)=>{fill(()=>{c.moveTo(x+.1,y+1.95);c.lineTo(x+.1,y+.5);c.arc(x+.5,y+.5,.4,Math.PI,0);c.lineTo(x+.9,y+1.95);c.lineTo(x+.7,y+1.76);c.lineTo(x+.5,y+1.95);c.lineTo(x+.3,y+1.76)});face(x+.5,y+.95,.75,.6)}],
 '22':[
  (x,y)=>{fill(()=>c.ellipse(x+1,y+1.12,.88,.78,0,0,TAU));for(const k of[-1,1]){poly([[x+1+k*.8,y+1],[x+1+k*.78,y+.14],[x+1+k*.2,y+.5]],INK,.12);for(const h of[1.38,1.56])line([[x+1+k*.62,y+h],[x+1+k*.95,y+h+(h-1.45)*.6]],.05,h>1.5?INK:PAP)}face(x+1,y+1.08,1.2,R()*.5)},
  (x,y)=>{fill(()=>{c.moveTo(x+.06,y+.98);c.bezierCurveTo(x+.1,y-.2,x+1.9,y-.2,x+1.94,y+.98);c.quadraticCurveTo(x+1,y+1.3,x+.06,y+.98)});fill(()=>c.roundRect(x+.32,y+.95,1.36,.95,.32));dot(x+1,y+.32,.15,PAP);dot(x+.36,y+.82,.12,PAP);dot(x+1.64,y+.82,.12,PAP);face(x+1,y+1.42,.72,.2)},
  (x,y)=>{dot(x+1,y+.78,.76);fill(()=>c.roundRect(x+.42,y+1.1,1.16,.8,.16));dot(x+.76,y+.92,.19,PAP);dot(x+1.24,y+.92,.19,PAP);poly([[x+1,y+1.1],[x+.94,y+1.22],[x+1.06,y+1.22]],PAP,.04);for(const k of[.8,1,1.2])line([[x+k,y+1.68],[x+k,y+1.86]],.06,PAP)},
  (x,y)=>{fill(()=>{c.moveTo(x+1,y+1.95);c.bezierCurveTo(x-.1,y+1.55,x-.25,y+.25,x+.7,y+.3);c.lineTo(x+1.3,y+.3);c.bezierCurveTo(x+2.25,y+.25,x+2.1,y+1.55,x+1,y+1.95)});poly(star(x+1,y+.3,.32,.4,5),INK,.06);for(const [a,b] of [[1,.62],[.25,.85],[1.75,.85],[1,1.05],[.75,1.7],[1.0,1.45],[1.28,1.68]])dot(x+a,y+b,.065,PAP)},
  (x,y)=>{dot(x+1,y+1.05,.84);for(const k of[-1,1]){dot(x+1+k*.68,y+.36,.28);dot(x+1+k*.68,y+.36,.1,PAP)}face(x+1,y+1,1.2,.8)}],
 '31':[
  (x,y)=>{line([[x+.45,y+.5],[x+.8,y+.4],[x+1.5,y+.62],[x+2.2,y+.42],[x+2.6,y+.5]],.62);dot(x+.42,y+.48,.4);dot(x+.26,y+.32,.09,PAP);dot(x+.55,y+.3,.09,PAP);line([[x+.1,y+.6],[x-.06,y+.66]],.06);line([[x+2.6,y+.5],[x+2.86,y+.4],[x+2.93,y+.2]],.14);for(const k of[1,2])line([[x+k,y+.3],[x+k,y+.72]],.07,PAP)},
  (x,y)=>{fill(()=>c.roundRect(x+.1,y+.24,2.75,.55,.25));dot(x+.5,y+.45,.38);for(const k of[-1,1])poly([[x+.5+k*.33,y+.4],[x+.5+k*.33,y+.05],[x+.5+k*.08,y+.18]],INK,.07);for(const k of[.75,1.0,2.4,2.65])line([[x+k,y+.7],[x+k,y+.94]],.12);line([[x+2.75,y+.4],[x+2.95,y+.25],[x+2.86,y+.06]],.1);dot(x+.34,y+.36,.07,PAP);dot(x+.66,y+.36,.07,PAP)}],
 '13':[
  (x,y)=>{fill(()=>c.rect(x+.18,y+.45,.64,1.8));poly([[x+.22,y+2.25],[x+.78,y+2.25],[x+.5,y+2.88]],INK,.08);fill(()=>c.roundRect(x+.18,y+.08,.64,.5,.18));line([[x+.2,y+.76],[x+.8,y+.76]],.07,PAP);line([[x+.3,y+1.0],[x+.3,y+2.05]],.05,PAP);line([[x+.24,y+2.24],[x+.76,y+2.24]],.06,PAP)},
  (x,y)=>{for(const k of[.45,1.2,1.95])dot(x+.5,y+k+.1,.42);dot(x+.5,y+2.45,.42);face(x+.5,y+.93,.66,.3);line([[x+.4,y+.2],[x+.3,y+.0]],.07);line([[x+.6,y+.2],[x+.7,y+.0]],.07);for(const k of[1.75,2.2])for(const s of[0.12,.88])line([[x+.5,y+k],[x+s,y+k+.08]],.1)}]};
function pile(g,n){
  const u=g.slice(),fit=(x,y,w,h)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++)if(x+a>=n||y+b>=n||!u[(y+b)*n+x+a])return 0;return 1};
  const put=(x,y,w,h)=>{for(let b=0;b<h;b++)for(let a=0;a<w;a++)u[(y+b)*n+x+a]=0;INK=nInk();const L=ICON[''+w+h];L[R()*L.length|0](x,y)};
  const spots=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++)spots.push([x,y,R()]);spots.sort((a,b)=>a[2]-b[2]);
  for(const [w,h] of [[2,2],[3,1],[1,3],[2,1],[1,2],[1,1]])for(const [x,y] of spots)if(fit(x,y,w,h)&&(w+h!=3||R()<.92))put(x,y,w,h);
}
function scribble(g,n){
  const u=g.slice();
  const zig=(x,y,l,v)=>{INK=nInk();const p=[],N=Math.round(l*5.5);for(let i=0;i<=N;i++){const a=.12+(l-.24)*i/N+j(.025),b=(i%2?.1:.9)+j(.07);p.push(v?[x+b,y+a]:[x+a,y+b])}
    c.strokeStyle=INK;c.lineWidth=.15;c.lineJoin=c.lineCap='round';c.beginPath();p.forEach(q=>c.lineTo(...q));c.stroke();
    const m=v?[[x+.42+j(.05),y+.15],[x+.55+j(.05),y+l/2],[x+.48,y+l-.15]]:[[x+.15,y+.42+j(.05)],[x+l/2,y+.55+j(.05)],[x+l-.15,y+.48]];line(m,.26)};
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(u[y*n+x]){let a=1,b=1;while(x+a<n&&u[y*n+x+a])a++;while(y+b<n&&u[(y+b)*n+x])b++;
    const v=b>a,l=Math.min(6,v?b:a);for(let i=0;i<l;i++)u[v?(y+i)*n+x:y*n+x+i]=0;zig(x,y,l,v)}
}
function sparkle(M,n){ /* tiny doodles where four empty squares meet */
  const used=new Set;
  for(let y=1;y<n;y++)for(let x=1;x<n;x++){
    if(M[y*n+x]||M[y*n+x-1]||M[(y-1)*n+x]||M[(y-1)*n+x-1]||[0,1,n,n+1].some(d=>qr.kind[y*n+x-d]==1)||used.has((y-1)*n+x)||used.has(y*n+x-1)||used.has((y-1)*n+x-1)||R()>.7)continue;
    used.add(y*n+x);INK=nInk();const t=R();
    if(t<.25)poly(star(x,y,.2,.42),INK,.03);else if(t<.45)heart(x,y,.17);else if(t<.62)arc(x,y,.14,0,TAU,.07,INK);
    else if(t<.8){line([[x-.18,y],[x+.18,y]],.07);line([[x,y-.18],[x,y+.18]],.07)}else line([[x-.24,y+.06],[x-.08,y-.12],[x+.06,y+.1],[x+.24,y-.06]],.07)}
}


return{cap:cap(10),plan(s,P){const b=[...new TextEncoder().encode(P.text)],q=encode(b,+s.density);return q?{kindOf:'tiles',n:q.n,q,text:P.text,seed:s.seed}:{err:'long'}},
  draw(canvas,px,p,s){S={style:s.style,seed:p.seed};COLS=s.cols;qr=p.q;const n=qr.n;canvas.width=canvas.height=px;c=canvas.getContext('2d');R=rng(p.seed*7919+n);PAP='#fff';INK=COLS[0];c.fillStyle=PAP;c.fillRect(0,0,px,px);const k=px/(n+2*Q);c.setTransform(k,0,0,k,Q*k,Q*k);
    const o=qr.masks.map((m,i)=>[penalty(m,n),i]).sort((a,b)=>a[0]-b[0]),M=qr.masks[o[p.seed%3][1]],g=M.map((b,i)=>qr.kind[i]==1||qr.kind[i]==2?0:b);
    ({critters,icons:pile,scribble})[s.style](g,n);if(s.style!='scribble')sparkle(M,n);eyesQR(n,qr.al,0)}};
})();

onmessage=async({data:{id,s,P}})=>{const r=await Pen.write(s,P,b=>postMessage({id,show:b}));if(r!==undefined)postMessage({id,done:r})};
/* warm up, so the first real code is as quick as the rest */
Pen.write({text:'The quick brown fox jumps over',cols:[],pen:50,seed:1,ms:60},Pen.pack('example.com'),()=>{});
