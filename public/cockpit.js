// Signal Run interior. Aircraft-local coordinates are right, down and forward.
// All parts share a pinhole camera at the pilot's eye. Lever pivots, the nose
// and the inclined instrument faces are defined at different depths.
const deckTypes={
  // instrument light, stripe, half-width, nose reach, side console tilt
  vector:  ['#6be9ff','#175efb',175,1,.26],
  prism:   ['#6affdf','#01b7b1',157,.88,.19],
  falcon:  ['#ffac70','#f34829',150,1.12,.34],
  nova:    ['#d2acff','#8948e6',199,.84,.15],
  kestrel: ['#9bdcff','#286dec',154,1.1,.36],
  wraith:  ['#ef98ff','#914ad9',188,.95,.31],
  atlas:   ['#ffcb61','#ff9226',226,.81,.14],
  solstice:['#9effe7','#09aa94',202,.91,.2]
}
const deckPaint={
  ember:['#ffe8cd','#fc9853','#ed3027'],
  ion:['#b1f5f5','#5eb1b4','#11c697'],
  aurora:['#f5d6ff','#bd84eb','#ae3fff']
}
const deckSides=[-1,1]
const deckRim=(x,y,w,h,r=4)=>[[x+r,y],[x+w-r,y],[x+w,y+r],[x+w,y+h-r],[x+w-r,y+h],[x+r,y+h],[x,y+h-r],[x,y+r]]

export function paintFlightDeck(g,w,h,s,t,view,brush){
  const {grad,block,poly,line,oval,glow}=brush
  const {min,max,abs,sin,cos,PI,round}=Math
  const {pov,turn,surge,altitude,dusk=0,approach}=view
  const [light,trim,width,reach,tilt]=deckTypes[s.craft]||deckTypes.vector
  const stealth=s.craft==='wraith'
  const [silver,paint,stripe]=deckPaint[s.skin]||(stealth?['#849bb3','#384767',trim]:['#e4f4ff','#879eb9',trim])
  const metal='#50647e',edge='#99b4c9',black='#020610',ink='#060d19',white='#edfaff',gold='#ffbc55',cyan='#78faff'
  const fx=s.fx||s.powers||{}
  const impact=s.reduced?0:s.impact||0
  const speed=round(s.kmh||0),power=min(1,speed/1100)
  const warn=impact>.15||s.lives===1||approach?.next?.type==='hazard'&&approach.next.aligned
  const status=warn?'#ff5b52':fx.shield?'#86fffd':light
  const ambient=dusk>.6?'#3b5493':'#7993b3'
  const compact=w/h<1.55
  const scale=min(w/(compact?816:1120),h/550)
  const half=w*.5/scale
  const jitter=s.reduced?0:sin(t*42)*(.17+surge*.44)+impact*3*sin(55*t)
  const eyeX=turn*19,eyeY=jitter-abs(turn)*2
  const horizon=h-350*scale
  const tipY=(.502*h-horizon)/scale
  const F=700
  const project=([x,y,z])=>[(x-eyeX)*F/z,(y-eyeY)*F/z]
  const steel=(x,y,u,v)=>grad(x,y,u,v,'#070e19','#283a53',ambient,'#1b2a42','#060c18')
  const bolt=(x,y,r=3)=>{
    oval(x,y,r,r,black,metal,1)
    line([[x-r*.6,y+r*.4],[x+r*.55,y-r*.4]],edge,.86)
  }
  const caption=(text,x,y,sz,color=white,align='center')=>{
    g.font='bold '+sz+'px Consolas,monospace'
    g.textAlign=align;g.textBaseline='middle';g.fillStyle=color
    g.fillText(String(text),x,y)
  }
  // A projected mount yields a point on the face, plus the local tangent
  // plane used to engrave its scales and text. Positive lift is toward the eye.
  function mount([x,y,z],dx,dy){
    const at=(a,b,lift=0)=>project([x+dx[0]*a+dy[0]*b,y+dx[1]*a+dy[1]*b,z+dx[2]*a+dy[2]*b-lift])
    function paint(a,b,render,lift=0){
      const [u,v]=at(a,b,lift),[r,q]=at(a+1,b,lift),[m,n]=at(a,b+1,lift)
      g.save();g.transform(r-u,q-v,m-u,n-v,u,v);render();g.restore()
    }
    // Draw a solid chamfered casting, including its edge, shadow and lip.
    function cast(x,y,w,h,thick,face,r=4){
      const outline=deckRim(x,y,w,h,r)
      const near=outline.map(([a,b])=>at(a,b,thick))
      const far=outline.map(([a,b])=>at(a,b))
      poly(far,black,black,2)
      for(let i=0;i<8;i++){
        const j=(i+1)%8
        poly([far[i],far[j],near[j],near[i]],i===0?metal:i>=6?'#233046':'#0a1220')
      }
      poly(near,face,black,1.6)
      line([near[7],near[0],near[1],near[2]],'#afcced9f',1.15)
    }
    return {at,paint,cast}
  }

  function nose(){
    // Radome, chine, upper fuselage and pitot tube beyond the glass. A
    // steeper sightline on tall phones keeps the tip above the cowling.
    const length=3150*reach
    const body=(a,q,height=0)=>{
      const z=900+(length-900)*q
      const r=width*1.12*(1-max(0,q)**1.46)*(.96+.1*sin(q*PI))
      const y=231+(tipY*length/F-231)*q
      return project([a*r,y+(a*a*28-height)*(1-q),z])
    }
    const tip=body(0,1)
    if(!stealth){
      line([[tip[0],tip[1]-11],tip],black,2.6)
      line([[tip[0]-.5,tip[1]-12],tip],white,1)
    }
    for(const d of deckSides){
      const patch=(l,r,near,far,c)=>poly([body(l*d,near),body(r*d,near),body(r*d,far),body(l*d,far)],c)
      const hull=[0,.12,.31,.58,.78,.91,1]
      for(let k=0;k<7;k++){
        const l=k/7,r=(k+1)/7
        const strip=[...hull.map(q=>body(d*l,q)),...hull.map(q=>body(d*r,q)).reverse()]
        const shade=d<0?[silver,silver,silver,paint,paint,metal,ink]:[silver,silver,paint,paint,metal,'#334d70',ink]
        poly(strip,shade[k],shade[k],.7)
      }
      for(let j=1;j<hull.length;j++){
        const a=hull[j-1],b=hull[j]
        patch(.12,.28,a,b,stripe)
        patch(.32,.35,a,b,'#354664')
        patch(.70,.75,a,b,light)
        if(j<5){
          line([body(0,a),body(.45*d,a+.028),body(d,a+.02)],'#1e3453af',1.1)
        }
      }
      for(let i=0;i<6;i++)patch(.48,.64,.105+i*.027,.119+i*.027,ink)
      const ridge=[body(d*.03,1),body(d*.025,0),body(0,0)]
      poly(ridge,d>0?white:metal)
      line(hull.map(q=>body(d,q)),'#acdaf8',1)
      // Canted chine extensions beside the forward fuselage. The upper lips,
      // inset cooling grills and equipment rails share the same deck surface.
      const ledge=tipY*.62+168*.38
      const root=width*.86+33
      const lip=mount([d*root,ledge*2.2,1540],[d*1.25,.37,-.47],[-d*.16,(226-ledge*2.2)/200,-3.1])
      const p=lip.at
      const shell=[p(0,0),p(19,11),p(190,175),p(176,200),p(-19,200)]
      poly(shell,grad(0,ledge,0,184,silver,paint,metal),ink,1.4)
      poly([shell[0],p(19,30),p(4,200),shell[4]],grad(0,ledge,0,175,metal,ink))
      poly([p(13,19),p(45,49),p(66,200),p(17,200)],stripe)
      poly([p(52,59),p(62,67),p(92,200),p(81,200)],silver)
      line([shell[0],shell[1],shell[2]],white,2)
      line([p(80,80),p(140,200)],metal,1.6)
      line([p(88,88),p(149,200)],silver,1.2)
      for(let j=0;j<5;j++){
        const y=49+j*12
        line([p(24,y),p(39+j*1.7,y)],ink,2)
      }
      const pod=p(10,27)
      glow(...pod,15,6,light+'ba')
      line([p(7,27),p(18,27)],light,2)
      const activation=max(fx.magnet||0,fx.assist||0,fx.double||0,fx.slow||0,fx.shield||0)
      if(activation>.03){
        const p=lip.at(65,96,78)
        p[1]-=42*activation
        g.save();g.translate(...p);g.scale(d,1);g.globalAlpha*=activation
        const hue=fx.magnet?gold:fx.double?'#fff2b5':fx.slow?'#ceabff':cyan
        poly([[-17,72],[-15,3],[-8,-5],[8,-5],[15,3],[24,72]],steel(-17,0,20,0),ink,2)
        if(fx.magnet){
          for(let k=0;k<6;k++)oval(0,4+k*6,16,4,'#a45c1e',gold,2)
        }else if(fx.assist){
          oval(0,10,11,11,ink,edge,2);oval(0,10,7,7,cyan)
          line([[0,10],[sin(t*3)*25,-15]],cyan,1.3)
        }else for(let i=0;i<5;i++)block(-9,i*7+1,18,3,hue)
        glow(0,4,27,22,hue+'83')
        g.restore()
      }
    }
    if(dusk){
      g.save();g.globalAlpha*=dusk*.43
      poly([body(-1,0),body(-1,.4),tip,body(1,.4),body(1,0)],'#142863')
      g.restore()
    }
  }

  function windshield(){
    const top=-horizon/scale,bottom=350
    // The canopy bow curves out of sight above the pilot. The two inner
    // rails extend towards the nose, leaving glass visible on both sides.
    for(const d of deckSides){
      g.save();g.scale(d,1)
      const jamb=half*(compact?.90:.84)
      const roof=[[half*1.04,top-40],[half*.81,top-10],[half*.958,top+29],[half*1.02,top+83]]
      poly(roof,steel(half*.91,top-13,half*.89,top+42),black,2.4)
      line([[half*.84,top-7],roof[2],roof[3]],edge,1.6)
      // Faint ghost of the instrument lighting reflected on the canopy.
      g.save();g.globalAlpha*=.064+.03*dusk
      g.translate(half*.71,128);g.transform(.96,-.34,.18,1,0,0)
      poly(deckRim(-62,-23,124,46,7),light)
      for(let i=0;i<6;i++)block(-56+19*i,-31,15,5,light)
      line([[-54,-9],[-20,-9],[-10,1],[15,1],[20,-5],[48,-5]],white,1.4)
      oval(-38,5,11,11,null,white,2)
      g.restore()
      const seal=[[half*1.08,top+(bottom-top)*.31],[jamb,153],[jamb*.765,233],[jamb*.55,296]]
      const back=seal.map(([x,y],i)=>[x+12+i*8,y+7])
      poly([...seal,...back.slice().reverse()],steel(jamb-40,105,jamb+56,159),black,3)
      line(seal,'#9bb8cb',1.8)
      line(back,black,6)
      line([[jamb+15,151],[jamb*.77+19,233]],metal,5)
      poly([[half*.95,top+7],[half,top+23],[half,top+56],[half*.65,top+129]],'#c5ebff0d')
      line([[half*.95,top+29],[half*.67,top+111]],'#d7faff22',1.4)
      const joint=[jamb+8,158]
      g.save();g.translate(...joint);g.rotate(-.78)
      poly(deckRim(-32,-13,75,30,7),grad(0,-14,0,17,edge,'#33485e','#0b1225'),black,2)
      for(const x of [-21,29])bolt(x,1,4)
      block(-11,-4,29,9,ink)
      for(let j=0;j<4;j++)block(-9+j*6.5,-2,4,5,j>1?metal:status)
      g.restore()
      const sill=[[half*1.08,124],[jamb,184],[half*.50,232],[0,263],[0,500],[half*1.2,500]]
      poly(sill,grad(0,144,0,366,ambient,'#131e30','#060c17',black),black,4)
      line(sill.slice(0,4),'#adcfed',2)
      line([[half+12,171],[jamb,201],[half*.66,235]],ink,10)
      line([[half+12,171],[jamb,201],[half*.66,235]],light,2)
      for(let j=0;j<5;j++)bolt(half*(.885-.039*j),217+j*5)
      g.restore()
    }
    if(s.shieldHit>.01)glow(0,98,half,355,'#96faff8c')
    else if(impact>.1)glow(0,240,half,208,'#ff3a2269')
  }

  function horizonGauge(r){
    oval(0,0,r+10,r+10,steel(-r,-r,r,r),black,2)
    oval(0,0,r+6,r+6,'#050812',edge,.8)
    oval(0,0,r,r,'#0f5e9e',metal,2)
    g.save();g.clip()
    g.rotate(-turn*.54)
    g.translate(0,(surge-.45)*6+eyeY)
    block(-r,-r,r*2,r,grad(0,-r,0,0,'#082a51','#1388bc'))
    block(-r,0,r*2,r*1.4,grad(0,0,0,r,'#b77548','#46251c'))
    line([[-r,0],[r,0]],white,1.7)
    for(let i=-4;i<=4;i++)if(i){
      const a=i%2?9:18
      line([[-a,9*i],[a,9*i]],'#e7f9ff',1.2)
    }
    g.restore()
    for(let i=-6;i<=6;i++){
      const a=i*.235,k=r-(i%2?3:9)
      line([[sin(a)*(r+3),-cos(a)*(r+3)],[sin(a)*k,-cos(a)*k]],white,1.45)
    }
    const bird=[[-r*.85,0],[-14,0],[-8,6],[0,0],[8,6],[14,0],[r*.85,0]]
    line(bird,ink,5);line(bird,'#ffd27e',2.5)
    poly([[-5,-r+5],[0,-r+13],[5,-r+5]],gold)
    glow(-r*.32,-r*.55,r*.6,r*.27,'#dafdff3a')
  }
  function dial(r,ratio,lit){
    oval(0,0,r+4,r+4,steel(-r,-r,r,r),ink,2)
    oval(0,0,r,r,ink,metal,2)
    for(let i=0;i<=20;i++){
      const a=(i/20-.5)*4.8, u=sin(a),v=-cos(a)
      const end=r-(i%5?4:9)
      line([[u*(r-1),v*(r-1)],[u*end,v*end]],i>17?gold:lit,i%5?1:2)
    }
    const a=(ratio-.5)*4.8
    line([[0,0],[sin(a)*(r-5),-cos(a)*(r-5)]],gold,2.3)
    oval(0,0,4,4,metal,edge,1.2)
  }

  function instruments(){
    const span=compact?133:178
    // Back of the panel, soft-touch glare shield and its folded leading edge.
    const center=mount([0,191,700],[1,0,0],[0,.88,-.18])
    for(const d of deckSides){
      const profile=[[0,230,898],[89,230,898],[span+146,204,727],[span+217,192,578],[span+176,351,525],[0,451,694]]
      const fascia=profile.map(([x,y,z])=>project([d*x,y,z]))
      poly(fascia,grad(0,162,0,371,'#283c55','#0a1121','#080c16'),black,3)
      line(fascia.slice(0,4),edge,2)
      const brow=profile.slice(0,4).map(([x,y,z])=>project([x*d,y-25,z-26]))
      poly([...brow,...fascia.slice(0,4).reverse()],grad(0,145,0,221,ambient,'#162335',black),ink,1.5)
      line(brow,'#acc8dc',1.4)
      for(let k=0;k<6;k++){
        const z=856-k*10
        line([project([d*(110+k*10),204-k*.7,z]),project([d*(120+k*10),211-k*.7,z-7])],ink,2.9)
      }
    }
    const gaugeR=compact?45:49
    center.cast(-82,-20,164,220,12,grad(0,171,0,365,'#556b84','#121d2e','#060b12'),16)
    center.paint(0,0,()=>{
      poly(deckRim(-68,-13,136,30,6),'#061323',metal,1.5)
      caption((s.craft||'vector').toUpperCase(),0,2,compact?17:14,light)
      for(const d of deckSides)for(let k=0;k<3;k++){
        const x=d*(48+k*7)
        block(x-2,-3,4,10,k<=(s.combo||0)?light:metal)
      }
      for(const d of deckSides)for(const y of [32,136])bolt(d*63,y,4)
      glow(0,5,75,20,light+'45')
      g.translate(0,82);horizonGauge(gaugeR)
    },12)
    for(const d of deckSides){
      // Port and starboard displays face inward. Their glass reflects sky light.
      const side=mount([d*(84+span*.5),205-span*.12,685-span*tilt*.5],[1,-.12*d,-tilt*d],[0,.81,-.155])
      side.cast(-span*.5,-7,span,166,11,steel(-270,180,230,290),9)
      const mw=span-20
      side.cast(-mw*.5,7,mw,115,18,'#010811',7)
      side.paint(0,67,()=>{
        const edgeX=mw*.5-4
        poly(deckRim(-edgeX,-55,edgeX*2,102,6),grad(0,-55,0,50,'#0d3043','#051220','#071b29'),'#3c7083',1)
        for(let i=0;i<19;i++)block(-edgeX+2,-51+i*5,edgeX*2-4,.65,'#9becff11')
        if(d<0)engineDisplay(edgeX)
        else routeDisplay(edgeX)
        poly([[-edgeX+6,-53],[edgeX-6,-53],[edgeX-5,-38],[-edgeX+3,-21]],'#d5f8ff0f')
        for(let j=0;j<6;j++){
          const x=(j-2.5)*mw/6
          poly(deckRim(x-7,61,14,14,2),metal,black,1.8)
          block(x-4,65,8,3,j<(s.lives??3)?light:'#273750')
        }
      },18)
      side.paint(0,0,()=>{
        for(const k of deckSides)for(const y of [3,143])bolt((span*.5-8)*k,y)
      },12)
      side.paint(0,-15,()=>{
        for(let i=0;i<9;i++){
          const x=(i-4)*(span-12)/9
          const active=i/9<power
          block(x-6,0,13,8,black)
          block(x-5,2,11,4,active?i>6?gold:status:metal)
        }
      })
    }
  }
  function engineDisplay(x){
    const at=-x+9
    caption('KM/H',at,-38,compact?16:12,light,'left')
    caption(speed,at,-8,compact?31:35,white,'left')
    if(!compact){
      g.save();g.translate(x-34,-18)
      dial(25,power,light)
      g.restore()
    }
    line([[at,14],[x-8,14]],'#45677b',1)
    caption('ALT',at,30,compact?14:12,light,'left')
    caption(round(altitude)+' M',x-8,30,compact?16:18,white,'right')
  }
  function routeDisplay(x){
    const n=s.lanes||3
    const radarWidth=compact?43:57
    const meters=approach?.meters??1000*(1-s.distance)
    const eta=approach?.seconds??meters*3.6/max(1,speed)
    const start=x-radarWidth-4,step=radarWidth/n
    const lane=approach?.lane??s.lane
    const fs=compact?14:17
    const at=-x+6
    caption('GATE',at,-38,compact?14:12,light,'left')
    caption(round(meters)+'m',at,-15,fs,white,'left')
    caption((Math.ceil(eta*10)/10).toFixed(1)+'s',at,9,fs,meters<160?gold:cyan,'left')
    for(let k=0;k<n;k++){
      const l=start+k*step
      block(l+1,-48,step-2,87,k===lane?'#1d5065':'#03121e')
      block(l+1,28-meters*.074,step-2,2,k===lane?cyan:metal)
    }
    for(const item of s.items||[]){
      if(item.done)continue
      const cx=start+step*(item.lane+.5)
      const y=28-(item.at-s.distance)*74
      if(item.type==='hazard')poly([[cx-4,y+3],[cx,y-4],[cx+4,y+3]],'#ff5774')
      else if(item.type==='box')block(cx-3,y-3,6,6,gold)
      else poly([[cx,y-4],[cx+3,y],[cx,y+4],[cx-3,y]],cyan)
    }
    const px=start+((s.ship??s.lane)+.5)*step
    line([[px-4,37],[px,30],[px+4,37]],white,1.8)
    const active=fx.shield?'SHIELD':fx.magnet?'MAG':fx.slow?'SLOW':fx.assist?'SCAN':fx.double?'2×':''
    caption(active||(s.lives==null?'FREE':s.lives===1?'1 LIFE':s.lives+' LIVES'),at,32,compact?12:13,status,'left')
  }

  function switchBank(d){
    const x=compact?224:296
    const bank=mount([d*x,190,644],[d*.76,-.13,-.36],[0,.49,-.48])
    bank.cast(0,0,312,209,11,grad(0,197,0,400,'#1a2c43','#101826','#03070d'),10)
    for(let j=0;j<3;j++){
      const y=j*54+10
      bank.cast(10,y,205,48,15,'#0a1020',5)
      for(let i=0;i<7;i++){
        const X=27+i*28
        const c=(j*5+i+round(reach*10))%6
        const color=c===2?gold:c===0?status:c>2?light:metal
        bank.paint(X,y+23,()=>{
          poly(deckRim(-11,-17,22,35,3),grad(0,-16,0,18,'#38485e','#141c29'),black,1.5)
          block(-7,-13,14,4,color)
          if(c!==1)glow(0,-12,14,9,color+'5d')
          if(j===1){
            oval(0,5,8,7,'#111321',edge,1)
            line([[0,6],[c-4,-1]],white,1.2)
          }else{
            block(-4,-5,8,18,black)
            const v=c%2?3:10
            line([[0,7],[0,v-5]],edge,5)
            block(-6,v-5,12,4,'#d0dfef')
          }
        },15)
      }
    }
    if(half>684){
      for(let i=0;i<2;i++)bank.paint(262,46+i*80,()=>dial(30,i?power:min(1,altitude/560),i?gold:cyan),17)
    }
  }

  function lever(d){
    const x=compact?231:312
    const stick=d>0
    // Rotate a mechanical linkage around a fixed pivot below the visible seat.
    const rotation=stick?turn*.35:0
    const pitch=stick?.08:(power-.54)*.69
    const forward=sin(pitch),upright=cos(pitch)
    const basisX=[cos(rotation),sin(rotation),-.13*d]
    const basisY=[-sin(rotation)*upright,cos(rotation)*upright,-forward]
    const length=stick?120:93
    const lift=stick?0:power*18
    const base=[d*x,278,508]
    const top=base.map((v,i)=>v-length*basisY[i])
    top[1]-=lift
    const rig=mount(top,basisX,basisY)
    const width=stick?14:21
    rig.cast(-width,8,width*2,139,14,steel(...rig.at(-width,80),...rig.at(width,80)),5)
    for(let i=0;i<8;i++){
      const y=36+i*9
      rig.cast(-width-2,y,width*2+4,5,19,i%3===0?'#45546b':'#17263c',2)
    }
    if(stick){
      rig.cast(-34,-18,68,57,19,steel(...rig.at(-32,-14),...rig.at(32,8)),13)
      rig.cast(-30,-12,60,46,32,grad(0,194,0,296,'#374a62','#0d1824','#192b39'),10)
      rig.paint(0,9,()=>{
        oval(-12,0,13,13,ink,edge,1)
        oval(-12,0,10,10,grad(0,-10,0,10,'#ffb995','#df351e','#92232b'),black,1)
        line([[-17,-6],[-14,-8],[-9,-8]],'#ffcabe',1.7)
        poly(deckRim(6,-10,16,20,4),metal,black,1.5)
        for(let i=0;i<3;i++)block(8,-7+i*5,12,2.4,i<2?cyan:status)
        for(const d of deckSides)block(d*16-9,15,16,2.5,black)
        glow(14,0,14,10,light+'3e')
      },33)
      rig.paint(0,0,()=>{
        line([[-26,-6],[-18,-14],[15,-14]],edge,1.1)
      },31)
    }else{
      for(const side of deckSides){
        const x=side*24
        rig.cast(x-23,-10,46,44,19,steel(...rig.at(0,-8),...rig.at(0,36)),7)
        rig.cast(x-21,-6,42,38,27,'#141c2a',6)
        rig.paint(x,0,()=>{
          for(let j=0;j<5;j++)block(-16,j*6,32,3,j?metal:gold)
          for(let j=0;j<3;j++)block(-14+j*11,-11,7,3,j/3<power?gold:ink)
        },28)
      }
    }
  }

  g.save()
  g.globalAlpha*=pov
  g.translate(w*.5,horizon+h*(1-pov)*.73)
  g.scale(scale,scale)
  g.rotate(turn*.036)
  g.lineJoin='round'
  nose()
  windshield()
  instruments()
  for(const d of deckSides)switchBank(d)
  for(const d of deckSides)lever(d)
  if(fx.shield>.1||warn){
    const col=warn?'#ff7060':'#43dffa'
    glow(0,174,130,51,col+'3c')
    for(const d of deckSides)glow(half*d,192,half*.32,178,col+'48')
  }
  g.restore()
}
