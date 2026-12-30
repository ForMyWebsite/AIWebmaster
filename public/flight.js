// A chase camera looks down three flight lanes. World distance is projected
// onto the canvas each frame. The same depth is used for collision timing.
export function flightRenderer(canvas) {
  const g=canvas.getContext('2d')
  if(!g)return null
  const stars=Array.from({length:140},(_,i)=>[Math.sin(i*119.63)*.51+.5, Math.abs(Math.sin(i*316.34))*.44, (i%5)/5])
  const streaks=[]
  let width=0,height=0,dpr=1
  const resize=()=>{
    width=canvas.clientWidth;height=canvas.clientHeight
    dpr=Math.min(window.devicePixelRatio||1,1.6)
    canvas.width=Math.floor(width*dpr);canvas.height=Math.floor(height*dpr)
  }
  const observer=new ResizeObserver(resize)
  observer.observe(canvas);resize()
  function poly(vertices,color,fill=false,stroke=1) {
    g.beginPath()
    vertices.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
    if(fill){g.closePath();g.fillStyle=color;g.fill()}
    else {g.strokeStyle=color;g.lineWidth=stroke;g.stroke()}
  }
  function draw(time,s,dt){
    if(!width||!height)return
    g.setTransform(dpr,0,0,dpr,0,0)
    const h=height,w=width,cx=w*.5, horizon=h*.28
    const view=(lane,ratio)=>[cx+lane*w*(.048+.277*ratio),horizon+h*.55*ratio]
    const scale=Math.min(1.25,w/720,h/310)
    const sky=g.createLinearGradient(0,0,0,h)
    sky.addColorStop(0,'#020518');sky.addColorStop(.21,'#0b2880');sky.addColorStop(.3,'#346cfc')
    sky.addColorStop(.41,'#0a1644');sky.addColorStop(.9,'#030819')
    g.fillStyle=sky;g.fillRect(0,0,w,h)
    for(const [x,y,f] of stars){
      g.fillStyle='rgba(184,227,255,'+(.36+.26*Math.sin(time*2+f*33+x*30))+')'
      g.fillRect(x*w,y*h*.6,1+f,1+f)
    }
    const disc=h*.18
    g.save()
    g.beginPath();g.arc(cx,horizon,disc,0,Math.PI*2)
    g.shadowColor='#47c9ff';g.shadowBlur=32
    g.fillStyle='#a3eaff';g.fill();g.clip();g.shadowBlur=0
    for(let i=0;i<10;i++){
      g.fillStyle='#3479f9'
      g.fillRect(cx-disc,horizon-disc+i*disc/10,disc*2,i*.6)
    }
    g.restore()
    // Faceted distant ridges move more slowly than the track.
    for(let side of [-1,1]) {
      for(let n=0;n<2;n++) {
        let last=[cx,horizon]
        for(let i=1;i<=24;i++){
          const u=i/24, x=cx+side*u*w*.51
          const top=horizon+h*(n*.039-u*(.13+.06*Math.sin(i*.95+side+time*.07)+.045*Math.cos(4*i+n)))
          const v=[x,top], foot=[x+side*w*.05,horizon+h*.115]
          poly([last,v,foot,[last[0],foot[1]]],n?'#071031':'#132a69',true)
          poly([last,v,foot,last],'#285bcc',.0,.65)
          last=v
        }
      }
    }
    const track=g.createLinearGradient(0,horizon,0,h)
    track.addColorStop(0,'#143a99');track.addColorStop(.5,'#08153e');track.addColorStop(1,'#0e1950')
    poly([view(-1.5,0),view(1.5,0),view(1.5,1.4),view(-1.5,1.4)],track,true)
    for(let k=-14;k<=14;k++)poly([view(k*.25,0),view(k*.25,1.4)],'#3254c176',false,1)
    for(let i=0;i<19;i++){
      const r=((i+time*3.3)%19)/19
      const depth=1.34*r*r
      poly([view(-5,depth),view(5,depth)],'rgba(80,118,255,'+(.14+.52*r)+')',false,.9)
    }
    if(s.mode==='flying'){
      const a=view(s.lane-1.5,0),b=view(s.lane-.5,0)
      poly([a,b,view(s.lane-.5,1.4),view(s.lane-1.5,1.4)],'#346dff33',true)
    }
    for(const lane of [-1.5,-.5,.5,1.5]){
      g.shadowBlur=8;g.shadowColor='#2b75ff'
      poly([view(lane,0),view(lane,1.4)],Math.abs(lane)>1?'#5aa9ff':'#558aff',false,Math.abs(lane)>1?2.4:1)
      g.shadowBlur=0
    }
    const gateDepth=Math.pow(s.distance,2.5)
    const unit=Math.max(.5,scale)
    for(let lane=0;lane<3;lane++){
      const [x,y]=view(lane-1,gateDepth)
      const size=w*(.04+.109*gateDepth)
      const top=y-(.105+.28*gateDepth)*h
      const active=lane===s.lane
      const color=s.mode==='feedback'||s.mode==='end'?(lane===s.correct?'#50f3c7':active?'#ff6d7c':'#42599f'):active?'#81edff':'#578eff'
      g.shadowColor=color;g.shadowBlur=active?10:3
      const gate=[[x-size,y],[x-size,top+size*.28],[x-size*.7,top],[x+size*.7,top],[x+size,top+size*.28],[x+size,y]]
      poly(gate,color+'16',true);poly(gate,color,false,active?3:1.6)
      g.shadowBlur=0;g.fillStyle=active?'#fff':color;g.textAlign='center'
      g.font='600 '+Math.round(12+12*gateDepth*unit)+'px Geist, sans-serif'
      g.fillText(String(lane+1),x,top+Math.min((y-top)*.7,18+gateDepth*15))
    }
    for(const item of s.items) {
      if(item.done)continue
      const rel=s.distance/item.at
      if(rel<.17 || rel>=1)continue
      const r=rel**2.5
      const [x,ground]=view(item.lane-1,r)
      const size=(6+r*15)*unit, y=ground-size*1.4
      const color=item.hazard?'#ff546c':'#4ffff0'
      g.shadowColor=color;g.shadowBlur=12
      if(item.hazard) {
        poly([[x-size*1.25,ground],[x,ground-size*2.2],[x+size*1.25,ground]],'#e63759',true)
        poly([[x-size*1.25,ground],[x,ground-size*2.2],[x+size*1.25,ground]],'#ffa8b8',false,2)
        poly([[x,ground-size*2.2],[x+size*1.25,ground],[x,ground-size*.45]],'#941830',true)
      } else {
        const turn=size*(.45+.45*Math.abs(Math.cos(time*2+item.at)))
        poly([[x,y-size],[x+turn,y],[x,y+size],[x-turn,y]],color,true)
        poly([[x,y-size],[x+turn,y],[x,y+size]],'#108db2',true)
        poly([[x,y-size],[x-turn,y],[x,y+size*.06]],'#edffff',true)
      }
      g.shadowBlur=0
    }
    const [px,py]=view(s.ship-1,1)
    g.save()
    g.translate(px,py-9*unit+Math.sin(time*3)*2)
    g.scale(unit,unit);g.rotate((s.lane-s.ship)*.14)
    for(const side of [-1,1]){
      const engine=side*15
      const trail=g.createLinearGradient(0,8,0,83)
      trail.addColorStop(0,'#d8ffff');trail.addColorStop(.22,'#3ed4ff');trail.addColorStop(1,'#0073ff00')
      poly([[engine-5,9],[engine+5,9],[side*24,87+5*Math.sin(time*24)]],trail,true)
      poly([[0,-44],[side*13,-8],[side*47,20],[side*12,11],[0,21]],'#e8f6ff',true)
      poly([[side*13,-8],[side*47,20],[side*23,8],[side*7,7]],'#567ffa',true)
      poly([[0,-40],[side*13,10],[0,19]],side>0?'#2864dd':'#6eaaff',true)
      poly([[side*28,7],[side*44,3],[side*47,20]],'#2775ed',true)
      poly([[side*11,12],[side*22,12]],'#88faff',false,3)
    }
    poly([[0,-22],[6,2],[0,8],[-6,2]],'#06123d',true)
    poly([[0,-18],[4,1],[0,-2]],'#35e6ff',true)
    g.restore()
    for(let i=streaks.length-1;i>=0;i--){
      const star=streaks[i];star.life-=dt
      if(star.life<=0){streaks.splice(i,1);continue}
      star.x+=star.dx*dt;star.y+=star.dy*dt;star.dy+=155*dt
      g.globalAlpha=Math.min(1,star.life*2)
      poly([[star.x,star.y],[star.x-star.dx*.045,star.y-star.dy*.045]],star.color,false,2.4)
    }
    g.globalAlpha=1
  }
  function burst(lane,color){
    for(let i=0;i<30;i++){
      const a=Math.random()*6.28, speed=50+Math.random()*180
      streaks.push({x:width*(.5+.325*(lane-1)),y:height*.76,dx:speed*Math.cos(a),dy:speed*Math.sin(a)-75,life:.45+Math.random()*.42,color})
    }
  }
  return {draw,burst,destroy:()=>observer.disconnect()}
}
