// Project the console in aircraft space. The sight and horizon respond to the
// inertial frame while controls move in the pilot's frame of reference.
export function paintFlightDeck(g,w,h,s,t,view,brush){
  const {grad,block,poly,line,oval,glow}=brush
  const {min,max,cos,sin,PI,round,abs}=Math
  const {pov,turn,surge,altitude}=view
  const metal='#495f7c',ink='#030918',cyan='#78f7ff',white='#d9f6ff',orange='#ffc17f'
  const airframes={
    vector:['#78e6ff',1],prism:['#89f3de',2],falcon:['#ff9c64',3],nova:['#ffca7a',4],
    kestrel:['#d4ff81',2],wraith:['#c39aff',1],atlas:['#ffb755',4],solstice:['#ffea92',3]
  }
  const [accent,style]=airframes[s.craft]||airframes.vector
  const fx=s.fx||s.powers||{}
  const speed=round(s.kmh||0)
  const throttle=min(1,speed/1100)
  const warning=s.impact>.14||s.lives===1
  const small=w<730||h<310
  const scale=min(w/(small?620:1160),h/(small?500:546))
  const roof=158*scale, cx=w*.5
  const color=warning?'#ff927c':s.shieldHit>.2?'#a1ffff':accent
  const pressure=s.reduced?0:(1+surge)*sin(t*43)*.35+turn*1.5
  const shelf=h-roof+pressure+roof*(1-pov)*1.2
  const beam=grad(0,-10,0,165,'#5b7796','#182942','#050b18','#111d2e')
  function text(str,x,y,size,c=white,align='center',bold=600){
    g.fillStyle=c;g.font=bold+' '+size+'px Consolas, monospace'
    g.textAlign=align;g.textBaseline='middle'
    g.fillText(String(str),x,y)
  }
  function rim(x,y,a,b,cut=7){
    return [[x+cut,y],[x+a-cut,y],[x+a,y+cut],[x+a,y+b-cut],[x+a-cut,y+b],[x+cut,y+b],[x,y+b-cut],[x,y+cut]]
  }
  function dial(x,y,r,fill,edge,sz){
    oval(x,y,r,r,fill,edge,sz)
  }
  function panel(x,y,a,b){
    poly(rim(x-5,y-5,a+10,b+10,8),grad(x,y,x,y+b,'#6f879f','#233349','#060c19'),ink,2)
    poly(rim(x-2,y-2,a+4,b+4,6),ink)
    poly(rim(x,y,a,b,4),grad(0,y,0,y+b,'#0c2c43','#041928','#061222'),'#264d68',1)
    for(let i=y+6;i<y+b-3;i+=5)block(x+2,i,a-4,.6,'#74e4ff14')
    poly([[x+6,y],[x+a-6,y],[x+a-6,y+b*.17],[x+6,y+b*.38]],'#bde8ff09')
  }
  function lamp(x,y,c,len=10){
    block(x-1.5,y-1.5,len+3,6,ink)
    block(x,y,len,3,c)
    if(c!==metal)glow(x+len/2,y+1.5,len*1.6,8,c+'5f')
  }
  function rivet(x,y){
    dial(x,y,3.7,ink,metal,1);line([[x-1.5,y+1],[x+1.5,y-1]],'#9bacc4',1)
  }
  g.save()
  g.globalAlpha=pov
  // Laminated canopy, painted braces and locking mechanism.
  const margin=min(w*.048,h*.095)
  const shade=grad(0,0,0,h*.18,'#071b50aa','#85c8ff19','#bcdfff00')
  block(0,0,w,h*.18,shade)
  for(const d of [-1,1]){
    g.save()
    g.translate(d===-1?0:w,0)
    g.scale(-d,1)
    const b=margin+(style-2)*1.2
    const path=[[b*3.85,0],[b*1.12,h*.061],[b*.43,h*.177],[b*.22,h*.59],[b*1.75,shelf+roof*.3]]
    poly([[0,0],...path,[0,h]],grad(0,0,b*3,0,'#050815','#152841','#35455a'))
    line(path,'#081120',max(4,b*.46))
    line(path,'#7087a2',max(1.5,b*.17))
    line(path,'#1d344f',max(1,b*.11))
    line([[b*3.65,1],[b*1.23,h*.067],[b*.72,h*.15]],accent,1.3)
    poly([[b*3.8,0],[b*6.45,0],[b*.51,h*.42],[b*.7,h*.2]],'#d7f7ff11')
    line([[b*1.08,h*.56],[b*1.78,h*.644],[b*3.05,shelf+roof*.24]],'#b8e9ff37',2)
    // Retractable armored cheek plates.
    if(s.upgraded||fx.armor){
      const q=1+(fx.armor||0)*1.2
      poly([[0,h*.42],[b*q,h*.535],[b*q*1.6,h*.673],[0,h*.74]],grad(0,0,b*q,0,'#121d2e','#5a7590','#102341'),ink,2)
      line([[0,h*.44],[b*q,h*.559],[b*q*1.28,h*.61]],accent,2)
    }
    g.restore()
  }
  // Combiner glass and a world-relative flight path marker.
  const sightY=.31*h+shelf*.39
  const sightScale=min(w*.00155,h*.00202)
  g.save();g.translate(cx,sightY);g.scale(sightScale,sightScale)
  const sightW=small?87:128
  const foot=(shelf-sightY)/sightScale
  poly([[-sightW+14,foot+20],[-sightW,-28],[-sightW+20,-46],[sightW-20,-46],[sightW,-28],[sightW-14,foot+20]],grad(0,-40,0,foot,'#64eaff09','#2cb9ff2b','#46cfff4a'),'#96eeffa1',1.4)
  g.save();g.rotate(-turn*.26)
  for(const d of [-1,1]){
    for(const y of [-22,1,24]){
      const a=y===1?55:38
      line([[d*24,y],[d*a,y],[d*a,y+3]],'#aafffaba',1.5)
    }
  }
  g.restore()
  g.save();g.translate(-turn*16,0)
  dial(0,0,7,'#06152844',cyan,2)
  line([[-15,0],[-7,0]],white,2);line([[7,0],[15,0]],white,2);line([[0,-7],[0,-13]],white,2)
  g.restore()
  if(!small){
    text(speed,-80,1,17,white);text(round(altitude),80,1,17,white)
    text('KM/H',-80,16,11,cyan);text('ALT M',80,16,11,cyan)
  }
  g.restore()
  // Console sidewalls and deck coaming.
  for(const d of [-1,1]){
    g.save();g.translate(cx,shelf);g.scale(d,1)
    const end=w*.5,depth=roof
    const rail=[[0,depth*.39],[end*.37,depth*.29],[end*.54,depth*.395],[end*.83,depth*.2],[end,-depth*.2]]
    poly([...rail,[end,depth*1.3],[0,depth*1.3]],grad(0,0,0,depth,'#40536f','#16233b','#080e1b','#151b26'),ink,3)
    line(rail,'#84a7be',1.7)
    line([[end*.72,depth*.37],[end*.85,depth*.27],[end,0]],color,2)
    for(let j=0;j<7;j++){
      const x=end*(1-j*.013),y=depth*(.12+j*.063)
      line([[x,y],[x+end*.033,y+depth*.17]],'#090e1b',2)
    }
    g.restore()
  }
  g.translate(cx,shelf)
  g.scale(scale,scale)
  const half=w*.5/scale
  const wide=!small
  const faceWidth=wide?352:267
  const edge=faceWidth
  const base=[[-edge-8,171],[-edge+1,45],[-edge+21,29],[-118,21],[-92,0],[92,0],[118,21],[edge-21,29],[edge-1,45],[edge+8,171]]
  poly(base,beam,'#020918',4)
  line(base.slice(1,-1),'#7798b4',2)
  line([[-97,17],[-88,8],[88,8],[97,17]],accent,2)
  glow(0,24,117,33,accent+'2a')
  const r=wide?52:40
  const live=s.mode==='flying'
  // Artificial horizon, pitch bars, bank ticks and fixed aircraft symbol.
  dial(0,88,r+8,'#040f20','#5f7895',2)
  dial(0,88,r,'#135484',cyan,1.3)
  g.save();g.clip();g.translate(0,88);g.rotate(-turn*.44)
  g.translate(0,(surge-.45)*5+pressure*1.6)
  block(-r,0,r*2,r*1.8,'#8e5839')
  block(-r,-1,r*2,2,'#bdeafa')
  for(let i=-3;i<=3;i++)if(i)block(-14+abs(i%2)*5,i*9,28-abs(i%2)*10,1,'#e3fbff')
  g.restore()
  line([[-r*.72,88],[-11,88],[-6,94],[0,88],[6,94],[11,88],[r*.72,88]],'#ffdd75',2.6)
  for(let i=-7;i<=7;i++){
    const a=i*.19
    line([[sin(a)*(r+5),88-cos(a)*(r+5)],[sin(a)*(r-(i%2?2:6)),88-cos(a)*(r-(i%2?2:6))]],'#e7fbff',1.4)
  }
  block(-43,12,86,15,'#081627')
  text((s.craft||'vector').toUpperCase(),0,20,wide?13:16,accent)
  // Both main displays stay legible in portrait. Outer auxiliary panels are
  // fitted only when there is enough physical width to see the controls.
  const mw=wide?235:175
  const left=wide?-320:-241
  const right=wide?85:66
  const mY=47
  panel(left,mY,mw,98)
  panel(right,mY,mw,98)
  const sz=wide?13:17
  text('KM/H',left+12,63,sz,cyan,'left')
  text(speed,left+12,90,wide?38:35,white,'left')
  if(wide){
    text('ALT  M',left+135,63,sz,cyan,'left')
    text(round(altitude),left+135,91,25,white,'left')
  }
  const bars=wide?25:15
  for(let i=0;i<bars;i++){
    const bh=6+i*15/bars
    block(left+12+i*(mw-21)/bars,133-bh,(mw-21)/bars-2,bh,i/bars<throttle?(i>bars*.77?orange:accent):'#223f54')
  }
  if(small){
    text('ALT',left+114,64,sz,cyan,'left')
    text(round(altitude),left+114,91,22,white,'left')
  }
  const sc=s.score||0
  text('PTS',right+12,63,sz,cyan,'left')
  text(sc,right+12,89,sc>99999?19:wide?28:25,white,'left')
  const stage=s.lives==null?'FREE':s.lives===1?'1 LIFE':s.lives+' LIVES'
  text(stage,right+12,122,sz,s.lives===1?'#ff8c76':accent,'left')
  const lanes=s.lanes||3
  const radarW=wide?86:56
  const rx=right+mw-radarW-10
  for(let k=0;k<lanes;k++){
    const gap=radarW/lanes
    const x=rx+k*gap
    block(x+1,57,gap-2,76,s.lane===k?'#1a5165':'#101d31')
    if(s.lane===k)line([[x+3,127],[x+gap/2,119],[x+gap-3,127]],cyan,2.3)
  }
  for(const m of s.items||[]){
    if(m.done)continue
    const x=rx+radarW*(m.lane+.5)/lanes
    const y=115-min(1,(m.at-s.distance)*1.55)*52
    block(x-3,y-2,6,4,m.type==='hazard'?'#ff526b':m.type==='box'?orange:cyan)
  }

  for(const d of [-1,1]){
    g.save();g.scale(d,1)
    const span=half-edge
    for(const y of [42,82,124])rivet(edge-9,y)
    if(wide&&span>135){
      // Angled switch banks with instrument backlights and physical toggles.
      g.save()
      g.translate(edge+10,68);g.transform(1,-.1,.09,1,0,0)
      const n=min(5,Math.floor((span-78)/26))
      for(let j=0;j<n;j++){
        const x=j*26
        poly(rim(x,0,23,61,4),'#152034','#5a6d82',1)
        lamp(x+5,8,j<2?color:j===2?orange:metal,13)
        block(x+7,21,9,30,ink)
        const y=27+((j+style)%3)*7
        block(x+6,y-5,11,16,'#425169')
        block(x+5,y-5,13,6,'#b9c9d1')
        block(x+8,y-3,7,1.1,ink)
      }
      g.restore()
    }
    for(let j=0;j<5;j++)lamp(102+j*15,31,j<=(s.combo||0)?color:metal,10)
    const lever=wide?min(half-70,edge+140):edge+9
    g.save();g.translate(lever,164)
    if(!wide)g.scale(.56,.56)
    if(d===1)g.rotate(turn*.24)
    const y=d===1?-108:-64-48*throttle
    // Throttle left, stick right.
    poly([[-20,40],[-14,y+9],[12,y+8],[21,40]],grad(-16,0,16,0,'#061124','#516986','#0e1726','#010715'),ink,3)
    for(let i=0;i<5;i++)block(-15,y+24+i*9,30,4,'#0a0e1d')
    poly(rim(-29,y,58,41,9),grad(0,y,0,y+43,'#7895ad','#233249','#030815'),ink,3)
    if(d===1){
      dial(-10,y+18,10,'#230715',metal,2)
      dial(-10,y+18,7,'#dc4435','#ff8671',1)
      lamp(5,y+16,accent,15)
      lamp(5,y+23,live?accent:metal,15)
    }else{
      for(let k=0;k<4;k++)line([[-20,y+8+k*7],[20,y+8+k*7]],k?ink:orange,3)
    }
    g.restore()
    // Actuators rise from the panel as equipment locks into place.
    const level=max(fx.magnet||0,fx.assist||0,fx.double||0,fx.slow||0,fx.shield||0)
    if(level>0){
      const x=wide?255:206
      g.save();g.translate(x,32-53*level)
      const power=fx.magnet?'#ffbd4a':fx.double?'#fff1a1':fx.slow?'#b9afff':cyan
      poly([[-20,53*level],[-15,5],[-9,-6],[9,-6],[15,5],[20,53*level]],grad(-15,0,15,0,ink,metal,ink),'#070d1a',2)
      if(fx.magnet){
        for(let k=0;k<5;k++)oval(0,8+k*6,16,4,'#94591c','#ffd264',2)
      }else if(fx.assist){
        dial(0,8,12,'#192742',metal,1);dial(0,8,7,cyan)
        line([[0,8],[sin(t*3)*42,-28]],cyan,2)
      }else if(fx.double){
        poly(rim(-26,1,52,26,3),'#573400',orange,1.3)
        g.save();g.scale(d,1);text('2×',0,14,20,white);g.restore()
      }else for(let i=0;i<4;i++)lamp(-10,3+i*7,power,20)
      glow(0,3,37,24,power+'9e')
      g.restore()
    }
    g.restore()
  }
  if(warning||s.shieldHit>.01){
    glow(0,33,half,92,color+'30')
    for(const d of [-1,1])lamp(d*58-5,18,color,10)
  }
  g.restore()
}
