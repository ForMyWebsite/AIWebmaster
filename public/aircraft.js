// Coordinates in aircraft space: starboard, up, forward. The nominal span is 200.
const planePlans={
  // [nose,tail,body radius,wing stations [span,lead,trail,rise], engine [span,radius,tail], fin [span,sweep,rise], canopy width, livery]
  vector:[116,-56,18,[[9,69,-40,0],[41,30,-47,3],[81,-15,-50,2],[102,-36,-53,6]],[[29,12,-60]],[51,-32,29],10,0],
  prism:[90,-54,14,[[7,49,-42,1],[40,12,-44,2],[73,29,-20,5],[101,40,19,15]],[[37,10,-49]],[0,-31,13],11,1],
  falcon:[129,-64,13,[[7,60,-45,2],[31,38,-49,6],[76,-33,-66,-3],[100,-69,-77,6]],[[20,10,-70]],[33,-51,36],7,2],
  nova:[82,-63,22,[[12,52,-46,0],[34,31,-42,0],[55,28,-43,4],[79,45,-28,13],[99,76,53,15]],[[47,15,-59],[0,10,-67]],[73,-15,15],15,3],
  kestrel:[126,-68,13,[[9,66,-23,1],[28,39,-20,1],[85,-7,-32,0],[99,-18,-32,-2]],[[0,14,-74]],[18,-54,39],8,4],
  wraith:[90,-30,19,[[0,91,-31,0],[22,61,-51,3],[45,30,-35,1],[64,4,-57,0],[101,-44,-51,6]],[[29,8,-48]],[0,0,0],12,5],
  atlas:[88,-66,24,[[7,44,-50,0],[35,37,-54,-1],[57,25,-56,0],[82,16,-35,5],[100,-14,-35,6]],[[35,13,-72],[72,10,-40]],[49,-43,26],16,6],
  solstice:[95,-54,17,[[12,51,-35,0],[41,41,-37,3],[62,24,-32,9],[82,38,-44,6],[99,21,-25,6]],[[70,13,-57],[0,11,-61]],[0,-38,32],12,7]
}
const planePaint={
  arctic:['f5fbff','89a7cf','263d61','205aff','53d9ff'],
  ember:['ffe8cd','fc9853','772134','ed3027','ffb552'],
  ion:['b1f5f5','5eb1b4','123155','11c697','94fff6'],
  aurora:['f5d6ff','bd84eb','3f2879','ae3fff','ff73ce']
}
// Factory paint keeps the standard silver finish, with squadron-specific trim.
const planeTrim={
  prism:['62aac7','164161','0dd7c1','8cfff8'],
  falcon:['a7aecb','622338','ef4930','ffd397'],
  nova:['9e92c9','363167','934ded','f7b2ff'],
  kestrel:['82a8cd','152444','2a6fd3','69d6ff'],
  wraith:['3a4269','171c36','9144ce','ff8aca'],
  atlas:['878e9c','283446','f28e23','ffdf6a'],
  solstice:['87afc4','17445a','06a583','8bffe9']
}
const aircraftMeshes=new Map()
function aircraftMesh(craft,upgraded){
  const key=craft+Number(!!upgraded)
  if(aircraftMeshes.has(key))return aircraftMeshes.get(key)
  const [nose,tail,width,stations,engines,fin,cabin,variant]=planePlans[craft]||planePlans.vector
  const mesh={faces:[],jets:[],tips:[],verts:[]}
  // Material IDs: body/steel/trim/paint/LED, carbon, glass, exhaust, titanium, amber, ceramic, brass.
  const deck=[0,1,0,1,0,2,1,0][variant], base=variant===5?5:2
  const {PI,sin,cos,hypot}=Math
  const sides=[-1,1]
  let module=0
  function face(points,material){
    const [p,q,r]=points
    const a=q.map((n,i)=>n-p[i]),b=r.map((n,i)=>n-p[i])
    const N=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
    const length=hypot(...N)
    if(length<.0001)return
    const normal=N.map(n=>n/length)
    mesh.faces.push({points,material,module,normal})
    for(let i=2;i<points.length;i++){
      for(const v of [p,points[i-1],points[i]])mesh.verts.push(...v,...normal,material,module)
    }
  }
  // A sequence of elliptical sections forms a closed, tapered hull or nacelle.
  function tube(x,profile,segments=10){
    let previous
    for(const [z,r,h,y,mat] of profile){
      const next=Array.from({length:segments},(_,i)=>{
        const a=(i+.5)*PI*2/segments
        return [x+sin(a)*r,y+cos(a)*h,z]
      })
      if(previous){
        for(let i=0;i<segments;i++){
          const j=(i+1)%segments
          face([previous[i],previous[j],next[j],next[i]],Array.isArray(mat)?mat[i%mat.length]:mat)
        }
      }else face(next,mat)
      previous=next
    }
    face(previous,profile.at(-1)[4])
  }
  // Extrude a panel in any direction. The opposite face is inset.
  function slab(points,delta,top,side=2,bottom=side){
    const inset=points.map(v=>v.map((n,j)=>n+delta[j]))
    face(points,top)
    face(inset,bottom)
    points.forEach((a,i)=>{
      const j=(i+1)%points.length
      face([a,points[j],inset[j],inset[i]],side)
    })
  }
  function block(x,y,z,dx,dy,dz,m,side=2){
    slab([[x-dx,y+dy,z+dz],[x+dx,y+dy,z+dz],[x+dx,y+dy,z-dz],[x-dx,y+dy,z-dz]],[0,-dy*2,0],m,side)
  }
  const skin=[deck,1,base,base,5,5,base,base,1,deck]
  tube(0,[
    [nose,.65,.8,0,8],[nose*.77,width*.36,5,1,deck],[nose*.61,width*.52,7,2,1],
    [nose*.57,width*.56,7.6,2,3],[nose*.27,width*.82,11,3,skin],
    [3,width,14,3,skin],[-24,width,12,3,skin],[tail+6,width*.69,9,3,skin],[tail,width*.55,6,2,2]
  ])
  // Smoked canopy with metallic cross bows.
  const cockpitTop=[26,29,22,32,27,23,28,25][variant]
  tube(0,[[nose*.69,1,1,7,2],[nose*.45,cabin*.83,8,12,6],
    [nose*.33,cabin,11,14,6],[nose*.32,cabin,11,14,8],
    [nose*.2,cabin,cockpitTop-15,15,6],[4,cabin*.82,8,14,6],[-7,cabin*.65,4,13,2]],variant===5||variant===6?6:12)
  for(let j=0;j<5;j++)block(0,17.5-.19*j,-10-j*2.7,5.2-j*.5,.58,.65,j===0?4:5)
  for(const d of sides){
    // Chordwise metal panels, inset vents, trim stripes and wing control surfaces.
    const at=(i,f,c,rise=0)=>{
      const a=stations[i], b=stations[i+1]
      const span=a[0]+(b[0]-a[0])*f
      const lead=a[1]+(b[1]-a[1])*f
      const trail=a[2]+(b[2]-a[2])*f
      return [span*d,a[3]+(b[3]-a[3])*f+rise,lead+(trail-lead)*c]
    }
    const last=stations.length-2
    for(let i=0;i<=last;i++){
      const patch=(l,r,front,back,h=0)=>[at(i,l,front,h),at(i,r,front,h),at(i,r,back,h),at(i,l,back,h)]
      const thick=variant===6?7:3.8
      slab(patch(0,1,0,1),[0,-thick,0],i===last?3:deck,base)
      face(patch(0,1,0,.052,.13),8)
      face(patch(.04,.95,.1,.125,.22),base)
      face(patch(.06,.94,.76,.95,.22),base)
      face(patch(.072,.93,.78,.926,.39),i===last?3:1)
      face(patch(.02,.06,.16,.74,.24),base)
      face(patch(.11,.95,.16,.27,.25),i===last?4:3)
      if(i===1){
        for(let k=0;k<5;k++)face(patch(.22+k*.058,.253+k*.058,.43,.66,.48),base)
      }
    }
    const tip=at(last,1,.72,1.1)
    mesh.tips.push(tip)
    const tx=tip[0],ty=tip[1],tz=tip[2]
    tube(tx,[[tz+11,.6,.5,ty,8],[tz+5,2,2,ty,base],[tz-7,2,2,ty,3],[tz-8,2,2,ty,4]],6)
    if(fin[2]&&(fin[0]||d===1)){
      const [sx,z,h]=fin,x=sx*d
      const y=fin[0]?2:11
      const rib=(r,horizontal)=>[x+d*r*h*.52,y+r*h,z+horizontal+r*(variant===7?16:-21)]
      const quad=(a,b,l,r)=>[rib(a,l),rib(b,l),rib(b,r),rib(a,r)]
      slab(quad(0,1,14,-6),[-d*3,0,0],base,8,base)
      for(const off of [.27,-3.27]){
        face(quad(.22,.88,13,-4).map(([x,y,z])=>[x+off*d,y,z]),3)
        face(quad(.69,.78,13,-4).map(([x,y,z])=>[x+(off+Math.sign(off)*.3)*d,y,z]),4)
      }
    }
    if([1,2,4].includes(variant)){
      const z=variant===4?-27:53
      slab([[d*7,5,z+17],[d*46,4,z-13],[d*48,4,z-21],[d*7,5,z-10]],[0,-3,0],deck,3)
      face([[d*37,4.4,z-8],[d*46,4.4,z-13],[d*48,4.4,z-21],[d*41,4.4,z-19]],3)
    }
    if(variant===7){
      // Outboard cryogenic tanks and deep-space sensor booms.
      tube(d*85,[[68,1,1,6,8],[49,6,6,6,8],[45,6,6,6,3],[-27,7,7,6,deck],[-52,3,4,6,2]],8)
      tube(d*67,[[95,1,1,5,4],[70,1,1,5,8],[38,4,5,5,2]],6)
    }
    if(variant===6){
      for(let k=0;k<4;k++)block(d*53,9-k*.5,18-13*k,7,4,5,8,2)
      block(d*28,8,47,7,6,17,2,1)
      block(d*28,10,65,5,1,1,4,4)
    }
    if(variant===3){
      tube(d*72,[[62,2,2,7,8],[41,7,7,7,deck],[33,7,7,7,3],[27,7,7,7,4],[-22,8,8,7,base]],10)
    }
    for(const [span,r,z] of engines){
      if(!span&&d<0)continue
      const x=span*d,y=span?5:0
      const shell=[3,base,1,5,5,5,5,1,base,3]
      const section=(at,scale,material)=>[z+at,r*scale,r*scale,y,material]
      tube(x,[section(7*r,.52,5),section(7*r-2,.63,8),section(4.75*r,.95,skin[1]),
        section(3.2*r,1.04,shell),section(2.9*r,1.04,3),section(1.7*r,1,shell),
        section(1.5*r,1,8),section(.5*r,.86,5),section(0,.86,8),
        section(-2,.78,5),section(-3,.65,7),section(-3.6,.44,10)],10)
      for(let j=0;j<4;j++)block(x,y+r+.7,z+2*r+j*2,3.2,.74,.56,j===3?4:5)
      mesh.jets.push([x,y,z-4,r])
    }
    if(upgraded){
      const z=stations[1][2]
      const x=d*61
      tube(x,[[z+52,2,2,9,8],[z+34,6,5,9,3],[z+9,7,6,9,base],[z,5,5,9,8],[z-1,4,3,9,4]],8)
      mesh.jets.push([x,9,z-2,5])
    }
    // Deployable hardware is baked in its open position. Module IDs drive
    // retraction in model space, so every piece follows the wing during a roll.
    module=1
    for(let j=0;j<3;j++){
      const x=d*(13+j*18),z=-21-j*4,y=23-j*3
      slab([[x-d*9,y,z+22],[x+d*6,y-1,z+13],[x+d*7,y-1,z-7],[x-d*7,y,z-17]],[0,-7,0],8,2)
      face([[x-5,y+1,z],[x+5,y+1,z],[x+5,y+1,z-3],[x-5,y+1,z-3]],4)
    }
    module=2
    slab([[d*41,7,-17],[d*83,27,-5],[d*85,27,-22],[d*47,7,-39]],[0,-5,0],8,5)
    const mx=d*84
    tube(mx,[[9,7,7,26,11],[5,9,9,26,2],[-29,10,10,26,2],[-35,9,9,26,11],[-36,6,6,26,9]],8)
    for(let j=0;j<4;j++){
      const z=-1-j*7
      tube(mx,[[z,11,11,26,11],[z-3,11,11,26,9]],8)
    }
    module=3
    block(d*13,27,-26,5,7,10,11,5)
    block(d*13,27,-37,3,5,1,9,9)
    module=4
    block(d*29,22,-1,2,12,3,8,2)
    block(d*29,34,0,9,3,5,2,8)
    block(d*29,34,-6,8,1,1,4,4)
    module=5
    for(let j=0;j<3;j++)block(d*(54+7*j),16-j*2,-10,2,4,16-j*2,12,8)
    module=0
  }
  mesh.data=new Float32Array(mesh.verts)
  delete mesh.verts
  aircraftMeshes.set(key,mesh)
  return mesh
}

// One optional offscreen depth buffer serves every hull and thumbnail. No
// context, texture, animation timer or event listener is allocated per card.
let aircraftSurface
function buildAircraftSurface(){
  const layer=document.createElement('canvas')
  const gl=layer.getContext('webgl2',{antialias:true,alpha:true,depth:true,powerPreference:'low-power'})
  if(!gl)return null
  const program=gl.createProgram()
  const shader=(type,src)=>{
    const sh=gl.createShader(type)
    gl.shaderSource(sh,src)
    gl.compileShader(sh)
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
    gl.attachShader(program,sh)
    gl.deleteShader(sh)
  }
  shader(gl.VERTEX_SHADER,`#version 300 es
    precision highp float;
    layout(location=0) in vec3 position;
    layout(location=1) in vec3 normal;
    layout(location=2) in vec2 part;
    uniform mat3 view;
    uniform float depthScale;
    uniform float deployment[6];
    out vec3 n;
    out vec3 world;
    flat out int material;
    void main(){
      float deploymentValue=deployment[int(part.y)];
      vec3 p=position;
      p.x*=.56+deploymentValue*.44;
      p.y*=deploymentValue;
      p.z-=10.*(1.-deploymentValue);
      n=view*normal;
      world=p;
      material=int(part.x);
      vec3 camera=view*p;
      float w=1.+depthScale*camera.z;
      gl_Position=deploymentValue<.04?vec4(2.,2.,2.,1.):vec4(camera.xy/146.,camera.z/185.,w);
    }`)
  shader(gl.FRAGMENT_SHADER,`#version 300 es
    precision highp float;
    uniform vec3 palette[13];
    uniform float impact;
    uniform float pass;
    in vec3 n;
    in vec3 world;
    flat in int material;
    out vec4 pixel;
    void main(){
      vec3 normal=normalize(n);
      if(normal.z>0.)normal=-normal;
      vec3 L=normalize(vec3(-.53,.72,-.46));
      float sun=max(0.,dot(normal,L));
      float rim=pow(clamp(1.+normal.z,0.,1.),3.);
      float spec=pow(max(0.,dot(normal,normalize(L+vec3(0.,0.,-1.)))),26.);
      vec3 base=palette[material];
      vec3 color=base*(.60+.51*sun+.09*normal.y)+vec3(.12,.23,.43)*rim+spec*.42;
      vec3 reflection=reflect(vec3(0.,0.,1.),normal);
      float horizon=reflection.y+.045*cos(world.x*.24+world.z*.12);
      float glint=pow(max(0.,1.-abs(horizon-.14)),12.);
      if(material==6){
        // Reflect the runway sky and skyline on the smoked canopy.
        color=mix(vec3(.016,.045,.11),vec3(.08,.29,.59)+.27*palette[4],smoothstep(-.18,.65,horizon));
        color+=vec3(.55,.9,1.)*(glint*.61+rim*.52+spec);
      }else if(material==4||material==7||material==9||material==10||material==12){
        color=base;
      }else{
        color+=glint*.13;
        // Fine brushed alloy, vent bands and panel seams in local coordinates.
        float grain=fract(sin(dot(floor(world*vec3(.9,.8,2.)),vec3(1.37,17.71,28.61)))*4137.);
        color*=.982+grain*.042;
        float seam=abs(fract((world.z+.042*abs(world.x))/17.)-.5);
        if(material==8)color*=.78+.18*abs(cos(world.z*1.3))+.16*glint;
        if(material<4&&seam<.014)color*=.74;
      }
      color+=vec3(.21,.46,.9)*pass*(rim+.24);
      color=mix(color,vec3(1.,.32,.14),impact*.46);
      pixel=vec4(color,1.);
    }`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  gl.enable(gl.DEPTH_TEST)
  gl.depthFunc(gl.LEQUAL)
  const names=['view','depthScale','palette[0]','impact','pass','deployment[0]']
  const uniforms=names.map(name=>gl.getUniformLocation(program,name))
  const buffer=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  for(let i=0;i<3;i++){
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i,i===2?2:3,gl.FLOAT,false,32,i*12)
  }
  let lastMesh
  return (mesh,view,colors,depth,fx,s,resolution)=>{
    if(gl.isContextLost())return null
    if(layer.width!==resolution){
      layer.width=layer.height=resolution
      gl.viewport(0,0,resolution,resolution)
    }
    if(mesh!==lastMesh){
      gl.bufferData(gl.ARRAY_BUFFER,mesh.data,gl.DYNAMIC_DRAW)
      lastMesh=mesh
    }
    gl.uniformMatrix3fv(uniforms[0],false,view)
    gl.uniform1f(uniforms[1],depth)
    gl.uniform3fv(uniforms[2],colors)
    gl.uniform1f(uniforms[3],s.impact||0)
    gl.uniform1f(uniforms[4],s.pass||0)
    gl.uniform1fv(uniforms[5],fx)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES,0,mesh.data.length/8)
    return layer
  }
}

// Use the very same mesh and perspective when hardware rendering is unavailable.
function paintPlaneFallback(g,mesh,view,colors,project,fx){
  const faces=[]
  for(const {points,normal,material,module} of mesh.faces){
    const k=fx[module]
    if(k<.04)continue
    const p=points.map(([x,y,z])=>project(x*(.56+.44*k),y*k,z-(1-k)*10))
    const [a,b,c]=normal
    const diffuse=Math.abs(a*view[1]+b*view[4]+c*view[7])
    const power=material===4||material>=7?1:.54+.56*diffuse
    const color=colors.slice(material*3,material*3+3).map(v=>Math.round(v*power*255))
    const z=p.reduce((sum,v)=>sum+v[2],0)/p.length
    faces.push({p,z,color:'rgb('+color.join(',')+')'})
  }
  faces.sort((a,b)=>b.z-a.z)
  g.lineWidth=.5
  for(const face of faces){
    g.beginPath()
    for(const [x,y] of face.p)g.lineTo(x,y)
    g.closePath()
    g.fillStyle=g.strokeStyle=face.color
    g.fill()
    g.stroke()
  }
}

// Rear chase, orbiting showcase and the small garage views share the same camera math.
export function drawAircraft(g,x,y,size,s,t,showcase=false){
  if(size<1)return
  const {cos,sin,PI,abs,max,min,hypot}=Math
  const thumb=s.mode==='thumbnail'
  const turn=s.turn??max(-1,min(1,(s.lane??1)-(s.ship??1)))
  const impact=s.impact||0,pass=s.pass||0
  const mesh=aircraftMesh(s.craft||'vector',s.upgraded)
  const amounts=['shield','magnet','double','assist','slow'].map(key=>s.fx?.[key]??(s.powers?.[key]?1:0))
  const fx=[1,...amounts], [,shield,magnet,double,assist,slow]=fx
  const jet=double>.5?'#ffae23':s.trail==='rose'?'#ff399d':s.trail==='gold'?'#ff9632':'#1ca5ff'
  const paint=planePaint[s.skin]||planePaint.arctic
  const trim=planeTrim[s.craft]
  const finish=paint===planePaint.arctic&&trim?[paint[0],...trim]:paint
  const colors=[...finish,'0d182e','0b456f',jet.slice(1),'a5b6cd','ffc24b','f6ffff','cb6422','bf80ff'].flatMap(hex=>
    [0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255))
  if(s.reduced||thumb)t=0
  const jitter=s.reduced||thumb?0:sin(t*2.7)*.016
  const bank=showcase?.08+.046*sin(t*.7):turn*.58+impact*.1*sin(t*47)
  const yaw=showcase?-.81+.105*sin(t*.42)+(s.spin||0):turn*.285
  const pitch=showcase?(thumb?.65:.48+.062*cos(t*.51)):.535+pass*.15-.045*impact
  const ca=cos(yaw),sa=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(bank),sr=sin(bank)
  const view=[
    cr*ca,-sr*cp-cr*sa*sp,sr*sp-cr*sa*cp,
    sr*ca,cr*cp-sr*sa*sp,-cr*sp-sr*sa*cp,
    sa,ca*sp,ca*cp
  ]
  const depth=showcase?.00136:.0019
  const project=(a,b,c)=>{
    const z=view[2]*a+view[5]*b+view[8]*c
    const k=1/(1+z*depth)
    return [(view[0]*a+view[3]*b+view[6]*c)*k,-(view[1]*a+view[4]*b+view[7]*c)*k,z]
  }
  const glow=(cx,cy,r,fill,sy=1)=>{
    g.save();g.translate(cx,cy);g.scale(1,sy)
    const gradient=g.createRadialGradient(0,0,0,0,0,r)
    gradient.addColorStop(0,fill)
    gradient.addColorStop(1,fill.slice(0,7)+'00')
    g.fillStyle=gradient;g.fillRect(-r,-r,2*r,2*r);g.restore()
  }
  const stroke=(points,c,width)=>{
    g.beginPath()
    for(const [x,y] of points)g.lineTo(x,y)
    g.strokeStyle=c
    g.lineWidth=width
    g.stroke()
  }
  const lamp=(p,c,r)=>{
    const [a,b]=p
    glow(a,b,r*3,c)
    glow(a,b,r*6,c+'b0',.07)
    g.beginPath();g.ellipse(a,b,r*.54,r*.27,0,0,PI*2)
    g.fillStyle='#f1ffff';g.fill()
  }
  g.save()
  g.translate(x,y+size*jitter)
  g.scale(size/100,size/100)
  g.lineJoin='round'
  glow(0,53,112,'#03081ddb',.244)
  glow(0,0,144,'#417dff55',.6)

  // Projects each nozzle along its own engine axis. Draw plumes behind the hull.
  for(const [a,b,c,r] of mesh.jets){
    const start=project(a,b,c)
    const [endX,endY]=project(a,b,c-45)
    const dx=endX-start[0],dy=endY-start[1]
    const length=(thumb?25:showcase?113:130+min(80,30*(s.speed||1))+pass*38)*(1+sin(t*49)*.054)
    g.save()
    g.translate(start[0],start[1]);g.rotate(Math.atan2(-dx,dy))
    const flame=g.createLinearGradient(0,0,0,length)
    flame.addColorStop(0,'#ffffff')
    flame.addColorStop(.09,jet)
    flame.addColorStop(.54,jet+'93')
    flame.addColorStop(1,jet+'00')
    g.globalCompositeOperation='lighter'
    glow(0,length*.32,r*2.45,jet+'88',length/(r*4.2))
    g.beginPath();g.moveTo(-r*.71,0);g.lineTo(r*.71,0);g.lineTo(.15*r,length);g.lineTo(-.15*r,length)
    g.fillStyle=flame;g.fill()
    const core=g.createLinearGradient(0,0,0,length*.68)
    core.addColorStop(0,'#ffffff');core.addColorStop(1,jet+'00')
    g.fillStyle=core
    g.beginPath();g.moveTo(-r*.5,0);g.lineTo(r*.5,0);g.lineTo(0,length*.72);g.fill()
    if(!thumb)for(let i=0;i<6;i++){
      const u=(t*1.7+i/6)%1
      g.fillStyle=jet+'8c'
      g.fillRect((i%2?1:-1)*r*(1+u*.75),length*u,1.2,4)
    }
    g.restore()
  }
  if(!showcase){
    for(const q of mesh.tips){
      const [ax,ay]=project(...q)
      const color=slow>.4?'#c89bff':'#8becff'
      const end=ay+70+abs(turn)*44
      const grad=g.createLinearGradient(ax,ay,ax,end)
      grad.addColorStop(0,color+'ba')
      grad.addColorStop(1,color+'00')
      g.beginPath();g.moveTo(ax,ay);g.quadraticCurveTo(ax-4*turn,ay+36,ax-turn*70,end)
      g.strokeStyle=grad;g.lineWidth=1+abs(turn)*2.2;g.stroke()
    }
  }

  if(aircraftSurface===undefined){
    try{aircraftSurface=buildAircraftSurface()}catch{aircraftSurface=null}
  }
  const resolution=thumb?160:size<=75?256:size<168?448:768
  const surface=aircraftSurface?.(mesh,view,colors,depth,fx,s,resolution)
  if(surface)g.drawImage(surface,-146,-146,292,292)
  else paintPlaneFallback(g,mesh,view,colors,project,fx)
  if(ca>.16){
    for(const [a,b,c,r] of mesh.jets)lamp(project(a,b,c),jet,r*.74)
  }
  for(const p of mesh.tips)lamp(project(...p),p[0]<0?'#ff3759':'#57f9fb',3.8)
  if(shield>0||(s.shieldHit||0)>0)aircraftDome(g,project,t,shield,s.shieldHit||0,glow,stroke)
  if(magnet>.05){
    for(const d of [-1,1]){
      const point=project(d*84*(.56+.44*magnet),26*magnet,-36)
      lamp(point,'#ff982c',7*magnet)
      // Amber lines curve back to the two deployed pole pieces.
      for(let k=0;k<3;k++){
        const a=(t*1.03+k/3)%1
        const r=70*(1-a)*magnet
        const arc=Array.from({length:17},(_,j)=>{
          const u=j/16*PI*2
          return project(d*(84+r*sin(u)),26*magnet+r*.28*cos(u),-20+r*cos(u))
        })
        stroke(arc,'rgba(255,161,48,'+(.61*a*magnet)+')',1.55)
      }
    }
  }
  if(assist>.05){
    for(const d of [-1,1]){
      const p=project(d*29,34*assist,-6)
      lamp(p,'#45fffb',5*assist)
      const end=project(d*29+31*sin(4*t),28,120)
      const grad=g.createLinearGradient(p[0],p[1],end[0],end[1])
      grad.addColorStop(0,'#43eaff8c');grad.addColorStop(1,'#8af3ff00')
      g.fillStyle=grad;g.beginPath();g.moveTo(...p);g.lineTo(end[0]-31,end[1]);g.lineTo(end[0]+31,end[1]);g.fill()
    }
  }
  if(double>.05){
    const [a,b]=project(0,42,-35)
    glow(a,b,33*double,'#ff8b26bb')
    g.fillStyle='#ffec98'
    g.font='italic 800 '+(19+2*sin(t*8))+'px Arial'
    g.textAlign='center';g.fillText('2×',a,b)
  }
  if(slow>.05){
    for(const d of [-1,1])for(let j=0;j<3;j++){
      const z=project(d*(54+7*j),16*slow,-26)
      lamp(z,'#c79cff',5*slow)
      stroke([z,project(d*(54+7*j),20,-86+4*j)],'#e6b7ffaf',1.35)
    }
  }
  g.restore()
}

// Project a staggered honeycomb onto the visible hemisphere of the shield.
function aircraftDome(g,project,t,shield,hit,glow,stroke){
  const strength=Math.max(shield,hit)
  const r=115*(.52+.48*strength+.1*hit)
  const hue=hit>.1?'#f9fcff':'#7cedff'
  g.save()
  g.globalAlpha*=strength
  g.scale(1,.82)
  const field=g.createRadialGradient(0,0,r*.32,0,0,r)
  field.addColorStop(0,'#57d7ff06');field.addColorStop(.83,'#42c7ff2c');field.addColorStop(1,'#97efffa3')
  g.fillStyle=field;g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.fill()
  g.strokeStyle=hue;g.lineWidth=1.45;g.stroke();g.clip()
  const q=13
  for(let j=-5;j<=5;j++){
    const b=j*1.5*q
    for(let i=-5;i<=5;i++){
      const a=(i+(j&1)*.5)*1.732*q
      const f=(a*a+b*b)/(r*r)
      if(f>1.3)continue
      const projected=[]
      let face=0
      for(let k=0;k<=6;k++){
        const theta=k*Math.PI/3
        const x=a+q*Math.sin(theta),y=b+q*Math.cos(theta)
        const z=Math.sqrt(Math.max(0,1-(x*x+y*y)/(r*r)))
        const u=project(x,y,-z*r)
        const depth=Math.min(0,u[2])
        const scale=1+depth*.19/r
        projected.push([u[0]*scale,u[1]*scale])
        face+=depth
      }
      if(face>=0)continue
      const glint=Math.pow(.5+.5*Math.cos(i*.46+j*.23+2*t),7)
      stroke(projected,'rgba(170,248,255,'+(.11+.35*glint+.24*hit)+')',1.15)
    }
  }
  if(hit>.015){
    for(let i=0;i<3;i++){
      const rip=(1-hit)*144+15*i
      g.beginPath();g.arc(-30,-65,rip,0,Math.PI*2);g.strokeStyle='rgba(208,253,255,'+hit+')'
      g.lineWidth=3;g.stroke()
    }
    glow(-30,-65,72,'#edffffca')
  }
  g.restore()
}
