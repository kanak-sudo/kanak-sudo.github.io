(() => {
'use strict';

// ========================= COMPLEX + POLYNOMIAL (CPU, exact-to-double) =========================
const cx={add:(a,b)=>[a[0]+b[0],a[1]+b[1]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1]],
  mul:(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],
  div:(a,b)=>{const d=b[0]*b[0]+b[1]*b[1];return[(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d];},
  neg:a=>[-a[0],-a[1]],abs:a=>Math.hypot(a[0],a[1])};
const P={
  add(a,b){const n=Math.max(a.length,b.length),r=[];for(let i=0;i<n;i++)r.push(cx.add(a[i]||[0,0],b[i]||[0,0]));return P.trim(r);},
  sub(a,b){const n=Math.max(a.length,b.length),r=[];for(let i=0;i<n;i++)r.push(cx.sub(a[i]||[0,0],b[i]||[0,0]));return P.trim(r);},
  mul(a,b){if(!a.length||!b.length)return[];
    if(a.length+b.length>66)throw new Error("This formula has too high a degree.");const r=Array.from({length:a.length+b.length-1},()=>[0,0]);
    for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)r[i+j]=cx.add(r[i+j],cx.mul(a[i],b[j]));return P.trim(r);},
  neg(a){return a.map(cx.neg);},
  trim(a){let n=a.length;while(n>0&&cx.abs(a[n-1])<1e-13)n--;return a.slice(0,n);},
  eval(a,z){let r=[0,0];for(let i=a.length-1;i>=0;i--)r=cx.add(cx.mul(r,z),a[i]);return r;},
  deriv(a){const r=[];for(let i=1;i<a.length;i++)r.push(cx.mul(a[i],[i,0]));return r;},
  degree(a){return P.trim(a).length-1;}
};
function tokenize(s){const t=[];const re=/\s*([A-Za-z_]\w*|\d+\.?\d*|\.\d+|\*\*|[+\-*/^(),])\s*/g;let m,last=0;
  while((m=re.exec(s))!==null){if(m.index!==last)throw new Error("Use z, c, numbers and operators such as +, -, *, / and ^.");let x=m[1];if(x==="**")x="^";t.push(x);last=re.lastIndex;}
  if(last!==s.length)throw new Error("unexpected input");return t;}
function parseRational(src,cval){
  const CV=cval||[0,0];
  const toks=tokenize(src);let pos=0;const peek=()=>toks[pos],next=()=>toks[pos++];
  const R={add:(a,b)=>({num:P.add(P.mul(a.num,b.den),P.mul(b.num,a.den)),den:P.mul(a.den,b.den)}),
    sub:(a,b)=>({num:P.sub(P.mul(a.num,b.den),P.mul(b.num,a.den)),den:P.mul(a.den,b.den)}),
    mul:(a,b)=>({num:P.mul(a.num,b.num),den:P.mul(a.den,b.den)}),
    div:(a,b)=>({num:P.mul(a.num,b.den),den:P.mul(a.den,b.num)}),
    neg:a=>({num:P.neg(a.num),den:a.den})};
  function E(){return A();}
  function A(){let n=M();while(peek()==="+"||peek()==="-"){const o=next(),r=M();n=o==="+"?R.add(n,r):R.sub(n,r);}return n;}
  function M(){let n=U();while(peek()==="*"||peek()==="/"){const o=next(),r=U();n=o==="*"?R.mul(n,r):R.div(n,r);}return n;}
  function U(){if(peek()==="-"){next();return R.neg(U());}if(peek()==="+"){next();return U();}return PW();}
  function PW(){const b=AT();if(peek()==="^"){next();const e=AT();
    if(e.den.length!==1||e.num.length>1)throw new Error("Use a non-negative integer exponent.");
    const exponent=cx.div(e.num[0]||[0,0],e.den[0]);
    const val=exponent[0];
    if(exponent[1]!==0||val>64)throw new Error("Use a whole number from 0 to 64 as the exponent.");
    if(!Number.isInteger(val)||val<0)throw new Error("Use a non-negative integer exponent.");
    let acc={num:[[1,0]],den:[[1,0]]};for(let k=0;k<val;k++)acc=R.mul(acc,b);return acc;}return b;}
  function AT(){const t=peek();
    if(t==="("){next();const e=E();if(next()!==")")throw new Error("A closing parenthesis is missing.");return e;}
    if(t===undefined)throw new Error("Complete the expression to update the plot.");
    if(/^[A-Za-z_]/.test(t)){next();
      if(t==="z")return{num:[[0,0],[1,0]],den:[[1,0]]};
      if(t==="c")return{num:[[CV[0],CV[1]]],den:[[1,0]]};
      if(t==="i")return{num:[[0,1]],den:[[1,0]]};
      if(t==="pi")return{num:[[Math.PI,0]],den:[[1,0]]};
      if(t==="e")return{num:[[Math.E,0]],den:[[1,0]]};
      throw new Error("Use a rational map in z and c for this view.");}
    if(/^[\d.]/.test(t)){next();return{num:[[parseFloat(t),0]],den:[[1,0]]};}
    throw new Error("unexpected "+t);}
  const r=E();if(pos!==toks.length)throw new Error("Check the expression. Use * for multiplication.");
  if(!P.trim(r.den).length) throw new Error("The denominator cannot be zero.");
  if(![...r.num,...r.den].every(x=>Number.isFinite(cx.abs(x))))throw new Error("A coefficient is too large.");
  return{num:P.trim(r.num).length?P.trim(r.num):[[0,0]],den:P.trim(r.den)};
}
function aberthRoots(poly){
  const a=P.trim(poly),n=P.degree(a);if(n<=0)return[];
  const ad=P.deriv(a);
  let Rr=0;for(let i=0;i<n;i++)Rr=Math.max(Rr,Math.pow(cx.abs(a[i])/cx.abs(a[n]),1/(n-i||1)));
  Rr=Math.max(Rr,0.5);
  let roots=[];for(let k=0;k<n;k++){const ang=2*Math.PI*k/n+0.4;roots.push([Rr*Math.cos(ang),Rr*Math.sin(ang)]);}
  for(let it=0;it<300;it++){let mc=0;
    const nr=roots.map((zk,k)=>{const pz=P.eval(a,zk),dz=P.eval(ad,zk);
      if(cx.abs(pz)<1e-18)return zk;const ratio=cx.div(pz,dz);let sum=[0,0];
      for(let j=0;j<n;j++)if(j!==k){const diff=cx.sub(zk,roots[j]);if(cx.abs(diff)>1e-30)sum=cx.add(sum,cx.div([1,0],diff));}
      const corr=cx.div(ratio,cx.sub([1,0],cx.mul(ratio,sum)));mc=Math.max(mc,cx.abs(corr));return cx.sub(zk,corr);});
    roots=nr;if(mc<1e-14)break;}
  return roots;
}
function fixedPointsOf(rat){
  const eq=P.sub(rat.num,P.mul([[0,0],[1,0]],rat.den));
  if(!eq.length) throw new Error("Every point is fixed. Try a different map.");
  if(eq.length>MAXR+1) throw new Error("Choose a map with at most 12 finite fixed points.");
  const roots=aberthRoots(eq);const uniq=[];
  for(const r of roots)if(!uniq.some(u=>cx.abs(cx.sub(u,r))<1e-6))uniq.push(r);
  const dn=P.degree(rat.num),dd=P.degree(rat.den);
  const infFixed=dn>dd;
  return{roots:uniq,infFixed,dn,dd};
}

// ========================= GLSL for escape/param modes (supports c + transcendentals) =========================
function glslFromExpr(src){
  const toks=tokenize(src);let pos=0;const peek=()=>toks[pos],next=()=>toks[pos++];
  const FN=new Set(["sin","cos","tan","exp","log","sqrt","sinh","cosh","tanh"]);
  const K={pi:"cpi()",e:"ce()",i:"vec2(0.0,1.0)"};
  function E(){return A();}
  function A(){let n=M();while(peek()==="+"||peek()==="-"){const o=next(),r=M();n=o==="+"?`cadd(${n},${r})`:`csub(${n},${r})`;}return n;}
  function M(){let n=U();while(peek()==="*"||peek()==="/"){const o=next(),r=U();n=o==="*"?`cmul(${n},${r})`:`cdiv(${n},${r})`;}return n;}
  function U(){if(peek()==="-"){next();return `cneg(${U()})`;}if(peek()==="+"){next();return U();}return PW();}
  function PW(){const b=AT();if(peek()==="^"){next();const e=U();return `cpow(${b},${e})`;}return b;}
  function AT(){const t=peek();
    if(t==="("){next();const e=E();if(next()!==")")throw new Error("A closing parenthesis is missing.");return e;}
    if(t===undefined)throw new Error("Complete the expression to update the plot.");
    if(/^[A-Za-z_]/.test(t)){next();
      if(FN.has(t)){if(next()!=="(")throw new Error("expected (");const a=E();if(next()!==")")throw new Error("A closing parenthesis is missing.");return `c${t}(${a})`;}
      if(t==="z")return "z";if(t==="c")return "c";if(Object.prototype.hasOwnProperty.call(K,t))return K[t];
      throw new Error("unknown name "+t);}
    if(/^[\d.]/.test(t)){next();return `vec2(${parseFloat(t).toExponential()},0.0)`;}
    throw new Error("unexpected "+t);}
  const out=E();if(pos!==toks.length)throw new Error("Check the expression. Use * for multiplication.");return out;
}

// ========================= SHADERS =========================
const VS=`attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const COMMON=`precision highp float;
uniform vec2 uRes;uniform vec2 uCenter;uniform float uScale;
uniform vec2 uC;uniform int uIters;uniform int uPalette;
const float PI=3.141592653589793;
float sinh_(float x){return 0.5*(exp(x)-exp(-x));}
float cosh_(float x){return 0.5*(exp(x)+exp(-x));}
vec2 cadd(vec2 a,vec2 b){return a+b;}vec2 csub(vec2 a,vec2 b){return a-b;}vec2 cneg(vec2 a){return -a;}
vec2 cmul(vec2 a,vec2 b){return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);}
vec2 cdiv(vec2 a,vec2 b){float d=b.x*b.x+b.y*b.y;return vec2((a.x*b.x+a.y*b.y)/d,(a.y*b.x-a.x*b.y)/d);}
vec2 cexp(vec2 a){float e=exp(a.x);return vec2(e*cos(a.y),e*sin(a.y));}
vec2 clog(vec2 a){return vec2(log(length(a)),atan(a.y,a.x));}
vec2 cpow(vec2 a,vec2 b){if(b.y==0.0 && b.x==2.0)return cmul(a,a);if(b.y==0.0 && b.x==0.0)return vec2(1.0,0.0);if(length(a)==0.0)return vec2(0.0);return cexp(cmul(b,clog(a)));}
vec2 csqrt(vec2 a){float r=length(a);return vec2(sqrt((r+a.x)*0.5),sign(a.y+(a.y==0.0?1.0:0.0))*sqrt((r-a.x)*0.5));}
vec2 csin(vec2 a){return vec2(sin(a.x)*cosh_(a.y),cos(a.x)*sinh_(a.y));}
vec2 ccos(vec2 a){return vec2(cos(a.x)*cosh_(a.y),-sin(a.x)*sinh_(a.y));}
vec2 ctan(vec2 a){return cdiv(csin(a),ccos(a));}
vec2 csinh(vec2 a){return vec2(sinh_(a.x)*cos(a.y),cosh_(a.x)*sin(a.y));}
vec2 ccosh(vec2 a){return vec2(cosh_(a.x)*cos(a.y),sinh_(a.x)*sin(a.y));}
vec2 ctanh(vec2 a){return cdiv(csinh(a),ccosh(a));}
vec2 cpi(){return vec2(PI,0.0);}vec2 ce(){return vec2(2.718281828459045,0.0);}
vec3 palette(float t,int which){t=clamp(t,0.0,1.0);
  if(which==0){return vec3(0.5+0.5*cos(6.2831*(t+vec3(0.0,0.15,0.30))))*vec3(0.55,1.0,0.85);}
  else if(which==1){return mix(vec3(0.02,0.01,0.05),vec3(1.0,0.55,0.2),pow(t,0.7))+vec3(0.25,0.02,0.15)*sin(6.28*t);}
  else if(which==2){return mix(vec3(0.01,0.02,0.08),vec3(0.75,0.9,1.0),pow(t,0.8));}
  else{return mix(vec3(0.03,0.02,0.05),vec3(0.78,0.55,1.0),t);}}
`;

const FS_ESCAPE=COMMON+`
uniform int uMode;
vec2 F(vec2 z,vec2 c){return __EXPR__;}
void main(){
  vec2 uv=(gl_FragCoord.xy-0.5*uRes)/uRes.y;
  vec2 p=uCenter+uv*uScale;vec2 z,c;
  if(uMode==0){z=p;c=uC;}else{z=vec2(0.0);c=p;}
  float bail=1e4;int n=0;float mag=0.0;
  for(int i=0;i<800;i++){if(i>=uIters)break;z=F(z,c);mag=dot(z,z);if(mag>bail){n=i;break;}n=i;}
  if(mag<=bail){gl_FragColor=vec4(0.02,0.02,0.04,1.0);return;}
  float sm=float(n)-log2(log(mag)/log(bail))+4.0;float t=pow(max(0.0,sm/float(uIters)),0.55);
  gl_FragColor=vec4(palette(t,uPalette),1.0);
}`;

const MAXR=12;
function buildBasinFS(numDeg,denDeg){
  return COMMON+`
uniform int uMode;
uniform vec2 uNum[${numDeg+1}];
uniform vec2 uDen[${denDeg+1}];
uniform vec2 uRoots[${MAXR}];
uniform int uNroots;
uniform vec3 uRootCol[${MAXR}];
uniform int uInfFixed;
uniform vec3 uInfCol;
uniform int uGlow;
vec2 evalNum(vec2 z){vec2 r=vec2(0.0);vec2 pw=vec2(1.0,0.0);
  for(int i=0;i<=${numDeg};i++){r=cadd(r,cmul(uNum[i],pw));pw=cmul(pw,z);}return r;}
vec2 evalDen(vec2 z){vec2 r=vec2(0.0);vec2 pw=vec2(1.0,0.0);
  for(int i=0;i<=${denDeg};i++){r=cadd(r,cmul(uDen[i],pw));pw=cmul(pw,z);}return r;}
void main(){
  vec2 uv=(gl_FragCoord.xy-0.5*uRes)/uRes.y;
  vec2 z=uCenter+uv*uScale;
  int steps=0;bool escaped=false;
  for(int i=0;i<800;i++){
    if(i>=uIters)break;
    vec2 d=evalDen(z);
    if(length(d)<1e-9){escaped=true;steps=i;break;}
    vec2 nextZ=cdiv(evalNum(z),d);
    vec2 delta=nextZ-z;
    z=nextZ;
    steps=i;
    if(dot(delta,delta)<1e-12)break;
    if(dot(z,z)>1e8){escaped=true;break;}
  }
  float best=1e16;vec3 bestCol=vec3(0.02,0.02,0.04);bool found=false;
  for(int k=0;k<${MAXR};k++){if(k>=uNroots)break;vec2 dv=z-uRoots[k];float dd=dot(dv,dv);
    if(dd<best){best=dd;bestCol=uRootCol[k];found=true;}}
  vec3 col;
  bool toInf=escaped;
  if(toInf&&uInfFixed==1){col=uInfCol;}
  else if(found&&best<=1e-6){col=bestCol;}
  else{col=vec3(0.02,0.02,0.04);}
  if(uGlow==1){float g=float(steps)/max(6.0,sqrt(float(uIters)));col*=0.38+0.84*exp(-g);}
  gl_FragColor=vec4(col,1.0);
}`;
}


// Rendering stays local. Keep one program while panning, zooming or moving c.
const byId = id => document.getElementById(id);
const canvas = byId('plot');
const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
const ctx = gl ? null : canvas.getContext('2d');
const state = {
  expr: '', mode: 'basin', center: [0, 0], scale: 3,
  c: [-0.4, 0.6], iters: 120, glow: true, palette: 0
};
const BASIN_COLS = [
  [0.88, 0.39, 0.28], [0.21, 0.55, 0.55], [0.96, 0.75, 0.42], [0.37, 0.39, 0.68],
  [0.75, 0.52, 0.86], [0.49, 0.86, 0.72], [0.95, 0.56, 0.67], [0.56, 0.75, 0.96],
  [0.85, 0.85, 0.5], [0.5, 0.72, 0.38], [0.76, 0.37, 0.51], [0.6, 0.6, 0.9]
];
const infinityColor = [0.36, 0.37, 0.42];
const quad = gl && gl.createBuffer();
if (gl) {
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
}
let program, programKey, uni;
function buildProgram(key, source, uniforms) {
  if (key === programKey) return;
  const next = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, source]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(next, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(next);
  if (!gl.getProgramParameter(next, gl.LINK_STATUS)) {
    gl.deleteProgram(next);
    throw new Error('This map could not be drawn. Try a simpler expression.');
  }
  if (program) gl.deleteProgram(program);
  program = next;
  programKey = key;
  gl.useProgram(program);
  const location = gl.getAttribLocation(program, 'p');
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.enableVertexAttribArray(location);
  gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);
  uni = {};
  for (const name of uniforms) {
    uni[name] = gl.getUniformLocation(program, name) || gl.getUniformLocation(program, name + '[0]');
  }
}

function flat(coeffs,deg){const out=new Float32Array((deg+1)*2);
  for(let i=0;i<=deg;i++){const c=coeffs[i]||[0,0];out[2*i]=c[0];out[2*i+1]=c[1];}return out;}

const BASIN_UNAMES=["uRes","uCenter","uScale","uIters","uPalette","uMode","uNum","uDen","uRoots","uNroots","uRootCol","uInfFixed","uInfCol","uGlow"];

// Assign a stable color index to each root by matching to the previous frame's roots,
// so basin colors don't flicker/swap as c is dragged (Aberth can return roots reordered).
function assignColorIndices(roots, prev){
  const idx=new Array(roots.length);const usedCols=new Set();
  if(prev && prev.roots && prev.colIdx){
    const takenPrev=new Set();const pairs=[];
    for(let i=0;i<roots.length;i++)for(let j=0;j<prev.roots.length;j++)
      pairs.push([cx.abs(cx.sub(roots[i],prev.roots[j])),i,j]);
    pairs.sort((a,b)=>a[0]-b[0]);
    for(const [d,i,j] of pairs){
      if(idx[i]!==undefined||takenPrev.has(j))continue;
      idx[i]=prev.colIdx[j];takenPrev.add(j);usedCols.add(prev.colIdx[j]);
    }
  }
  let free=0;
  for(let i=0;i<roots.length;i++)
    if(idx[i]===undefined){while(usedCols.has(free))free++;idx[i]=free;usedCols.add(free);}
  return idx;
}

function drawGL(){
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.uniform2f(uni.uRes,canvas.width,canvas.height);
  gl.uniform2f(uni.uCenter,state.center[0],state.center[1]);
  gl.uniform1f(uni.uScale,state.scale);
  gl.uniform1i(uni.uIters,state.iters);
  gl.uniform1i(uni.uPalette,state.palette);
  if(state.mode==="basin"){
    gl.uniform1i(uni.uMode,2);
    const rat=state.rat,fp=state.fp,dn=rat.num.length-1,dd=rat.den.length-1;
    gl.uniform2fv(uni.uNum,flat(rat.num,dn));
    gl.uniform2fv(uni.uDen,flat(rat.den,dd));
    const nr=fp.roots.length;
    const rootsFlat=new Float32Array(MAXR*2),colFlat=new Float32Array(MAXR*3);
    for(let i=0;i<nr;i++){rootsFlat[2*i]=fp.roots[i][0];rootsFlat[2*i+1]=fp.roots[i][1];
      const ci=(fp.colIdx?fp.colIdx[i]:i)%BASIN_COLS.length;const c=BASIN_COLS[ci];
      colFlat[3*i]=c[0];colFlat[3*i+1]=c[1];colFlat[3*i+2]=c[2];}
    gl.uniform2fv(uni.uRoots,rootsFlat);gl.uniform1i(uni.uNroots,nr);gl.uniform3fv(uni.uRootCol,colFlat);
    gl.uniform1i(uni.uInfFixed,fp.infFixed?1:0);gl.uniform3f(uni.uInfCol,...infinityColor);
    gl.uniform1i(uni.uGlow,state.glow?1:0);
  }else{
    gl.uniform2f(uni.uC,state.c[0],state.c[1]);
    gl.uniform1i(uni.uMode,state.mode==="julia"?0:1);
  }
  gl.drawArrays(gl.TRIANGLES,0,3);
}


// Browsers without WebGL can still run the rational maps. Evaluate each
// polynomial with Horner's rule and render in batches to keep controls usable.
function evaluatePolynomial(coeffs, x, y, out) {
  let a = 0, b = 0;
  for (let k = coeffs.length - 1; k >= 0; k--) {
    const re = a*x - b*y + coeffs[k][0];
    b = b*x + a*y + coeffs[k][1];
    a = re;
  }
  out[0] = a;
  out[1] = b;
}
function escapeColor(t) {
  t = Math.min(1, Math.max(0, t));
  if (state.palette === 0) return [0.55, 1, 0.85].map((a,k) => a*(0.5 + 0.5*Math.cos(2*Math.PI*(t+0.15*k))));
  const colors = [
    null, [[0.02,0.01,0.05], [1,0.55,0.2], 0.7],
    [[0.01,0.02,0.08], [0.75,0.9,1], 0.8],
    [[0.03,0.02,0.05], [0.78,0.55,1], 1]
  ];
  const [from, to, exponent] = colors[state.palette];
  return from.map((a,k) => a + (to[k]-a)*t**exponent +
    (state.palette === 1 ? [0.25,0.02,0.15][k]*Math.sin(6.28*t) : 0));
}

const dark = [0.02, 0.02, 0.04];
const workNum = [0,0], workDen = [0,0];
function pixel(x, y, gradient) {
  const basin = state.mode === 'basin';
  let map = state.rat;
  if (state.mode === 'mandel') {
    if (state.quadratic) {
      map.num[0][0] = x;
      map.num[0][1] = y;
    } else {
      try { map = parseRational(state.expr, [x,y]); } catch { return dark; }
    }
    x = y = 0;
  }
  let count = 0, mag = 0, color = dark;
  for (; count < state.iters; count++) {
    evaluatePolynomial(map.num, x, y, workNum);
    evaluatePolynomial(map.den, x, y, workDen);
    const u = workDen[0], v = workDen[1], d = u*u + v*v;
    if (d < 1e-18) return basin && state.fp.infFixed ? infinityColor : dark;
    const a = (workNum[0]*u + workNum[1]*v)/d;
    const b = (workNum[1]*u - workNum[0]*v)/d;
    const delta = (a-x)**2 + (b-y)**2;
    x = a;
    y = b;
    mag = x*x+y*y;
    if (basin) {
      if (delta < 1e-12 || mag > 1e8) break;
    } else if (mag > 1e4) {
      const sm = count - Math.log2(Math.log(mag)/Math.log(1e4)) + 4;
      const index = Math.min(255, Math.round(255*Math.max(0, sm/state.iters)**0.55));
      return gradient[index] || dark;
    }
  }
  if (!basin) return dark;
  if (mag > 1e8 && state.fp.infFixed) return infinityColor;
  let best = 1e-6;
  for (let i = 0; i < state.fp.roots.length; i++) {
    const root = state.fp.roots[i];
    const distance = (x-root[0])**2 + (y-root[1])**2;
    if (distance < best) {
      best = distance;
      color = BASIN_COLS[state.fp.colIdx[i]];
    }
  }
  if (!state.glow) return color;
  const factor = 0.38 + 0.84*Math.exp(-count/Math.max(6, Math.sqrt(state.iters)));
  return [color[0]*factor, color[1]*factor, color[2]*factor];
}

let frame = 0;
function drawCPU() {
  const { width, height } = canvas;
  const pixels = ctx.createImageData(width, height);
  const gradient = Array.from({length: 256}, (_,i) => escapeColor(i/255));
  const step = state.scale / height;
  let row = 0;
  function batch() {
    const start = row, until = performance.now() + 12;
    do {
      const y = state.center[1] + (height/2 - row - 0.5)*step;
      for (let col = 0; col < width; col++) {
        const x = state.center[0] + (col + 0.5 - width/2)*step;
        const rgb = pixel(x, y, gradient);
        const i = 4*(row*width + col);
        pixels.data[i] = 255*rgb[0];
        pixels.data[i+1] = 255*rgb[1];
        pixels.data[i+2] = 255*rgb[2];
        pixels.data[i+3] = 255;
      }
      row++;
    } while (row < height && performance.now() < until);
    ctx.putImageData(pixels, 0, 0, 0, start, width, row-start);
    frame = row < height ? requestAnimationFrame(batch) : 0;
  }
  batch();
}

function render() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    const rect = canvas.getBoundingClientRect();
    const density = gl ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    const width = Math.max(1, Math.round(rect.width * density));
    const height = Math.max(1, Math.round(rect.height * density));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    if (gl) drawGL();
    else drawCPU();
  });
}


// Bind the controls to the last valid plot. Editing an incomplete formula
// leaves the current plot and its navigation intact.
const preset = byId('preset');
const input = byId('expression');
const modeButtons = byId('view').querySelectorAll('button');
const paletteButtons = byId('palette').querySelectorAll('button');
const options = Array.from(preset.options);
const modeOf = option => option.dataset.mode || 'basin';
const usesC = expr => /\bc\b/.test(expr);
const simple = expr => expr.replace(/\s+/g, '');
const cParts = [byId('real'), byId('imaginary')];
const error = byId('plot-error');

function format(v, digits = 4) {
  return String(Number(v.toFixed(digits))).replace('-', '−');
}
function complex([real, imag], digits) {
  const a = format(real, digits), b = format(Math.abs(imag), digits);
  if (b === '0') return a;
  const sign = a === '0' ? (imag < 0 ? '−' : '') : (imag < 0 ? ' − ' : ' + ');
  return (a === '0' ? '' : a) + sign + (b === '1' ? '' : b) + 'i';
}
function legend(fp) {
  const list = byId('roots');
  list.replaceChildren();
  function add(text, color) {
    const item = document.createElement('span');
    item.style.setProperty('--swatch', 'rgb(' + color.map(v => Math.round(255*v)).join(',') + ')');
    item.textContent = text;
    list.append(item);
  }
  fp.roots.forEach((root, i) => add(complex(root, 4), BASIN_COLS[fp.colIdx[i]]));
  if (fp.infFixed) add('∞', infinityColor);
}
function reflectMap() {
  const basin = state.mode === 'basin';
  const selected = options.find(option => modeOf(option) === state.mode &&
    simple(option.value) === simple(state.expr)) || options.find(option => !option.value);
  preset.selectedIndex = selected.index;
  byId('map-title').textContent = selected.textContent;
  byId('parameter-row').hidden = !usesC(state.expr) || state.mode === 'mandel';
  byId('roots-row').hidden = byId('shade-row').hidden = !basin;
  byId('palette-row').hidden = basin;
  modeButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === state.mode)));
  const name = byId('view').querySelector('[aria-pressed="true"]').textContent;
  canvas.setAttribute('aria-label', name + ' for z ↦ ' + state.expr);
  if (basin) legend(state.fp);
}
function updateMap(expr, mode, c, reset = false) {
  try {
    expr = expr.trim();
    if (!expr) throw new Error('Enter a map in z.');
    if (mode === 'mandel' && !usesC(expr)) throw new Error('The parameter plane needs a map containing c, such as z^2 + c.');
    if (!c.every(Number.isFinite)) throw new Error('Enter both parts of c.');
    let rat, fp;
    if (mode === 'basin' || !gl) rat = parseRational(expr, c);
    if (mode === 'basin') {
      fp = fixedPointsOf(rat);
      if (!fp.roots.every(r => r.every(Number.isFinite))) throw new Error('Unable to resolve the fixed points of this map.');
      fp.colIdx = assignColorIndices(fp.roots, state.expr === expr ? state.fp : null);
      const n = rat.num.length - 1, d = rat.den.length - 1;
      const key = 'basin:' + n + '/' + d;
      if (gl && programKey !== key) buildProgram(key, buildBasinFS(n,d), BASIN_UNAMES);
    } else if (gl) {
      const formula = glslFromExpr(expr);
      buildProgram('escape:' + formula, FS_ESCAPE.replace('__EXPR__', formula),
        ['uRes', 'uCenter', 'uScale', 'uC', 'uIters', 'uPalette', 'uMode']);
    }
    Object.assign(state, { expr, mode, c, rat, fp, quadratic: simple(expr) === 'z^2+c' });
    error.textContent = '';
    input.removeAttribute('aria-invalid');
    reflectMap();
    if (reset) resetView();
    else render();
    return true;
  } catch (e) {
    error.textContent = e.message;
    input.setAttribute('aria-invalid', 'true');
    return false;
  }
}

let pending;
function applyInput() {
  clearTimeout(pending);
  updateMap(input.value, state.mode, state.c);
}
input.addEventListener('input', () => {
  clearTimeout(pending);
  pending = setTimeout(applyInput, 200);
});
input.addEventListener('keydown', event => {
  if (event.key === 'Enter') applyInput();
  if (event.key === 'Escape') {
    input.value = state.expr;
    applyInput();
  }
});
function loadOption(option) {
  clearTimeout(pending);
  if (!option.value) {
    input.focus();
    input.select();
    reflectMap();
    return;
  }
  input.value = option.value;
  updateMap(option.value, modeOf(option), state.c, true);
}
preset.addEventListener('change', () => loadOption(options[preset.selectedIndex]));
modeButtons.forEach(button => button.addEventListener('click', () => {
  const mode = button.dataset.mode;
  clearTimeout(pending);
  if (mode === state.mode) return;
  // Each view has a working default. Keep a hand-entered map across views.
  if (preset.value && simple(input.value) === simple(state.expr)) {
    loadOption(options.find(option => modeOf(option) === mode && option.value));
  } else {
    updateMap(input.value, mode, state.c, true);
  }
}));
paletteButtons.forEach((button, i) => button.addEventListener('click', () => {
  state.palette = i;
  paletteButtons.forEach((b,j) => b.setAttribute('aria-pressed', String(i === j)));
  render();
}));
byId('iterations').addEventListener('input', event => {
  state.iters = event.target.valueAsNumber;
  byId('iteration-count').value = state.iters;
  render();
});
byId('shade').addEventListener('change', event => {
  state.glow = event.target.checked;
  render();
});
function showParameter() {
  cParts.forEach((field, i) => { field.value = +state.c[i].toFixed(8); });
}
cParts.forEach(field => {
  field.addEventListener('input', () => {
    const c = cParts.map(el => el.valueAsNumber);
    if (c.every(Number.isFinite)) updateMap(input.value, state.mode, c);
  });
  field.addEventListener('blur', () => {
    if (!Number.isFinite(field.valueAsNumber)) showParameter();
  });
});


// All shortcuts and gestures are scoped to the plot, leaving normal page
// scrolling, browser zoom and text editing alone.
const minScale = 3 / 32768, maxScale = 48;
function repaint() {
  byId('centre').textContent = complex(state.center, state.scale < 0.01 ? 7 : 4);
  byId('zoom').textContent = format(3 / state.scale, 2) + '×';
  byId('zoom-in').disabled = state.scale <= minScale;
  byId('zoom-out').disabled = state.scale >= maxScale;
  render();
}
function resetView() {
  state.center = state.mode === 'mandel' ? [-0.5, 0] : [0, 0];
  state.scale = 3;
  repaint();
}
function plane(event) {
  const r = canvas.getBoundingClientRect();
  const unit = state.scale / r.height;
  return [
    state.center[0] + (event.clientX - r.left - r.width / 2) * unit,
    state.center[1] - (event.clientY - r.top - r.height / 2) * unit
  ];
}
function zoom(factor, at = state.center) {
  const scale = Math.min(maxScale, Math.max(minScale, state.scale * factor));
  state.center = state.center.map((x, i) => at[i] + (x - at[i]) * scale / state.scale);
  state.scale = scale;
  repaint();
}
byId('zoom-in').addEventListener('click', () => zoom(0.5));
byId('zoom-out').addEventListener('click', () => zoom(2));
byId('reset').addEventListener('click', resetView);
canvas.addEventListener('wheel', event => {
  if (!event.shiftKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  const delta = (event.deltaY || event.deltaX) * (event.deltaMode ? 16 : 1);
  zoom(Math.exp(delta * 0.002), plane(event));
}, {passive: false});
canvas.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const step = state.scale / 8;
  switch (event.key) {
    case 'ArrowLeft': state.center[0] -= step; break;
    case 'ArrowRight': state.center[0] += step; break;
    case 'ArrowUp': state.center[1] += step; break;
    case 'ArrowDown': state.center[1] -= step; break;
    case '=': case '+': return zoom(0.5);
    case '-': return zoom(2);
    case 'r': case 'R': return resetView();
    default: return;
  }
  event.preventDefault();
  repaint();
});
function setParameter(event) {
  if (byId('parameter-row').hidden) return;
  if (updateMap(input.value, state.mode, plane(event))) showParameter();
}
let drag;
canvas.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  canvas.setPointerCapture(event.pointerId);
  drag = { id: event.pointerId, at: plane(event), setC: event.shiftKey && !byId('parameter-row').hidden };
  if (drag.setC) setParameter(event);
});
canvas.addEventListener('pointermove', event => {
  if (!drag || event.pointerId !== drag.id) return;
  if (drag.setC) return setParameter(event);
  const now = plane(event);
  state.center = state.center.map((value, i) => value + drag.at[i] - now[i]);
  repaint();
});
canvas.addEventListener('lostpointercapture', event => {
  if (drag && event.pointerId === drag.id) drag = null;
});
canvas.addEventListener('dblclick', setParameter);

byId('plot-tools').hidden = false;
if (!gl && !ctx) {
  error.textContent = 'This browser cannot display the interactive plot.';
  return;
}
state.iters = byId('iterations').valueAsNumber;
byId('iteration-count').value = state.iters;
state.glow = byId('shade').checked;
showParameter();
loadOption(options[0]);
new ResizeObserver(() => { if (state.expr) render(); }).observe(canvas);

})();
