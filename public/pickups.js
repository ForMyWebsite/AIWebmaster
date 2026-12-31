// Positions and size are supplied by the runway camera. Only the local mesh
// rotates. Its origin stays at the centre of the lane's collision volume.
export function paintPickup(g,item,x,y,r,t,approach,brush){
  if(!(r>0))return
  const {poly,grad,line,oval}=brush
  const {depth,ground,aligned,next,magnetic}=approach
  const box=item.type==='box',hazard=item.type==='hazard'
  const accent=box?'#ffbc37':hazard?'#ff354b':'#38fcff'
  const {PI,sin,cos,abs,max,min}=Math
  const mix=(u,v,k)=>u+(v-u)*k
  const lightColor=(a,b,k)=>'rgb('+mix(a[0],b[0],k)+','+mix(a[1],b[1],k)+','+mix(a[2],b[2],k)+')'
  const time=t+(item.at||0)*4
  const ink=max(.028,.85/r)
  const detail=r>=15
  const intensity=aligned||magnetic
  const foot=(ground-y)/r

  function bloom(u,v,a,b,color){
    g.save()
    g.translate(u,v)
    g.scale(a,b)
    const glow=g.createRadialGradient(0,0,0,0,0,1)
    glow.addColorStop(0,color)
    glow.addColorStop(1,color.slice(0,7)+'00')
    g.fillStyle=glow
    g.fillRect(-1,-1,2,2)
    g.restore()
  }
  g.save()
  g.translate(x,y)
  g.scale(r,r)
  g.lineJoin='round'
  g.lineCap='round'
  // The projected contact patch stays on the deck as the object rotates.
  const ry=.09+depth*.125
  oval(0,foot+.04,1.06,ry*1.3,'#01061998')
  bloom(0,foot,1.35,ry*2.4,accent+(intensity?'d8':'91'))
  oval(0,foot,.86,ry,'#04152eab',accent+(next?'f2':'88'),ink)
  if(next&&detail)oval(0,foot,.61,ry*.77,accent+'56')
  bloom(0,0,1.65,1.65,accent+(next?'ab':'72'))

  // A common object-space camera uses a steeper view as the plane closes in.
  const pitch=.18+.14*depth,cp=cos(pitch),sp=sin(pitch)
  const project=(u,v,z)=>[u,v*cp+z*sp]
  if(box){
    const yaw=time*.88+.19,edge=.78
    const corners=Array.from({length:4},(_,i)=>{
      const a=yaw+i*PI/2
      const u=edge*(cos(a)-sin(a)),z=edge*(sin(a)+cos(a))
      return {top:project(u,-edge,z),bottom:project(u,edge,z),z}
    })
    const lid=corners.map(c=>c.top)
    poly(lid,grad(-.9,-.8,.7,-.7,'#ffd33a','#fffad3','#ffca66'),'#fff3ae',ink)
    if(detail){
      const recess=lid.map(([u,v])=>[u*.7,v*.7-edge*cp*.3])
      poly(recess,'#ed9927','#ffdc67',.035)
      line([recess[0],recess[1],recess[2]],'#985000',.04)
    }
    for(let i=0;i<4;i++){
      const a=corners[i],b=corners[(i+1)%4]
      if(a.z+b.z<=0)continue
      const [u,v]=b.top,du=a.top[0]-u,dv=a.top[1]-v
      const light=.5-.5*cos(yaw+i*PI/2)
      const gold=lightColor([192,102,16],[255,175,12],light)
      const base=lightColor([128,48,6],[203,87,12],light)
      const deep=lightColor([87,28,12],[159,54,2],light)
      const face=[a.top,b.top,b.bottom,a.bottom]
      poly(face,grad(u,v,u,v+edge*2,gold,base,deep),'#ffdb63',ink*1.65)
      if(du<.16)continue
      // The mark and its recessed rim share the face's exact projected axes.
      g.save()
      g.transform(du/2,dv/2,0,edge*cp,u+du/2,v+dv/2+edge*cp)
      if(detail){
        poly([[-.83,-.56],[-.56,-.83],[.56,-.83],[.83,-.56],[.83,.56],[.56,.83],[-.56,.83],[-.83,.56]],
          '#57200d46','#ffc44b',.045)
        for(const a of [-1,1])for(const b of [-1,1]){
          line([[a*.88,b*.53],[a*.88,b*.88],[a*.55,b*.88]],'#ffdd75',.1)
        }
      }
      g.beginPath()
      g.moveTo(-.32,-.29)
      g.bezierCurveTo(-.32,-.67,.32,-.68,.32,-.32)
      g.bezierCurveTo(.32,-.08,0,-.07,0,.16)
      g.lineWidth=.26
      g.strokeStyle='#fffbd7'
      g.stroke()
      oval(0,.54,.155,.155,'#fffbd7')
      g.restore()
    }
    const corner=corners.reduce((a,b)=>a.z>b.z?a:b)
    bloom(...corner.top,.28,.28,'#fff8c9db')
  }else if(hazard){
    // A shallow, reinforced triangular prism keeps its warning visible
    // throughout the turn. Its rear bevel reveals the thickness of the shell.
    const angle=.43*sin(time*1.8),dx=cos(angle),dz=sin(angle)
    const rim=[[-.11,-1.08],[.11,-1.08],[1.15,.72],[1.04,.93],[-1.04,.93],[-1.15,.72]]
    const plate=(u,v,z)=>project(u*dx-z*dz,v,u*dz+z*dx)
    const back=rim.map(([u,v])=>plate(u,v,-.33))
    const front=rim.map(([u,v])=>plate(u,v,.19))
    poly(back,'#390825','#ff4163',ink)
    for(let i=0;i<rim.length;i++){
      const j=(i+1)%rim.length
      poly([back[i],back[j],front[j],front[i]],i%2?'#ad152a':'#420d1d','#ff6671',ink*.8)
    }
    poly(front,grad(0,-1,0,.9,'#fff0bb','#ff4655','#c7042a'),'#ffe1cc',ink*1.25)
    g.save()
    g.transform(dx,dz*sp,0,cp,-.19*dz,.19*dx*sp)
    poly(rim.map(([u,v])=>[u*.79,v*.79+.068]),'#4a091d','#ffac86',ink)
    if(detail){
      for(const sign of [-1,1])for(let i=0;i<3;i++){
        const u=.4+i*.16,v=-.43+i*.27
        line([[sign*u,v],[sign*(u+.06),v+.11]],'#ffdfa4',.053)
      }
    }
    poly([[-.13,-.345],[.13,-.345],[.09,.218],[-.09,.218]],'#fff6cc')
    oval(0,.49,.14,.14,'#fff6cc')
    g.restore()
    bloom(0,-.96,.4,.35,'#ff472abb')
  }else{
    // Two rings and pointed tips form a rotating brilliant cut. Draw the
    // camera-facing facets over a solid core to avoid hairline alpha gaps.
    const n=6,phase=time*1.45
    const ring=Array.from({length:n},(_,i)=>{
      const a=phase+2*PI*i/n,u=cos(a),z=sin(a)
      return {top:project(.77*u,-.16,.77*z),bottom:project(.67*u,.19,.67*z),z}
    })
    const crown=project(0,-1.29,0),tip=project(0,1.29,0)
    const left=ring.reduce((a,b)=>a.top[0]<b.top[0]?a:b)
    const right=ring.reduce((a,b)=>a.top[0]>b.top[0]?a:b)
    poly([crown,left.top,left.bottom,tip,right.bottom,right.top],'#21d7fe','#cbfcff',ink*1.5)
    for(let i=0;i<n;i++){
      const a=ring[i],b=ring[(i+1)%n]
      if(a.z+b.z<=0)continue
      const k=(a.top[0]+b.top[0])*.5
      const light=max(0,min(1,.5-k))
      const bright=lightColor([0,139,189],[234,255,255],light)
      const band=lightColor([1,184,221],[93,248,255],abs(k)*1.45)
      const shade=lightColor([9,47,146],[20,182,254],light)
      poly([a.top,b.top,crown],bright,'#d1ffffa0',ink*.67)
      poly([a.top,b.top,b.bottom,a.bottom],band)
      poly([a.bottom,b.bottom,tip],shade,'#88f8ff78',ink*.57)
      if(detail)poly([a.bottom,b.top,b.bottom],'#efffff6b')
    }
    line([left.top,crown,right.top],'#d6ffff',ink*1.3)
    line([left.bottom,tip,right.bottom],'#93fbff',ink)
    const flare=.24+.19*abs(cos(phase*3))
    bloom(0,crown[1]+.12,flare*2,flare,'#faffffff')
  }
  g.restore()
}
