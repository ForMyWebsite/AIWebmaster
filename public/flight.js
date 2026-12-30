// Signal Run. A chase camera projects the runway, gates and pickups into a
// common lane space. The aircraft is assembled from shaded 3D panels.
// Backdrops and fine texture are generated once for each canvas size.
export function flightRenderer(canvas) {
  const ctx=canvas.getContext('2d',{alpha:false})
  if(!ctx)return null
  const {PI,sin,cos,min,max,abs,pow}=Math, tau=PI*2
  const clamp=(x,a=0,b=1)=>min(b,max(a,x))
  const lerp=(a,b,t)=>a+(b-a)*t
  let w,h,dpr,sky,clouds,skyline,glitter,lastScene
  let g=ctx, particles=[],pulses=[],laneCount=3,seed=109,reduced=false
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function resize(){
    const ratio=min(window.devicePixelRatio||1,1.65)
    if(w===canvas.clientWidth&&h===canvas.clientHeight&&dpr===ratio)return
    w=canvas.clientWidth;h=canvas.clientHeight
    dpr=ratio
    if(!w||!h)return
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
    lastScene=null
  }
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  function grad(x,y,X,Y,...stops){
    const paint=g.createLinearGradient(x,y,X,Y)
    stops.forEach((c,k)=>paint.addColorStop(k/(stops.length-1),c))
    return paint
  }
  function block(x,y,a,b,fill){
    g.fillStyle=fill;g.fillRect(x,y,a,b)
  }
  function poly(points,fill,stroke,weight=1){
    g.beginPath()
    for(let i=0;i<points.length;i++){
      const p=points[i]
      if(i)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1])
    }
    if(fill){g.closePath();g.fillStyle=fill;g.fill()}
    if(stroke){g.lineWidth=weight;g.strokeStyle=stroke;g.stroke()}
  }
  const line=(points,c,sz)=>poly(points,null,c,sz)
  function oval(x,y,a,b,fill,stroke,weight=1,tilt=0){
    g.beginPath();g.ellipse(x,y,a,b,tilt,0,tau)
    if(fill){g.fillStyle=fill;g.fill()}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=weight;g.stroke()}
  }
  function glow(x,y,a,b,color){
    const light=g.createRadialGradient(x,y,0,x,y,1)
    light.addColorStop(0,color);light.addColorStop(1,color.slice(0,7)+'00')
    g.save();g.translate(x,y);g.scale(a,b)
    block(-1,-1,2,2,light)
    g.restore()
  }
  function layer(height,paint){
    const c=document.createElement('canvas')
    c.width=Math.ceil(w*dpr);c.height=Math.ceil(height*dpr)
    g=c.getContext('2d')
    g.scale(dpr,dpr)
    paint()
    g=ctx
    return c
  }
  function backdrop(mode){
    seed=1287
    const menu=mode==='menu',preview=mode==='preview'
    const horizon=h*(menu?.54:.38)
    const sunX=w*(menu?.7:.635), sunY=h*(menu?.285:.159)
    const radius=min(h*.086,w*.094)*(menu?1.48:1)
    sky=layer(h,()=>{
      block(0,0,w,h,preview?
        grad(0,0,0,h,'#060c20','#11366f','#061326'):
        grad(0,0,0,horizon*1.24,'#030d31','#163c9e','#4f8ff7','#cca3ec','#3036a1'))
      if(!preview){
        glow(sunX,sunY,radius*6,radius*3.1,'#a6d7ffd6')
        glow(sunX,sunY+radius*.5,radius*3,radius*1.8,'#fcceffc0')
        for(const r of [1.22,1.31,2.14,3.6]){
          oval(sunX,sunY,radius*r,radius*r,null,'#f1ffff35',.8)
        }
        glow(sunX,sunY,radius*1.35,radius*1.35,'#ffe9fed0')
        oval(sunX,sunY,radius,radius,grad(0,sunY-radius,0,sunY+radius,'#ffffff','#fffbe0','#ffaf78'))
        glow(sunX,sunY+radius*.6,radius*6,radius*.09,'#fff2c6a6')
        for(let i=0;i<w*.18;i++)block(random()*w,random()*horizon*.55,1.2,1.2,'#e0f5ff87')
        // Jagged ridgelines and light on the sunward faces.
        for(let level=0;level<3;level++){
          let prev
          for(let i=-1;i<=170;i++){
            const u=i/168,x=u*w
            const wave=.42+.19*sin(25*u+level)+.14*cos(53*u+level)+.06*sin(125*u+2*level)
            const y=horizon*(1+.115*level-(wave+random()*.08)*(.43+abs(u-.5)*.69))
            const foot=[x+(x>sunX?.027:-.027)*w,horizon*1.22]
            if(prev){
              const base=['#7682c9','#435cb2','#1a347e'][level]
              poly([prev,[x,y],[x,horizon*1.31],[prev[0],horizon*1.31]],base,base,.7)
              if((prev[1]-y)*(x-sunX)>0)poly([prev,[x,y],foot],'#c0b6fc3b')
              line([prev,[x,y]],'#d4c9ff5b',.9)
            }
            prev=[x,y]
          }
        }
      }
      // Very fine film grain hides banding in dark gradients.
      for(let i=0;i<w*h*.068;i++){
        block(random()*w,random()*h,1,1,random()<.5?'#f1feff0b':'#02143313')
      }
    })
    if(preview)return
    clouds=layer(horizon,()=>{
      // Wind-stretched vapor in three layers. The texture wraps horizontally.
      for(let i=0;i<21;i++){
        const root=random()*w, top=(.055+random()*.61)*horizon
        const span=(.048+.16*random())*w
        for(let j=0;j<17;j++){
          const u=random()-.5,x=root+span*u
          const size=(.3+random())*min(horizon*.12,span*.24)
          const y=top+6*sin(7*u)+random()*horizon*.046
          for(const dx of [-w,0,w]){
            if(x+dx+size*2.5<0||x+dx-size*2.5>w)continue
            glow(x+dx,y,size*2.5,size*.56,'#c3caff46')
            glow(x+dx,y+size*.31,size*2.8,size*.15,'#ffdfc245')
          }
        }
      }
    })
    skyline=layer(h*.84,()=>{
      // Layered vertical districts of arcologies with stepped roofs and beacons.
      for(let k=0;k<3;k++){
        let x=-20
        while(x<w+5){
          const a=(.45+random())*(.022+.01*k)*min(w,1200)
          const edge=pow(abs(x/w-.5)*2,1.7)
          const rise=(.09+.35*edge)*(.18+random()*.64)*h
          const y=horizon*(1+.135*k)-rise
          const front=['#344d9a','#1b3280','#0c1e50'][k]
          const side=['#445fb9','#273f96','#182f70'][k]
          const light=x>sunX
          const strip=light?x:x+a*.72
          block(x,y,a,h*.85-y,front)
          block(strip,y,a*.28,h*.85-y,side)
          block(x,y,a,1.3,'#8aaaffad')
          if(random()>.48){
            block(x+a*.22,y-a*.32,a*.59,a*.32,front)
            block(x+a*.4,y-a*.68,1,a*.45,front)
            block(x+a*.4-1,y-a*.68,2,2,'#ffc39e')
          }
          if(random()>.55)block(strip+1,y+3,1.1,rise*.82,'#70e5ffe3')
          for(let j=0;j<rise*.17;j++){
            const q=random()
            block(x+random()*a*.6,y+2+j*5,a*(.08+random()*.22),1,q>.84?'#ffc39ecc':'#77c4ff96')
          }
          x+=a*(.84+.48*random())
        }
      }
      block(0,horizon*1.2,w,h*.84-horizon*1.2,grad(0,horizon*1.2,0,h*.79,'#2b4b9a00','#0c1e51','#05112c'))
      glow(w*.5,horizon*1.11,w*.54,horizon*.31,'#6b9effae')
    })
    glitter=Array.from({length:74},()=>[random(),random(),random()])
  }

  function environment(mode,t,travel,steer){
    if(mode!==lastScene){backdrop(mode);lastScene=mode}
    g.drawImage(sky,0,0,w,h)
    if(mode==='preview'){
      const x=w*.5,y=h*.7,r=min(w*.41,h*.68)
      glow(x,y,r*1.5,r*.69,'#3372e2cc')
      for(let i=0;i<4;i++){
        const a=r*(1-.055*i)
        oval(x,y,a,a*.22,null,i===2?'#5a99ffa6':'#3869a59a',i===2?2:1)
      }
      return
    }
    const horizon=h*(mode==='menu'?.54:.38)
    const shift=(t*.009*w+travel*.003*w)%w
    for(const x of [shift-w,shift])g.drawImage(clouds,x,0,w,horizon)
    const dx=-12-steer*7
    g.drawImage(skyline,dx,0,w+24,h*.84)
    block(0,h*.6,w,h*.4,grad(0,h*.6,0,h,'#07143700','#061035','#03081e'))
    for(const [u,v,offset] of glitter){
      const phase=(t*.19+travel*.39+offset)%1
      const a=(u-.5)*w*1.4,x=w*.5+a*(.3+phase),y=v*phase*h*.65+horizon
      if(abs(x-w*.5)>w*.32)line([[x,y],[x+a*phase*.038,y+v*phase*16]],'#68c7ff77',1+phase)
    }
  }

  // All lane positions interpolate between the far gate and the aircraft.
  function runway(s,t,travel,menu){
    const count=s.lanes||3, narrow=w<720, center=w*.5
    const far=menu? .565:.41
    const camera=.865
    const span0=menu?.085:(narrow?.934:.735)
    const span1=.967
    const span=z=>lerp(span0,span1,z)*w/count
    const position=(lane,z)=>[center+(lane-count/2)*span(z),h*lerp(far,camera,z)]
    const end=(1-far)/(camera-far)
    const begin=menu?0:-.11
    function slab(l,r,a,b,paint,edge,weight){
      poly([position(l,a),position(r,a),position(r,b),position(l,b)],paint,edge,weight)
    }
    if(!menu){
      // The start of the runway widens toward the player. Beyond the gates
      // it narrows to a distant strip of lights above the skyline.
      const tipY=h*.302
      const strip=(k,z)=>[center+(k-count*.5)*span(begin)*(.066+.934*z),lerp(tipY,position(k,begin)[1],z)]
      poly([strip(-.13,0),strip(count+.13,0),strip(count+.13,1),strip(-.13,1)],grad(0,tipY,0,h*.36,'#adc7ff','#597ddc'))
      for(let k=0;k<=count;k++){
        line([strip(k,0),strip(k,1)],k===0||k===count?'#b9faff':'#7397ff',1.4)
      }
      for(let k=0;k<9;k++){
        const u=(k+travel*2)%9/9
        line([strip(-.1,u*u),strip(count+.1,u*u)],'#29467699',u)
      }
      glow(center,tipY,w*.22,h*.07,'#98c1ffcc')
    }
    const asphalt=grad(0,far*h,0,h,'#597ddc','#234a9b','#183577','#162763','#0d1d48')
    slab(-.13,count+.13,begin,end,asphalt)
    for(let i=0;i<count;i++){
      slab(i,i+1,begin,end,grad((i+.015)*w/count,0,(i+.985)*w/count,0,
        '#061b4a7d','#12265300','#13214726','#05153796'))
      for(const offset of [.06,.23,.38,.62,.77,.94]){
        line([position(i+offset,begin),position(i+offset,end)],'#00194166',.95)
      }
      if(!menu&&i===s.lane){
        slab(i+.012,i+.988,begin,end,grad(0,far*h,0,h,'#60d7ff19','#13a8ff35','#0564e266'))
      }
    }
    // Moving expansion joints, inlaid landing lights and sun reflections.
    const loops=menu?10:14
    for(let i=0;i<loops;i++){
      const u=(i+(travel*10)%1)/loops
      const z=begin+(end-begin)*u*u
      const size=.002+.016*u*u
      line([position(0,z),position(count,z)],'#12244aa6',1+u)
      line([position(0,z+size*.33),position(count,z+size*.33)],'#899dff66',1)
      for(let k=0;k<count;k++){
        const side=k%2?.82:.18
        slab(k+side-.045,k+side+.045,z+.002,z+size*.8,'#0b1f4ac7')
        slab(k+side-.025,k+side+.025,z+.006,z+size*.65,'#47a7d368')
        if(!menu&&k===s.lane&&i%2===0){
          line([position(k+.425,z+size*2),position(k+.5,z),position(k+.575,z+size*2)],'#a3edffcb',2.4*u+.6)
        }
      }
    }
    for(let lane=0;lane<=count;lane++){
      const side=lane===0||lane===count
      const near=!menu&&(lane===s.lane||lane===s.lane+1)
      if(side){
        const sign=lane===0?-1:1
        slab(lane,lane+sign*.095,begin,end,'#0b1a42')
        slab(lane+sign*.016,lane+sign*.069,begin,end,'#254386')
        line([position(lane+sign*.095,begin),position(lane+sign*.095,end)],'#6cb6ff',1.8)
      }
      line([position(lane,begin),position(lane,end)],near?'#248aff80':'#1c3e8b99',side?8:5)
      line([position(lane,begin),position(lane,end)],near?'#65e5ff':side?'#87b3ff':'#567bbf',near||side?1.8:1)
      for(let j=0;j<8;j++){
        const q=(j+(travel*7)%1)/8
        const z=begin+(end-begin)*q*q
        const f=lane+(side?lane===0?-.04:.04:0)
        line([position(f,z),position(f,z+q*.066)],side?'#acfbff':'#a5deffa8',1.3+q*3)
      }
    }
    block(0,(far-.065)*h,w,h*.16,grad(0,(far-.065)*h,0,(far+.095)*h,'#5694fa00','#71abff72','#6aa0ff00'))
    if(menu)return []
    const progress=pow(s.distance,2.6)
    const y=h*lerp(.25,.47,progress)
    const gates=[]
    for(let i=0;i<count;i++){
      const selected=i===s.lane
      const feedback=['feedback','end'].includes(s.mode)
      const blocked=i===s.disabled
      const right=feedback&&s.correct===i
      const c=blocked?'#7288a4':right?'#5bffc4':selected&&feedback?'#ff697b':selected?'#6bfaff':'#77a3ff'
      const [x,bottom]=position(i+.5,progress)
      const a=span(progress)*.483
      const top=y-min(h*.092,46),cut=min((bottom-top)*.124,a*.22)
      const outline=[[x-a,bottom],[x-a,top+cut],[x-a+cut,top],[x+a-cut,top],[x+a,top+cut],[x+a,bottom]]
      const near=selected||right
      const frame=min(a*.075,near?9:7)
      poly(outline,grad(0,top,0,bottom,near?'#061d54bb':'#05113283',c+'17',c+'0c'))
      line(outline,'#031634b0',frame+4)
      line(outline,grad(0,top,0,bottom,'#275a9a','#0a2351','#224d9c'),frame+2)
      line(outline,c,near?3:1.6)
      if(near){
        line(outline,c+'38',frame+8)
        glow(x,top,a,.085*h,c+'82')
      }
      for(const sign of [-1,1]){
        const X=x+a*sign
        for(let k=0;k<3;k++)block(X-1.4,top+cut+4+6*k,2.8,3,'#ffffffcc')
        glow(X,bottom,frame*3,frame*2,c)
        glow(X,bottom+6,frame*1.9,frame*7,c+'ad')
        block(X-frame*.72,bottom-frame*1.8,frame*1.44,frame*1.8,'#07122f')
        block(X-frame*.42,bottom-frame*1.45,frame*.84,frame*.38,c)
      }
      line([[x-a*.45,top],[x+a*.45,top]],near?'#f0ffff':'#a2ccff',2.6)
      gates.push({x,y,width:a*2-frame-4})
    }
    for(let j=(s.items?.length||0)-1;j>=0;j--){
      const item=s.items[j]
      if(item.done||item.at<s.distance)continue
      const q=1-clamp((item.at-s.distance)/max(.01,1-s.distance))
      const z=lerp(progress,1,q*q)
      const pull=s.powers?.magnet&&item.type==='crystal'?q**7:0
      const [x,ground]=position(lerp(item.lane,s.ship,pull)+.5,z)
      const size=min(h*.069,span(z)*.177)*(narrow?.7+.43*z:.47+.63*z)
      pickup(item,x,ground,size,t)
    }
    return gates
  }

  function pickup(item,x,ground,r,t){
    const hazard=item.type==='hazard', box=item.type==='box'
    const c=box?'#ffcd4f':hazard?'#ff395b':'#46fcff'
    const turn=Math.sin(t*2.7+item.at*12)
    glow(x,ground+r*.23,1.4*r,1.65*r,c+'69')
    oval(x,ground,r*.94,r*.22,'#07102277',c+'d9',1)
    g.save();g.translate(x,ground-r*(hazard?1.04:1.42+turn*.15));g.scale(r,r)
    glow(0,0,1.65,1.9,c+'81')
    if(box){
      const sx=.16+turn*.31
      const top=[[0,-1.11],[.89,-.69],[sx,-.22],[-.89,-.69]]
      const left=[top[3],top[2],[sx,1.01],[-.89,.53]]
      const right=[top[2],top[1],[.89,.53],[sx,1.01]]
      poly(top,'#ffe799','#fff9cb',.08)
      poly(left,'#c96013',c,.08)
      poly(right,'#91440b',c,.08)
      g.font='900 1.08px sans-serif';g.textAlign='center';g.textBaseline='middle'
      for(const d of [-1,1]){
        g.save();g.translate((sx+d*.89)/2,.1);g.transform(.78,0-d*.32,0,1,0,0)
        g.fillStyle='#ffffe3';g.fillText('?',0,0);g.restore()
      }
    }else if(hazard){
      poly([[-1.3,.84],[0,-1.02],[1.3,.84],[0,1.01]],'#8d092c',c,.095)
      poly([[-1.09,.72],[0,-.89],[1.09,.72]],'#ed1c45','#ffd3d0',.084)
      poly([[-.82,.59],[0,-.6],[.82,.59]],'#79152a')
      line([[0,-.31],[0,.19]],'#fff6ca',.19)
      oval(0,.39,.103,.103,'#fff6ca')
      for(const d of [-1,1])line([[d*.72,-.84],[d*1.31,.01]],c,.09)
    }else{
      const a=.49+.28*abs(turn)
      poly([[0,-1.15],[a,-.1],[0,1.05],[-a,-.1]],'#03e8e4','#c4ffff',.075)
      poly([[0,-1.15],[a,-.1],[.22*turn,.02]],'#ccffff')
      poly([[.22*turn,.02],[a,-.1],[0,1.05]],'#1684dd')
      poly([[.22*turn,.02],[0,1.05],[-a,-.1]],'#1cbfc8')
      line([[-a,-.1],[.22*turn,.02],[a,-.1]],'#dfffff',.057)
      glow(0,-1,.87,.23,'#efffff')
    }
    g.restore()
  }

  const skins={
    arctic:['#f5fbff','#88a4c7','#344a70','#215af6','#6aefff'],
    ember:['#ffeed1','#ef9153','#771f2e','#ed2d2a','#ffca72'],
    ion:['#cee9ff','#7288a8','#23304e','#15c59b','#91fff3'],
    aurora:['#fdeaff','#bf8fd9','#542e90','#9e32ff','#ff9af8']
  }
  const jets={blue:'#1ca5ff',rose:'#ff399d',gold:'#ff9632'}
  function aircraft(x,y,size,s,t,showcase,travel){
    const {craft='vector',skin='arctic',trail='blue',powers={},upgraded}=s
    const [white,steel,dark,accent,light]=skins[skin]||skins.arctic
    const jet=powers.double?'#ffe052':jets[trail]||jets.blue
    const prism=craft==='prism',nova=craft==='nova',falcon=craft==='falcon'
    const bank=showcase?.07+.085*sin(t*.76):clamp(s.lane-s.ship,-1,1)*.38
    const yaw=showcase?-.93+.35*sin(.57*t):bank*.27
    const pitch=showcase?.495+.067*cos(t*.54):.59
    const ca=cos(yaw),sa=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(bank),sr=sin(bank)
    const project=(a,b,c)=>{
      const X=a*cr+b*sr,Y=b*cr-a*sr
      const Z=c*ca-X*sa
      const depth=1/(1+(Z*cp-Y*sp)*.00115)
      return [(X*ca+c*sa)*depth,(-Z*sp-Y*cp)*depth]
    }
    const face=(pts,fill,stroke='#12214094',weight=.6)=>poly(pts.map(v=>project(...v)),fill,stroke,weight)
    const seam=(pts,color='#0c1d3a98',weight=.8)=>line(pts.map(v=>project(...v)),color,weight)
    function lamp(point,color,r=4){
      const [x,y]=project(...point)
      glow(x,y,r*3,r*3,color)
      glow(x,y,r*5,r*.32,color)
      oval(x,y,r*.6,r*.33,'#ffffff')
    }
    g.save()
    g.translate(x,y+sin(t*2.7)*size*.016)
    g.scale(size/100,size/100)
    g.lineJoin='round'
    glow(0,49,118,22,'#03081dd6')
    glow(0,5,142,82,'#2174ff42')
    // Holographic shields and the magnetic pickup field.
    if(powers.shield){
      glow(0,0,132,101,'#57cfff80')
      oval(0,0,121,89,'#45E1FF17','#89f8ff9e',2)
      for(let i=0;i<10;i++)oval((i-4.5)*13,-67+abs(i-4.5)*2,6,4,'#bafaff25')
    }
    if(powers.slow){
      for(let i=0;i<24;i++){
        const a=i*tau/24+t*.24
        const n=i%6===0?99:109
        line([[cos(a)*n,sin(a)*n*.83],[cos(a)*117,sin(a)*96]],'#d6bbff',2.7)
      }
    }
    if(powers.magnet||powers.slow){
      const hue=powers.magnet?'#ffb059':'#ae9eff'
      for(let j=0;j<3;j++){
        const phase=(j/3+t*.78)%1
        g.globalAlpha=1-phase
        oval(0,0,88+phase*74,49+phase*50,null,hue,2.5)
      }
      g.globalAlpha=1
    }

    // Each airframe has a distinct silhouette and nacelle configuration.
    const nose=nova?79:falcon?121:prism?95:109
    const motor=nova?47:prism?34:falcon?21:27
    const tail=nova?-50:prism?-60:-55
    const tip=prism?24:nova?-22:falcon?-61:-43
    const engineWidth=nova?13:falcon?9:11
    const sides=yaw<0?[1,-1]:[-1,1]
    for(const d of sides){
      const X=motor*d
      const aft=project(X,1,tail)
      const [fx,fy]=aft
      const [ex,ey]=project(X,1,tail-(showcase?114:178))
      const dx=ex-fx,dy=ey-fy
      const power=1+sin(46*t)*.08
      const L=Math.hypot(dx,dy)*power
      const r=engineWidth*.88
      g.save();g.translate(fx,fy);g.rotate(Math.atan2(-dx,dy))
      const exhaust=grad(0,0,0,L,'#fcffff',jet+'ee',jet+'63',jet+'00')
      g.globalCompositeOperation='lighter'
      poly([[-r,0],[r,0],[r*.15,L],[-r*.15,L]],exhaust)
      poly([[-r*.66,0],[r*.66,0],[0,L*.63]],grad(0,0,0,L*.6,'#ffffff',jet+'00'))
      glow(0,L*.35,r*3,L*.65,jet+'66')
      for(let i=0;i<6;i++){
        const q=(i*.165+travel*5)%1
        block((i%2?1:-1)*r*(1+q*.5),q*L,1.55,4,jet+'99')
      }
      g.restore()
    }

    for(const d of sides){
      const X=v=>d*v
      const A=[X(11),1,nose*.66],B=[X(falcon?94:103),4,tip]
      const C=[X(falcon?96:101),5,tip-(prism?28:16)]
      const D=[X(prism?31:55),-1,-46],E=[X(11),0,-36]
      const hinge=[X(prism?61:65),8,prism?9:-14]
      const color=grad(-105,35,76,-49,d<0?white:steel,white,steel,dark)
      face([A,B,C,D,E].map(([x,y,z])=>[x,y-4,z]),dark,'#071834')
      face([A,B,hinge,E],color)
      face([E,hinge,B,C,D],grad(-80,-22,64,40,white,steel,dark))
      face([A,hinge,E],d>0?steel:white)
      // Leading edges, navigation bands, control surface seams and vents.
      seam([A,B],white,2)
      seam([E,D,C],light,1.5)
      face([B,C,[X(75),3,lerp(tip,-46,.57)],[X(80),5,lerp(tip,nose*.66,.24)]],accent)
      seam([[X(81),5,lerp(tip,nose*.66,.24)],[X(96),5,tip-5]],light,1)
      seam([[X(63),5,lerp(tip,nose*.66,.43)],hinge,D])
      seam([[X(34),3,-24],[X(68),3,lerp(tip,-46,.74)],[X(85),4,tip-8]],dark,1.8)
      seam([[X(36),4,-26],[X(68),4,lerp(tip,-46,.74)-2],[X(85),5,tip-10]],white,.8)
      for(let i=0;i<6;i++)seam([[X(43+i*2.5),5,-9],[X(48+i*2.5),6,-16]],'#112044',1.3)
      // Twin swept rudders. Prism carries a forward canard instead.
      if(!prism){
        const root=[X(56),3,-20],aft=[X(63),3,-41]
        const top=[X(74),falcon?33:23,-48]
        face([root,top,aft],d<0?accent:dark)
        seam([root,top],light,1.2)
        seam([[X(65),14,-38],top],white,2.3)
      }else{
        face([[X(9),7,72],[X(53),7,41],[X(14),7,51]],steel)
        seam([[X(9),7,72],[X(53),7,41]],light,2)
      }
      lamp(C,d===1?light:'#fe4d75',2.5)
      if(upgraded){
        const extra=prism?31:17
        face([[X(78),7,tip+extra],[X(105),19,tip-17],[X(86),7,tip-10]],dark)
        seam([[X(78),7,tip+extra],[X(105),19,tip-17]],light,2.5)
        lamp([X(103),19,tip-17],jet,4.7)
      }
    }

    // Tapered fuselage. Rings form a faceted shell and titanium spine.
    const shell=[[nose,.5,0],[nose*.52,11,10],[14,17,14],[-23,19,13],[-56,14,10],[-67,8,4]]
    const sections=shell.map(([z,r,b])=>[[-r,0,z],[-r*.53,b*.85,z],[0,b,z],[r*.53,b*.85,z],[r,0,z]])
    for(let i=1;i<sections.length;i++){
      const a=sections[i-1],b=sections[i]
      for(let j=3;j>=0;j--){
        const colors=[steel,white,steel,dark]
        face([a[j],a[j+1],b[j+1],b[j]],colors[j])
      }
    }
    const end=sections.at(-1)
    face([...end,[0,-5,-63]],dark)
    for(const d of sides){
      face([[d*9,7,nose*.44],[d*19,2,-22],[d*14,3,-54],[d*12,10,-23]],accent)
      seam([[d*4,7,nose*.57],[d*9,8,18],[d*10,12,-17]],white,1.4)
    }
    // Smoked glass canopy with a reflected sky stripe.
    const apex=[0,25,24],front=[0,9,nose*.64],rear=[0,15,-9]
    for(const d of sides){
      const lip=[d*10,13,18]
      face([front,lip,apex],d>0?'#0d214c':'#3977ac',dark)
      face([apex,lip,rear],grad(-23,-32,12,0,'#3cabec','#0a2458','#040d23'))
      seam([front,lip,rear],steel,1)
    }
    seam([[-6,20,26],apex,[8,16,22]],'#8dddff',1.8)
    seam([rear,[0,11,-42]],accent,3.5)
    for(let j=0;j<5;j++)seam([[-5,12,-16-j*4],[5,12,-16-j*4]],dark,1.5)
    lamp([0,6,-63],light,3)
    if(powers.assist){
      face([[-6,13,-20],[0,32,-36],[6,13,-20]],'#254d91',light,1.5)
      lamp([0,32,-36],'#42ffff',5)
      const p=project(0,32,-36)
      const q=(t*.8)%1
      const edge=[sin(q*5-2.5)*76,-72]
      poly([p,edge,[edge[0]+22,-72]],'#51edff60')
      line([p,edge],'#98ffff',1.6)
    }
    // Nacelles are faceted tubes with slotted exhaust rings.
    for(const d of sides){
      const X=d*motor,r=engineWidth
      const ring=(z,sz)=>Array.from({length:11},(_,i)=>{
        const a=i*PI/5
        return [X+sz*cos(a),2+sz*sin(a),z]
      })
      const inlet=ring(nova?39:24,2), shoulder=ring(5,r*.84)
      const aft=ring(tail,r),mouth=ring(tail-4,r*.89)
      for(let i=9;i>=0;i--){
        const palette=[dark,steel,white,steel,dark,'#0a1429']
        face([inlet[i],inlet[i+1],shoulder[i+1],shoulder[i]],palette[min(i,5)])
        face([shoulder[i],shoulder[i+1],aft[i+1],aft[i]],palette[min(i,5)])
        face([aft[i],aft[i+1],mouth[i+1],mouth[i]],'#273964')
      }
      for(let j=0;j<5;j++)seam(ring(tail+9+j*3,r*.99).slice(0,6),'#0b1536',1.5)
      seam(ring(tail+29,r*.96).slice(0,6),accent,3.6)
      face(mouth,'#091938','#90b4d6',.7)
      face(ring(tail-5,r*.65),jet,light,1)
      face(ring(tail-6,r*.37),'#ffffff')
      lamp([X,3,tail-6],jet,7)
    }
    if(powers.shield){
      oval(0,0,122,90,'#43f7ff0b','#87ecff',2.6)
      glow(0,82,88,15,'#4ae5ffa9')
      glow(-104,-40,15,11,'#cfffff')
    }
    g.restore()
  }

  function draw(t,s,dt=0){
    if(!w||!h)resize()
    if(!w||!h)return {gates:[]}
    g.setTransform(dpr,0,0,dpr,0,0)
    g.lineJoin='round'
    reduced=s.reduced
    if(reduced)t=0
    const menu=s.mode==='menu',preview=s.mode==='preview'
    const small=w<700
    const {lane=1,ship=lane,lanes=3}=s
    laneCount=lanes
    const travel=reduced?0:menu?t*.255:s.travel??t*.28
    environment(preview?'preview':menu?'menu':'play',t,travel,ship-(lanes-1)/2)
    const gates=preview?[]:runway(s,t,travel,menu)
    let x,y,size
    if(menu||preview){
      x=w*(preview||small?.5:.705)
      y=h*(preview?.49:small?.31:.51)
      size=preview?min(w*.36,h*.5):small?min(w*.32,h*.219):min(w*.22,h*.455)
      glow(x,y,size*1.55,size*.85,'#131d428e')
    }else{
      x=w*(.5+.967*((ship+.5)/lanes-.5));y=h*.81
      size=min(w/lanes*(small?.402:.318),h*.195)
    }
    aircraft(x,y,size,s,t,preview||menu,travel)
    for(let i=pulses.length-1;i>=0;i--){
      const a=pulses[i]
      a.age+=dt
      if(a.age>.48||reduced){pulses.splice(i,1);continue}
      const q=a.age/.48
      g.globalAlpha=(1-q)**2
      const r=size*(.4+q*1.95)
      glow(a.x,y,r*1.6,r,a.color+'6b')
      oval(a.x,y,r,.72*r,null,a.color,2+(1-q)*4)
    }
    g.globalAlpha=1
    for(let i=particles.length-1;i>=0;i--){
      const a=particles[i]
      a.life-=dt
      if(a.life<=0||reduced){particles.splice(i,1);continue}
      a.x+=a.dx*dt;a.y+=a.dy*dt;a.dy+=240*dt
      g.globalAlpha=clamp(a.life*3)
      line([[a.x,a.y],[a.x-a.dx*.043,a.y-a.dy*.043]],a.color,a.size)
    }
    g.globalAlpha=1
    return {gates}
  }
  function burst(lane,color='#81f8ff'){
    if(reduced)return
    const x=w*(.5+.967*((lane+.5)/laneCount-.5))
    pulses.push({x,color,age:0})
    for(let i=0;i<44;i++){
      const a=tau*random(),speed=70+235*random()
      particles.push({x,y:h*.776,dx:speed*cos(a),dy:speed*sin(a)-100,life:.38+random()*.52,color:i%3?color:'#f1fcff',size:1.1+2*random()})
    }
  }
  return {draw,burst,destroy(){observer.disconnect();sky=clouds=skyline=glitter=null;particles=[];pulses=[]}}
}
