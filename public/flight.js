import { drawAircraft } from './aircraft.js'
import { paintFlightDeck } from './cockpit.js'

// Signal Run. A chase camera projects the runway, gates and pickups into a
// common lane space. The aircraft is assembled from shaded 3D panels.
// Backdrops and fine texture are generated once for each canvas size.
export function flightRenderer(canvas) {
  const ctx=canvas.getContext('2d',{alpha:false})
  if(!ctx)return null
  const {PI,sin,cos,min,max,abs,pow}=Math, tau=PI*2
  const clamp=(x,a=0,b=1)=>min(b,max(a,x))
  const lerp=(a,b,t)=>a+(b-a)*t
  let w,h,dpr,sky,nightSky,clouds,skyline,glitter,lastScene
  let g=ctx, deckSpeed=0, wakeX=0, wakeY=0, particles=[],pulses=[],laneCount=3,seed=109,reduced=false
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
  const brush={grad,block,poly,line,oval,glow}
  function backdrop(mode){
    seed=1287
    const menu=mode==='menu',preview=mode==='preview'
    const horizon=h*(menu?.54:.407)
    const sunX=w*(menu?.7:.635), sunY=h*(menu?.28:.139)
    const radius=min(h*.086,w*.094)*(menu?1.48:1)
    sky=layer(h,()=>{
      block(0,0,w,h,preview?
        grad(0,0,0,h,'#060c20','#11366f','#061326'):
        grad(0,0,0,horizon*1.24,'#020923','#102e78','#2169c2','#81aaf5','#d89a92','#8141a1'))
      if(!preview){
        glow(sunX,sunY,radius*6,radius*3.1,'#72aeff97')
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
      for(let i=0;i<w*h*.019;i++){
        block(random()*w,random()*h,1,1,random()<.5?'#f1feff0b':'#02143313')
      }
    })
    if(preview)return
    clouds=layer(horizon,()=>{
      // Wind-stretched vapor in three layers. The texture wraps horizontally.
      for(let i=0;i<30;i++){
        const root=random()*w, top=(.055+random()*.61)*horizon
        const span=(.048+.16*random())*w
        for(let j=0;j<26;j++){
          const u=random()-.5,x=root+span*u
          const size=(.3+random())*min(horizon*.12,span*.24)
          const y=top+6*sin(7*u)+random()*horizon*.046
          for(const dx of [-w,0,w]){
            if(x+dx+size*2.5<0||x+dx-size*2.5>w)continue
            glow(x+dx,y-size*.15,size*2.2,size*.49,'#add0ff52')
            glow(x+dx,y+size*.09,size*2.6,size*.23,'#ffe1c766')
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
          block(x,y,a,h*.85-y,grad(x,y,x+a,y,front,k?'#080d30':'#223e80'))
          block(strip,y,a*.28,h*.85-y,side)
          block(x,y,a,1.3,'#8aaaffad')
          const z=light?-1:1
          poly([[x,y],[x+a*.2*z,y-a*.12],[x+a+a*.2*z,y-a*.12],[x+a,y]],'#4b6fa8')
          block(x+(light?0:a-1),y,1,rise,'#8099c7a3')
          for(let i=1;i<5;i++)block(x+a*.2*i,y+3,.8,rise,'#83aaff22')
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
    nightSky=null
  }

  // Cache the second sky only when a pilot flies into dusk. Match the sun's
  // position so the two light sources stay aligned during the transition.
  function twilight(){
    return layer(h*.53,()=>{
      block(0,0,w,h*.53,grad(0,0,0,h*.53,'#010316','#041138','#0a276d','#5155ad','#ed8b80','#172350'))
      const x=w*.635,y=h*.139,r=min(h*.086,w*.094)
      glow(x,y,r*5,r*3,'#476cdb96')
      for(let i=0;i<w*.42;i++){
        const a=random()*w,b=random()*h*.35
        const size=.55+1.25*random()
        block(a,b,size,size,'#d5f6ff9f')
        if(i%31===0)glow(a,b,8,3,'#b4d6ffbb')
      }
      g.save()
      g.translate(x,y)
      g.rotate(-.19)
      const limb=g.createRadialGradient(-r*.38,-r*.32,r*.5,0,0,r)
      limb.addColorStop(0,'#060e30')
      limb.addColorStop(.86,'#163774')
      limb.addColorStop(.98,'#54c5ff')
      limb.addColorStop(1,'#cbfbff')
      function rings(front){
        for(const [size,weight,c] of [[2.28,.011,'#a5c4ffae'],[2.05,.09,'#78baff77'],[1.85,.024,'#cbfaffcc'],[1.67,.032,'#8fb2f58f']]){
          g.beginPath()
          g.ellipse(0,0,r*size,r*size*.12,0,front?0:PI,front?PI:tau)
          g.strokeStyle=c;g.lineWidth=max(.6,r*weight);g.stroke()
        }
      }
      rings(false)
      oval(0,0,r,r,limb)
      rings(true)
      g.restore()
    })
  }


  function environment(mode,t,travel,view){
    if(mode!==lastScene){backdrop(mode);lastScene=mode}
    const {turn,pov,surge,offset}=view
    if(mode==='preview'){
      g.drawImage(sky,0,0,w,h)
      const x=w*.5,y=h*.7,r=min(w*.41,h*.68)
      glow(x,y,r*1.5,r*.69,'#3372e2cc')
      for(let i=0;i<4;i++){
        const a=r*(1-.055*i)
        oval(x,y,a,a*.22,null,i===2?'#5a99ffa6':'#3869a59a',i===2?2:1)
      }
      for(let i=0;i<56;i++){
        const a=i/56*tau+t*.12
        const X=cos(a)*r,Y=sin(a)*r*.22
        line([[x+X,y+Y],[x+X*1.027,y+Y*1.027]],i%7===0?'#adfaff':'#5882b6',1.2)
      }
      return
    }
    const menu=mode==='menu'
    const ahead=-offset*.07-turn*.04
    const horizon=h*(menu?.54:.407)
    // Overscan the background layers. The near district moves further than
    // the mountains when a bank changes the viewing direction.
    const padding=.055+abs(turn)*.025
    const dusk=view.dusk
    const skyX=w*(ahead*.23-padding),skyWidth=w*(1+padding*2)
    g.drawImage(sky,skyX,-h*.068,skyWidth,h*1.15)
    if(dusk){
      nightSky??=twilight()
      g.globalAlpha=dusk
      g.drawImage(nightSky,skyX,-h*.068,skyWidth,h*.53*1.15)
      g.globalAlpha=1-.68*dusk
    }
    const shift=((t*.008*w+travel*.003*w+ahead*w*.4)%w+w)%w
    for(const x of [shift-w,shift])g.drawImage(clouds,x,0,w,horizon)
    g.globalAlpha=1
    g.drawImage(skyline,(ahead-.11)*w,-h*.03,w*1.22,h*.88)
    block(0,h*.5,w,h*.62,grad(0,h*.5,0,h,'#07143700','#061035','#03081e'))
    if(!menu){
      const size=min(1,w/880)
      // Service aircraft moving below the deck at different depths.
      for(let i=0;i<6;i++){
        const dir=i%2===0?-1:1
        const x=w*((i*.27+t*(.017+i*.002))%1*1.24-.12)
        const y=h*(.246+i*.048+.024*sin(t*.32+i))
        g.save();g.translate(dir>0?x:w-x,y);g.scale(dir*size,size)
        line([[-44,1],[0,1]],'#6af1ff9f',1.4)
        poly([[-7,-2],[-12,-7],[0,-3],[6,-3],[15,1],[-10,2]],'#0a1c40','#8ba9e4',.75)
        glow(-10,.5,8,3,'#8efbff')
        g.restore()
      }
    }
    const center=horizon*(menu?1:.7)
    for(const [u,v,phase] of glitter){
      const z=(travel*.57+phase)%1
      const r=.275+z*z
      const a=(u-.5)*w*1.47
      const b=(v-.38)*h*1.48
      const x=w*.5+a*r, y=center+b*r
      if(abs(x-w*.5)<w*(.355-.07*surge)||y<0||y>h)continue
      const len=(.017+.049*surge+.012*pov)*z
      line([[x,y],[x+a*len,y+b*len]],'#a5e7ff80',.8+z)
    }
  }

  // A pinhole camera looks along the flight path. p is reciprocal depth
  // relative to the plane. The horizon moves as the camera follows turns.
  function runway(s,t,travel,menu,view){
    const {pov,surge,offset,turn}=view
    const count=s.lanes||3
    const horizon=h*(menu?.552:.292-.026*pov+.01*surge)
    const nearY=h*(.859-.096*pov)
    const zoom=(1-.086*surge)
    const stride=w/count*lerp(1.15,1.82,pov)*zoom
    const follow=lerp(.24,1,pov)
    const vanish=w*(.5+offset*(.095+.37*pov)-turn*.016)
    const cx=w*.5-offset*count*stride*follow
    const point=(lane,p,height=0)=>[
      lerp(vanish,cx,p)+(lane-count*.5)*p*stride,
      lerp(horizon,nearY,p)-height*p
    ]
    const eye=(s.ship??1)+.5
    const origin=point(eye,1)
    view.x=origin[0];view.y=origin[1]
    const end=(h*1.19-horizon)/(nearY-horizon)
    const band=(a,b,z,q,fill,edge,weight)=>poly([point(a,z),point(b,z),point(b,q),point(a,q)],fill,edge,weight)
    const rail=(k,from,to,paint,width,alt=0)=>line([point(k,from,alt),point(k,to,alt)],paint,width)
    // Cantilevered towers, beacons and crossing pipes scroll from the skyline.
    for(let side=0;side<2;side++){
      const d=side*2-1,bound=side*count
      for(let j=10;j>=0;j--){
        const depth=.56+(j+1-(travel*5.4)%1)*.72
        const p=1/depth
        const x=bound+d*.95
        const modelSide=point(x,p)
        if(modelSide[0]<-stride||modelSide[0]>w+stride)continue
        const back=1/(depth+.32)
        const front=x+d*.42
        const top=h*(.67+.27*sin((j+side+Math.floor(travel*5.4))*2.103))
        const floor=-h*1.35
        const from=point(x,p,top)
        const to=point(front,p,top)
        const base=point(front,p,floor)
        poly([from,point(x,back,top),point(x,back,floor),point(x,p,floor)],'#3361a6','#4569aa')
        poly([from,to,base,point(x,p,floor)],grad(...from,...to,'#152f5d','#102347','#040b25'))
        const lit='#6bd7ff'
        rail(x,back,p,lit,1.8,top)
        line([from,point(x,p,floor)],'#84c0fc83',1.3*p)
        for(let k=0;k<8;k++){
          const z=top-h*(.02+k*.066)
          line([point(x+d*.025,p,z),point(x+d*.23,p,z)],k%4?'#5398cf84':lit,1.5*p+.5)
        }
        glow(...from,p*23,p*16,'#38bcfaca')
        const sideLimit=bound+d*.22
        poly([point(sideLimit,p),point(x,p,h*.15),point(x,p,h*.07),point(sideLimit,p,-h*.08)],'#172947','#346ab0')
        if(p<.34){
          g.globalAlpha=clamp(1-p*3)
          poly([from,to,base,point(x,p,floor)],'#91bbdb')
          g.globalAlpha=1
        }
      }
    }
    // Layered panels, grooves and individual guide lamps.
    const finish=grad(0,horizon,0,h,'#8dbdf1','#3c649e','#1e3868','#152849','#0c1630')
    band(-.15,count+.15,.01,end,finish)
    if(view.dusk){
      g.globalAlpha=view.dusk
      band(-.15,count+.15,.01,end,grad(0,horizon,0,h,'#364e9e','#14275c','#091639','#050c26','#040920'))
      g.globalAlpha=1
    }
    for(let i=0;i<count;i++){
      band(i+.11,i+.89,.05,end,'#091a3930')
      for(const offset of [.068,.24,.36,.64,.76,.932])rail(i+offset,.065,end,'#051b3899',1)
      if(!menu&&i===s.lane){
        band(i+.012,i+.988,.05,end,grad(0,horizon,0,h,'#3fd9ff25','#3189ff45','#104ee566'))
      }
    }
    const step=travel*18,phase=step%1
    for(let i=19;i>=0;i--){
      const depth=.51+(i+1-phase)*.266
      const p=1/depth
      if(p>end)continue
      const q=1/(depth+.012)
      const id=i+Math.floor(step)
      line([point(0,p),point(count,p)],'#020d228a',2.3*p)
      line([point(0,q),point(count,q)],'#83b2ff70',1.1*p)
      for(let k=0;k<count;k++){
        for(const x of [k+.16,k+.84]){
          band(x-.045,x+.045,p,1/(depth+.036),'#0b1d3d')
          band(x-.03,x+.03,q,1/(depth+.023),id%3?'#547393':'#88a9c7')
        }
        if(!menu&&k===s.lane&&id%2===0){
          const tip=1/(depth+.078)
          line([point(k+.42,p),point(k+.5,tip),point(k+.58,p)],'#88eaffc1',p*3.4)
        }
      }
    }
    for(let i=0;i<=count;i++){
      const endRail=!i||i===count,d=i===0?-1:1
      const lit=!menu&&(i===s.lane||i===s.lane+1)
      const paint=lit?'#88fcff':'#78abf7'
      band(i-.014,i+.014,.05,end,'#091732')
      band(i-.008,i+.008,.05,end,lit?'#217dff':'#295184')
      rail(i,.05,end,paint,lit?1.65:.9)
      if(endRail){
        const outer=i+d*.134
        band(i,outer,.04,end,'#0d234a')
        const edge=h*.065
        poly([point(outer,.04),point(outer,end),point(outer,end,edge),point(outer,.04,edge)],'#0d1532','#4878a9')
        rail(outer,.04,end,'#83d9ff',2.4,edge)
        rail(outer,.04,end,'#4773e8',2.5,edge*.28)
      }
      for(let j=0;j<13;j++){
        const depth=.48+(j+1-phase)*.266
        const p=1/depth
        if(p>end)continue
        const bar=endRail?h*.036:0,x=endRail?i+.134*d:i
        rail(x,p,1/(depth+.089),endRail?'#c5faff':'#c2e5ffbf',.5+p*4,bar)
        if(endRail){
          const [lx,ly]=point(x,p,bar)
          glow(lx,ly,8+p*26,2+p*13,'#6abbff9d')
          line([point(x,p),point(x,p,h*.074)],'#082043',2*p+1)
        }
      }
    }
    glow(vanish,horizon,w*.55,h*.14,'#9fcbffde')
    if(menu)return []
    const progress=clamp(s.distance||0)
    const depth=1/(1+1.95*(1-progress))
    const gates=drawGates(s,t,view,point,depth,stride)
    for(let j=(s.items?.length||0)-1;j>=0;j--){
      const item=s.items[j]
      if(item.done||item.at<progress)continue
      const p=1/(1+1.93*(item.at-progress))
      const pull=s.powers?.magnet&&item.type==='crystal'?p**5:0
      const [x,ground]=point(lerp(item.lane+.5,eye,pull),p)
      const size=min(h*.071,stride*.19)*(w<710?.35+.79*p:.13+1.01*p)
      if(x<-size||x>w+size)continue
      if(pull>.048){
        line([[x,ground-size],[origin[0],origin[1]]],'#ffcc7777',1.5)
      }
      pickup(item,x,ground,size,t)
    }
    return gates
  }

  // The illuminated upper signs widen when viewed at range. Their mounting
  // struts lead to the true projected gate feet and hold the HTML text anchors
  // in the safe area, including in a bank or the outside lane in cockpit view.
  function drawGates(s,t,view,point,depth,stride){
    const {pov,turn}=view
    const n=s.lanes||3, narrow=w<720
    const feedback=s.mode==='feedback'||s.mode==='end'
    const open=feedback?1-(s.pass||0):0
    const rise=clamp((depth-.34)/.66)
    const width=w/n*(narrow?.968:.76+.173*rise)
    const y=h*(.228+(narrow?.072:.085)*rise)
    const frames=[]
    const scan=s.fx?.assist??(s.powers?.assist?1:0)
    for(let i=0;i<n;i++){
      const selected=s.lane===i,eliminated=s.disabled===i
      const right=feedback&&i===s.correct
      const color=eliminated?'#ff8293':right?'#69ffd5':feedback&&selected?'#ff6977':selected?'#84fcff':'#86b5ff'
      const aim=w*.5+(i+.5-n/2)*width
      const [center,bottom]=point(i+.5,depth)
      const x=aim+(center-aim)*clamp(.15*(1-rise))*(narrow?0:.45)
      const labelWidth=width*(narrow?.938:.894)
      const height=min(h*(narrow?.143:.105),narrow?48:56)
      const r=width*.475
      const metal=min(12,max(2,r*.054))*(1+.32*rise)
      const top=y-height
      const head=grad(0,top,0,top+height*2,selected?'#062e5c8a':'#0c244785','#07162a35','#162a5800')
      const clip=min(height*.5,r*.19)
      const L=point(i+.035,depth),R=point(i+.965,depth)
      const upper=top-(.20*h*rise+h*open)
      const aperture=[[x-r,upper+clip],[x-r+clip,upper],[x+r-clip,upper],[x+r,upper+clip]]
      // Vented steel supports and transparent refracting gate field.
      const posts=[]
      for(const d of [-1,1]){
        const b=d<0?L:R
        const xx=x+d*(r+open*w*.82)
        const z=xx+(b[0]-xx)*.21
        const tip=[xx,upper+clip]
        const elbow=[z,lerp(upper,bottom,.55)]
        const foot=[b[0]+d*w*.9*open,b[1]+h*.37*open]
        posts.push([tip,elbow,foot])
      }
      if(open<.97){
        g.save()
        g.globalAlpha=1-open
        const [left,rightPost]=posts
        poly([...left.slice().reverse(),...aperture,...rightPost],head)
        for(const [tip,elbow,foot] of posts){
          const X=tip[0],out=X<x?-1:1
          const bevel=metal*(.78+.87*depth)
          const shade=grad(X,upper,foot[0],bottom,'#d1e8fa','#496498','#0e2756','#2b4986')
          const rear=[foot[0]-(foot[0]-w*.5)*.047,foot[1]-metal*1.3]
          const full=[tip,elbow,foot]
          line([tip,elbow,rear],'#011025',bevel*1.24)
          line(full,'#051329',bevel+3)
          line(full,shade,bevel)
          line(full.map(p=>[p[0]-out*bevel*.22,p[1]]),color,selected?2.9:1.55)
          line(full.map(p=>[p[0]+out*bevel*.26,p[1]]),'#172853',bevel*.18)
          for(let k=0;k<3;k++){
            const q=.23+k*.18
            const u=lerp(X,elbow[0],q)
            const v=lerp(tip[1],elbow[1],q)
            line([[u-bevel*.47,v],[u+bevel*.47,v+1.2]],color,1.4)
          }
          const a=metal*.9
          glow(foot[0],foot[1],a*4,a*6,color+'a6')
          poly([[foot[0]-a,foot[1]],[foot[0]-a*.72,foot[1]-2.12*a],[foot[0]+a*.72,foot[1]-2.12*a],[foot[0]+a,foot[1]]],'#071630','#2a4385',1)
          block(foot[0]-a*.54,foot[1]-a*1.14,a*1.08,a*.42,color)
        }
        const header=aperture.map(([u,v])=>[x+(u-x)*(1+open*5),v])
        line(header,'#02142d',metal+3)
        line(header,grad(0,upper-metal*.5,0,upper+metal*.5,'#a1bddb','#335886','#0b254d'),metal)
        line(header,color,selected?3:1.6)
        glow(x,upper,r*.96,height*.45,color+'c0')
        line([[x-r*.54,upper],[x+r*.54,upper]],selected?'#f0ffff':color,2.6)
        g.restore()
      }
      const railY=top+height*1.74
      if(scan&&!feedback){
        g.save()
        g.globalAlpha=scan
        if(eliminated){
          const sweep=(sin(t*5.7)+1)*height*.92
          const beam=grad(x,top+sweep-height*.69,x,top+sweep,'#ff477000','#ff477059')
          block(x-r,top+sweep-height*.69,r*2,height*.69,beam)
          line([[x-r,top+sweep],[x+r,top+sweep]],'#ffa8bb',1.5)
          line([[x-r*.76,railY-6],[x+r*.76,railY+2]],'#ff719b',2.3)
          line([[x-r*.76,railY+2],[x+r*.76,railY-6]],'#ff719b',2.3)
        }
        g.restore()
      }
      // Reflect the same world roll into the DOM's hit target positions.
      const m=g.getTransform()
      frames.push({x:(m.a*x+m.c*y+m.e)/dpr,y:(m.b*x+m.d*y+m.f)/dpr,width:labelWidth})
    }
    return frames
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


  function lens(view,s,t){
    const fx=s.fx||s.powers||{}
    const impact=s.impact||0
    const shieldHit=s.shieldHit||0
    const pass=s.pass||0
    const {pov,turn}=view
    if(fx.slow){
      g.save();g.globalAlpha=fx.slow
      block(0,0,w,h,grad(0,0,w,0,'#7b4afc77','#8975fd0e','#9a78fa09','#986aff77'))
      for(const [u,v,phase] of glitter){
        const q=(phase+t*.19)%1
        if(u>.23&&u<.77)continue
        const x=u*w+(u-.5)*cos(t+phase)*40,y=(v+.06*sin(phase+t))*h
        line([[x,y],[x+q*13*(u-.5),y+q*8]],'#e8d8ff96',1+q)
      }
      g.restore()
    }
    if(fx.shield&&pov){
      // Honeycomb film on the edges of the canopy.
      const r=clamp(w*.017,9,20)
      g.save();g.globalAlpha=fx.shield*pov
      for(let d=0;d<2;d++)for(let i=0;i<3;i++)for(let k=0;k<h/r*.46;k++){
        const x=d*w+(d?-1:1)*r*1.56*i
        const y=r*1.78*(k+i%2*.5)
        const hex=[]
        for(let j=0;j<6;j++)hex.push([x+cos(tau*j/6)*r,y+sin(tau*j/6)*r])
        const pulse=.48+.52*(.5+.5*cos(i+k*.7-t*2))
        poly(hex,'#4cd5ff22','#71ebff69',pulse)
      }
      g.restore()
    }
    if(pass||impact||shieldHit){
      const c=shieldHit?'#79eaff':impact?'#ff3d1e':s.last?.right?'#56ffd1':'#ff784b'
      g.save()
      g.globalAlpha=min(.7,max(pass*.36,impact,shieldHit))
      block(0,0,w,h,grad(0,0,w,0,c+'dc',c+'12',c+'00',c+'12',c+'dc'))
      if(shieldHit){
        const strength=1-shieldHit
        for(let i=0;i<3;i++){
          const r=max(0,strength-i*.085)*w*.68
          if(r>0)oval(w*.5,h*.5,r,r*.63,null,'#99faff',3.4/(i+1))
        }
      }
      g.restore()
    }
    if(pov>0)paintFlightDeck(g,w,h,s,t,view,brush)
  }

  function draw(t,s,dt=0){
    if(!w||!h)resize()
    if(!w||!h)return {gates:[]}
    g.setTransform(dpr,0,0,dpr,0,0)
    g.lineJoin='round'
    reduced=s.reduced
    if(reduced)t=0
    const menu=s.mode==='menu',preview=s.mode==='preview'||s.mode==='thumbnail',show=menu||preview
    const small=w<700
    const {lane=1,ship=lane,lanes=3}=s
    laneCount=lanes
    const offset=show?0:(ship+.5)/lanes-.5
    const pov=show?0:clamp(s.pov??(s.camera==='cockpit'?1:0))
    const turn=reduced||show?0:clamp(s.turn??0,-1,1)
    const impact=reduced?0:s.impact||0
    const speed=show?1:clamp(s.speed||1,.4,2.65)
    const surge=clamp((speed-1)/1.5)
    const motion=(s.mode==='flying'?speed:menu?.35:.18)*(s.powers?.slow?.7:1)
    if(!reduced)deckSpeed+=dt*motion*.66
    const altitude=416+15*sin((s.travel||0)*.64)-abs(turn)*3
    const phase=(s.travel||0)%48
    const dusk=show||reduced?0:clamp((min(phase,48-phase)-6)/12)
    const view={pov,turn,offset,surge,altitude,dusk:dusk*dusk*(3-2*dusk)}
    // The landscape banks independently of the pilot's instruments. A small
    // camera displacement absorbs collisions without shaking the answer text.
    g.save()
    const bank=-turn*min(.044,h/w*.071)
    g.translate(w*.5,h*.5+(impact*6*sin(52*t)))
    g.rotate(bank)
    g.translate(-w*.5,-h*.5)
    environment(preview?'preview':menu?'menu':'play',t,deckSpeed,view)
    const gates=preview?[]:runway(s,t,deckSpeed,menu,view)
    g.restore()
    let x,y,size
    if(show){
      x=w*(preview||small?.5:.705)
      y=h*(preview?.49:small?.31:.51)
      size=preview?min(w*.34,h*(h<270?.39:.47)):small?min(w*.32,h*.219):min(w*.22,h*.455)
      glow(x,y,size*1.55,size*.85,'#131d428e')
    }else{
      x=view.x
      y=h*(.791+surge*.015)+bank*(x-w*.5)
      size=min(w/lanes*(small?.416:.336),h*.197)*(1-.084*surge)
    }
    wakeX=x;wakeY=y-pov*h*.24
    if(pov<.93){
      // The cockpit approaches the viewer as the camera moves through it.
      drawAircraft(g,x,y+h*pov*.88,size*(1+pov*1.81),s,t,show)
    }
    for(let i=pulses.length-1;i>=0;i--){
      const a=pulses[i]
      a.age+=dt
      if(a.age>.48||reduced){pulses.splice(i,1);continue}
      const q=a.age/.48
      g.globalAlpha=(1-q)**2
      const r=size*(.4+q*1.95)
      glow(a.x,a.y,r*1.6,r,a.color+'6b')
      oval(a.x,a.y,r,.72*r,null,a.color,2+(1-q)*4)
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
    if(!show)lens(view,s,t)
    return {gates}
  }
  function burst(lane,color='#81f8ff'){
    if(reduced)return
    const x=wakeX||w*(lane+.5)/laneCount
    const y=wakeY||h*.77
    pulses.push({x,y,color,age:0})
    for(let i=0;i<44;i++){
      const a=tau*random(),speed=70+235*random()
      particles.push({x,y,dx:speed*cos(a),dy:speed*sin(a)-100,life:.38+random()*.52,color:i%3?color:'#f1fcff',size:1.1+2*random()})
    }
  }
  return {draw,burst,destroy(){observer.disconnect();sky=nightSky=clouds=skyline=glitter=null;particles=[];pulses=[]}}
}
