// Procedural cable study. Axial lengths share a single origin, with independent collars.
window.makeCable = function makeCable(host,lost){
 const T=window.THREE, renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
 const canvas=renderer.domElement;
 canvas.setAttribute('aria-hidden','true');
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,3,-3,.1,90);
 camera.position.z=20;
 const axis=new T.Group(), reel=new T.Group();
 axis.position.set(1.64,.78,0);
 axis.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(-.753,-.43,.52).normalize());
 scene.add(axis);axis.add(reel);
 const depth={value:1};
 const parts=[],materials=new Set(),geos=new Set();
 function finish(base,shine,spec,grain){
  // Narrow studio strips, copper reflection, diffuse fill and teal rim.
  const m=new T.ShaderMaterial({
   uniforms:{depth,tone:{value:new T.Vector3(...base)},shine:{value:shine},spec:{value:spec},grain:{value:grain}},
   vertexShader:`varying vec3 N; varying vec3 pos;
    void main(){N=normalize(normalMatrix*normal);pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 N;varying vec3 pos;uniform vec3 tone;uniform float shine,spec,grain,depth;
    float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
    void main(){
     vec3 n=normalize(N);float stip=hash(floor(pos.xy*370.+pos.z*91.))-.5;
     float br=hash(vec2(floor(pos.z*260.),1.))-.5;
     vec3 l=normalize(vec3(-.36,.87,.71));
     float k=clamp(dot(l,n)*.63+.52,.0,1.);
     vec3 r=reflect(vec3(0,0,-1),n);
     float a=dot(r,normalize(vec3(-.6,.85,-.3)));
     float strip=pow(max(0.,1.-abs(r.y*.73-r.x*.4-.47)),shine);
     float rim=pow(1.-abs(n.z),3.);
     float band=pow(max(0.,1.-abs(r.y*.7-r.x*.45+.7)),16.);
     float u=r.y*.83-r.x*.55;
     float key=exp(-pow(abs(u-.56)*5.,2.));
     float edge=exp(-pow(abs(u-.69)*29.,2.));
     float back=exp(-pow(abs(u+.79)*7.,2.));
     float metal=step(.8,spec);
     float jacket=step(.5,grain);
     float raw=hash(floor(pos.xy*130.+pos.z*67.))-.5;
     float brushing=hash(vec2(floor(pos.z*178.),floor(atan(pos.y,pos.x)*11.)))-.5;
     vec3 col=tone*(.075+.81*k*k);
     col+=spec*(tone*(.65*key+.36*back+.42*strip)+vec3(1.,.89,.72)*(.43*key+.48*edge+.19*band));
     col+=vec3(.08,.75,.7)*(rim*(.24+.64*k)+.12*band);
     // Secondary copper softbox and narrow glancing highlight.
     if(spec>.9 && spec<1.)col+=vec3(.23,.098,.031)*exp(-abs(u+.48)*14.);
     col+=vec3(.085,.16,.15)*rim*key;
     col*=1.+grain*(stip+raw*.7)+metal*(.23*brushing+.09*br);
     float span=spec>1.05?1.84:spec>.9?1.40:spec<.23?.8:.57;
     float ao=smoothstep(.0,.38,pos.z+span*depth);
     if(jacket<.5 && spec<1.2 && tone.g<.93)col*=.42+.58*ao;
     if(jacket>.5)col+=.024*vec3(sin(240.*pos.z)*cos(90.*atan(pos.y,pos.x)));
     col=col/(1.+max(max(col.r,col.g),col.b)*.18);
     if(tone.g>.93)col=mix(col,vec3(.13,1.,.87),.45);
     gl_FragColor=vec4(col,1.);
    }`
  });materials.add(m);return m
 }
 const rubber=finish([.085,.104,.1],10,.24,.59),steel=finish([.53,.51,.46],9,1.1,.19),
 cream=finish([.96,.88,.72],14,.22,.1),copper=finish([.89,.43,.135],7,.95,.26),
 black=finish([.09,.13,.13],12,.21,.24),glass=finish([.11,.94,.85],8,.68,.1);
 function mesh(g,m,parent=reel){
  geos.add(g);const obj=new T.Mesh(g,m);parent.add(obj);return obj
 }
 function segment(r,m,length){
  // Revolve a rounded shoulder and recessed end face.
  const lip=r*.045;
  const profile=[[.001,-9],[r,-9],[r,-lip*2],[r,-lip],[r-lip*.28,-lip*.28],[r-lip,0],[r-lip*1.5,0],[r-lip*2,-lip*.38],[.001,-lip*.38]];
  const g=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),80);
  g.rotateX(Math.PI/2);
  const part=mesh(g,m);parts.push([part,length]);return part
 }
 const sleeve=segment(1.68,rubber,0);
 for(let i=0;i<6;i++){const ring=mesh(new T.TorusGeometry(1.675,.017,6,80),black,sleeve);ring.position.z=-.14-i*.88}
 segment(1.39,black,1.77);
 const armor=new T.Group();reel.add(armor);parts.push([armor,1.84]);
 const strand=new T.CylinderGeometry(.122,.122,5,12,10);strand.rotateX(Math.PI/2);strand.translate(0,0,-2.5);
 const av=strand.attributes.position;
 for(let i=0;i<av.count;i++){const z=av.getZ(i);av.setXY(i,av.getX(i)+1.308*Math.cos(z*.16),av.getY(i)+1.308*Math.sin(z*.16))}
 strand.computeVertexNormals();
 for(let i=0;i<33;i++)mesh(strand,steel,armor).rotation.z=i*Math.PI*2/33;
 segment(1.18,cream,2.64);segment(.86,copper,4.04);segment(.57,black,4.61);
 const bundle=new T.Group();reel.add(bundle);parts.push([bundle,4.62]);
 const tip=new T.SphereGeometry(.031,8,6);
 const light=new T.MeshBasicMaterial({color:0xb7fff0});materials.add(light);
 for(let j=0;j<16;j++){
  const a=j*2.4, r=.31*Math.sqrt(j/16),x=r*Math.cos(a),y=r*Math.sin(a);
  const point=new T.Vector3(x*1.52,y*1.54,1.81+.38*Math.sin(j*1.8));
  const path=new T.CatmullRomCurve3([new T.Vector3(x,y,0),new T.Vector3(x*.93,y*.93,.71),new T.Vector3(x*1.13,y*1.13,1.2),point]);
  mesh(new T.TubeGeometry(path,14,.013,5,false),glass,bundle);
  mesh(tip,light,bundle).position.copy(point)
 }
 // Reduce the working buffer during sustained input, restore full detail at rest.
 let settle=0, moving=false,prev=-1000;
 function budget(low){
  const w=host.clientWidth,h=host.clientHeight;
  if(!w||!h)return;
  const ratio=Math.min(devicePixelRatio,1.5,Math.sqrt((low?164000:1150000)/(w*h)));
  renderer.setDrawingBufferSize(w,h,ratio);
 }
 function interact(){
  const now=performance.now();
  if(now-prev<110&&host.clientWidth>520){
   if(!moving){moving=true;budget(true)}
   clearTimeout(settle);
   settle=setTimeout(()=>{if(!alive)return;moving=false;budget(false);schedule()},160)
  }
  prev=now;
 }
 let frame=0,visible=true,alive=true,last=1,drag=null;
 function schedule(){if(alive&&visible&&!document.hidden&&!frame)frame=requestAnimationFrame(()=>{frame=0;if(visible&&alive)renderer.render(scene,camera)})}
 function set(t){
  interact();last=t;depth.value=t;
  for(const [part,len] of parts){part.position.z=3.65*(1-t)+len*t-(len&&t<.04?.055*(1-t/.04):0);part.visible=!len||t>.001}
  bundle.scale.z=Math.max(.001,t);schedule()
 }
 function resize(){
  const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
  budget(moving);
  const wide=Math.max(4.85,3.02*w/h);camera.left=-wide;camera.right=wide;camera.top=wide*h/w;camera.bottom=-camera.top;camera.updateProjectionMatrix();schedule()
 }
 const ro=new ResizeObserver(resize);ro.observe(host);
 const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()});io.observe(host);
 function onLoss(e){if(alive){e.preventDefault();lost()}}
 canvas.addEventListener('webglcontextlost',onLoss);
 document.addEventListener('visibilitychange',schedule);
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,angle:reel.rotation.z}};
 canvas.onpointermove=e=>{if(!drag)return;interact();const dx=(e.clientX-drag.x)/host.clientWidth;reel.rotation.z=drag.angle+dx*4;axis.rotation.y=Math.max(-.21,Math.min(.21,dx*.6))+initial; schedule()};
 const initial=axis.rotation.y;
 canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null};
 host.append(canvas);resize();set(last);
 return {set,rotate(delta){reel.rotation.z+=delta;schedule()},dispose(){
  alive=false;clearTimeout(settle);cancelAnimationFrame(frame);ro.disconnect();io.disconnect();document.removeEventListener('visibilitychange',schedule);
  canvas.removeEventListener('webglcontextlost',onLoss);canvas.remove();geos.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());renderer.dispose();renderer.forceContextLoss()
 }}
}
