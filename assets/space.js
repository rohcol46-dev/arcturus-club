/* ---- Background motion setting ---- */
const motionPaused=()=>document.documentElement.classList.contains('motion-off');
try{if(localStorage.getItem('motion')==='off')document.documentElement.classList.add('motion-off')}catch(e){}

/* ---- Nebula (WebGL, installation-style: drifts with time, shifts colour as you scroll) ---- */
(function(){
  const c=document.getElementById('nebula');const gl=c.getContext('webgl',{premultipliedAlpha:false,antialias:false});if(!gl)return;
  const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs=`precision highp float;uniform vec2 R;uniform float T,S;uniform vec2 M;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float v=0.,a=.5;mat2 r=mat2(.8,.6,-.6,.8);for(int i=0;i<6;i++){v+=a*n(p);p=r*p*2.02+3.1;a*=.5;}return v;}
  vec3 pal(float k,float s){
    vec3 a=mix(vec3(.18,.08,.42),vec3(.05,.30,.45),s);      // base: violet -> teal as you scroll
    vec3 b=mix(vec3(.75,.22,.62),vec3(.95,.45,.25),s*s);    // glow: magenta -> ember
    vec3 c=vec3(.35,.75,1.);                                 // ionised blue highlights
    return mix(mix(a,b,smoothstep(.35,.85,k)),c,smoothstep(.75,1.,k)*.7);}
  void main(){
    vec2 uv=(gl_FragCoord.xy-.5*R)/R.y; float t=T*.012;
    vec2 p=uv*1.6+vec2(.3,-S*2.2)+(M-.5)*.08;
    vec2 q=vec2(fbm(p+vec2(0.,t)),fbm(p+vec2(5.2,1.3)-t));
    vec2 r=vec2(fbm(p+3.5*q+vec2(1.7,9.2)+t*1.4),fbm(p+3.5*q+vec2(8.3,2.8)-t));
    float f=fbm(p+3.*r);
    float gas=smoothstep(.25,1.05,f*f*1.9+length(q)*.25);
    float dust=smoothstep(.45,.75,fbm(p*1.8+r*2.+vec2(-t*2.,0.)));     // dark dust lanes
    vec3 col=pal(f+length(r)*.35,clamp(S,0.,1.))*gas;
    col+=vec3(.55,.75,1.)*pow(max(0.,f-.62),2.)*3.;                   // hot cores
    col*=mix(1.,.28,dust);
    col+=vec3(.02,.015,.05);
    float v=1.-smoothstep(.45,1.25,length(uv*vec2(.85,1.1)));
    col*=.55+.45*v; col*=.9;
    gl_FragColor=vec4(pow(col,vec3(.92)),1.);}`;
  function sh(t,src){const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(o));return null}return o}
  const v=sh(gl.VERTEX_SHADER,vs),f=sh(gl.FRAGMENT_SHADER,fs);if(!v||!f)return;
  const pr=gl.createProgram();gl.attachShader(pr,v);gl.attachShader(pr,f);gl.linkProgram(pr);gl.useProgram(pr);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const uR=gl.getUniformLocation(pr,'R'),uT=gl.getUniformLocation(pr,'T'),uS=gl.getUniformLocation(pr,'S'),uM=gl.getUniformLocation(pr,'M');
  const Q=innerWidth<700?.5:.6; // render below full res: nebula is soft anyway, keeps phones cool
  function size(){c.width=Math.round(innerWidth*Q);c.height=Math.round(innerHeight*Q);gl.viewport(0,0,c.width,c.height)}size();addEventListener('resize',size);
  let sc=0,scT=0,mx=.5,my=.5,mxT=.5,myT=.5;
  addEventListener('scroll',()=>{const m=document.documentElement.scrollHeight-innerHeight;scT=m>0?scrollY/m:0},{passive:true});
  addEventListener('pointermove',e=>{mxT=e.clientX/innerWidth;myT=1-e.clientY/innerHeight},{passive:true});
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches,t0=performance.now();
  let last=-99,id=0;
  const go=()=>{cancelAnimationFrame(id);id=requestAnimationFrame(draw)};
  function draw(now){
    if(now-last>30){last=now; // ~30fps is plenty for slow gas
      sc+=(scT-sc)*.06;mx+=(mxT-mx)*.04;my+=(myT-my)*.04;
      gl.uniform2f(uR,c.width,c.height);gl.uniform1f(uT,still?40:(now-t0)/1000+40);gl.uniform1f(uS,sc);gl.uniform2f(uM,mx,my);
      gl.drawArrays(gl.TRIANGLES,0,3);}
    if(!still&&!motionPaused())go()}
  const redraw=()=>{last=-99;go()};
  redraw();c.classList.add('on');
  addEventListener('resize',redraw);addEventListener('motionchange',redraw);
})();

/* ---- Starfield (+ warp for the intro) ---- */
window.SPACE=(function(){
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let id=0;const go=()=>{cancelAnimationFrame(id);id=requestAnimationFrame(frame)};
  const c=document.getElementById('stars'),x=c.getContext('2d');let W,H,D=Math.min(devicePixelRatio||1,2),S=[],shoot=[],warp=0;
  function size(){W=innerWidth;H=innerHeight;c.width=W*D;c.height=H*D;c.style.width=W+'px';c.style.height=H+'px';x.setTransform(D,0,0,D,0,0)}
  size();addEventListener('resize',size);
  const N=innerWidth<700?220:420,tints=['#ffffff','#cfd8ff','#a9c8ff','#ffe9c7','#d6c9ff'];
  for(let i=0;i<N;i++)S.push({x:Math.random()*2-1,y:Math.random()*2-1,z:Math.random(),r:Math.random()*1.3+.2,t:Math.random()*6.3,c:tints[Math.random()*tints.length|0]});
  const BIG=[];for(let i=0;i<(innerWidth<700?5:9);i++)BIG.push({x:Math.random(),y:Math.random(),r:1.2+Math.random()*1.4,t:Math.random()*6,c:['rgba(180,210,255,.8)','rgba(255,230,200,.8)','rgba(210,190,255,.8)'][i%3]});
  let sy=0;addEventListener('scroll',()=>sy=scrollY,{passive:true});
  function frame(now){
    x.clearRect(0,0,W,H);const cx=W/2,cy=H/2,M=Math.max(W,H);
    for(const s of S){
      if(warp>0){ // hyperspace: stars rush out of the centre
        const pz=s.z;s.z-=0.004+warp*0.05;if(s.z<=0.02){s.z=1;s.x=Math.random()*2-1;s.y=Math.random()*2-1;continue}
        const k=M*.5,x1=cx+s.x/pz*k*.6,y1=cy+s.y/pz*k*.6,x2=cx+s.x/s.z*k*.6,y2=cy+s.y/s.z*k*.6;
        x.strokeStyle=s.c;x.globalAlpha=Math.min(1,(1-s.z)*1.5);x.lineWidth=s.r*(1.2-s.z)*2;
        x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke();
      }else{ // drifting, twinkling, parallax on scroll
        const px=((s.x+1)/2)*W,py=((((s.y+1)/2)*H-sy*s.z*0.25)%H+H)%H;
        x.globalAlpha=.35+.65*Math.abs(Math.sin(now/900*(0.4+s.z)+s.t));x.fillStyle=s.c;
        x.beginPath();x.arc(px,py,s.r*(0.6+s.z*0.6),0,6.29);x.fill();
      }
    }
    // a few bright stars with diffraction spikes
    if(!warp)for(const b of BIG){const tw=.75+.25*Math.sin(now/700+b.t),py=((b.y*H-sy*.08)%H+H)%H,L=b.r*14*tw;
      const g=x.createRadialGradient(b.x*W,py,0,b.x*W,py,b.r*6);g.addColorStop(0,'rgba(255,255,255,'+tw+')');g.addColorStop(.25,b.c);g.addColorStop(1,'rgba(0,0,0,0)');
      x.globalAlpha=1;x.fillStyle=g;x.beginPath();x.arc(b.x*W,py,b.r*6,0,6.29);x.fill();
      x.strokeStyle=b.c;x.globalAlpha=.55*tw;x.lineWidth=1;x.beginPath();x.moveTo(b.x*W-L,py);x.lineTo(b.x*W+L,py);x.moveTo(b.x*W,py-L);x.lineTo(b.x*W,py+L);x.stroke()}
    // shooting stars
    if(!warp&&Math.random()<0.006)shoot.push({x:Math.random()*W*0.8+W*0.2,y:Math.random()*H*0.4,l:0,v:9+Math.random()*6});
    shoot=shoot.filter(o=>o.l<1);
    for(const o of shoot){o.l+=0.018;o.x-=o.v;o.y+=o.v*0.45;
      const g=x.createLinearGradient(o.x,o.y,o.x+120,o.y-54);g.addColorStop(0,'rgba(255,255,255,'+(1-o.l)+')');g.addColorStop(1,'rgba(140,170,255,0)');
      x.globalAlpha=1;x.strokeStyle=g;x.lineWidth=1.6;x.beginPath();x.moveTo(o.x,o.y);x.lineTo(o.x+120,o.y-54);x.stroke()}
    x.globalAlpha=1;if(!still&&!motionPaused())go()}
  addEventListener('resize',go);addEventListener('motionchange',go);
  go();
  return{setWarp(v){warp=v;if(!v)for(const s of S){s.z=Math.random()}}};
})();
