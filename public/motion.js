// Both fields are drawn from numbers in the browser. No frame sequences or external media.
const { sin, cos, exp, PI, sqrt, abs, max, min } = Math
const clamp = (n, lower = 0, upper = 1) => min(upper, max(n, lower))
const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
let paused = preference.matches
let reduced=false
try { reduced=localStorage.getItem('synapse.reduce') === 'yes' } catch {}
paused ||= reduced
let destroy
let phase = 0
function randomStream(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

// Subpixel coverage keeps each moving point smooth. One upload replaces tens
// of thousands of separate draw calls and canvas state changes per frame.
function pointBuffer(ctx, width) {
  const {width:w,height:h} = ctx.canvas
  const scale=w/width
  const frame=ctx.createImageData(w,h)
  const data=frame.data
  const clear=new Uint32Array(data.buffer)
  function point(x,y,size,alpha,red,green) {
    const left=x*scale, top=y*scale, right=left+size*scale, bottom=top+size*scale
    if(left<0 || top<0 || right>=w || bottom>=h || alpha<.006)return
    for(let row=top|0;row<bottom;row++) {
      const line=(min(row+1,bottom)-max(row,top))*alpha
      for(let col=left|0;col<right;col++) {
        const coverage=line*(min(col+1,right)-max(col,left))
        const pos=(row*w+col)*4
        data[pos]+=red*coverage
        data[pos+1]+=green*coverage
        data[pos+2]+=255*coverage
        data[pos+3]=255
      }
    }
  }
  return {point, begin:()=>clear.fill(0), commit:()=>ctx.putImageData(frame,0,0)}
}
function ridge(ctx, width, height, small) {
  const rand = randomStream(165)
  const buffer = pointBuffer(ctx,width)
  const mobile = width < 700 && !small
  const W = mobile ? width * 1.75 : width
  const H = mobile ? height * .52 : height
  const origin = mobile ? -.67 * width : 0
  const cols = Math.round(clamp(W / (small ? 5.4 : 4.1), 130, 440))
  const rows = small ? 62 : mobile ? 82 : 134
  const palette = Array.from({length: 36}, (_, i) => {
    const t = i / 35
    return [5 + 135*t**6,45 + 164*t**2.2]
  })
  const particles = new Float32Array(rows*cols*4)
  for(let i=0;i<particles.length;i+=4){
    particles[i]=rand()-.5
    particles[i+1]=rand()-.5
    particles[i+2]=rand()**3
    particles[i+3]=rand()
  }
  const dust = Array.from({length: Math.round(width*.48)}, () => [rand(),rand(),rand(),rand()])
  const pts = new Float32Array(cols*4)
  return function draw(t, p) {
    buffer.begin()
    for (const [x,y,d,offset] of dust) {
      const a = 1 - abs(x-.68) * 2
      if (a < 0) continue
      const intensity = a * d * (.38+.24*sin(2*t + offset*74))
      buffer.point(x*width+sin(t*.42+offset*7)*7, y*H*.85 + 9*cos(t*.6+d*10),1+d,intensity,77,159)
    }
    const breath = sin(t*.45)*.01
    const cx = .664 + .013*sin(t*.49) + p.dx*.03
    for (let x=0;x<cols;x++) {
      const u = x/cols
      const a = 4*x
      pts[a] = u*W + origin
      pts[a+1] = .708 + .062*sin(u*10 + t*.36) + .03*sin(u*17 + t*.49)
      pts[a+2] = clamp((u-.265)*3.5)
      pts[a+3] = .014*sin(16*u + t*.47)
    }
    for (let y=0;y<rows;y++) {
      const v = y/rows
      const angle = 2*PI*v
      const curve = cx + .05*sin(5*v-.7 + .5*cos(t*.42)) + .075*v
      const slope = .125 + .044*v + .022*cos(6*v + t*.3)
      const peak = (.53 + .056*sin(angle+.85+t*.38) + .059*sin(v*10.5-.5+t*.52))
      const drift = .053*sin(v*9+t*.54)
      const ridgeLight = (.5+.5*cos(angle*2.02 - 1.16 + .64*sin(t*.61)))**5
      const curl = .079*cos(angle*1.26+t*.48)
      for (let x=0;x<cols;x++) {
        const a = x*4
        if (pts[a+2]===0) continue
        const u=x/cols
        const k=(y*cols+x)*4
        const jx=particles[k],jy=particles[k+1],spark=particles[k+2],scatter=particles[k+3]
        const d = (u-curve) / (slope + (u > curve ? .01 : .033))
        const dist = exp(-d*d)
        const fold = sin(u*16 + v*7 + .72*sin(t*.53))
        const shoulder = .072*sin(v*8 + 12*u + t*.58) + .04*cos(u*22+v*4-t*.32)
        const lip = .038*cos(26*u - v*6.6 + t*.52) * dist
        const py = pts[a+1] + v*.254 + shoulder*(1-dist) - (peak + lip + drift*d)*dist + breath
        let px = pts[a] + W*(pts[a+3]*v + curl*dist*d*.37 + .007*fold) + jx*1.75
        let sy = py*H + jy*1.8
        let heat = 0
        if (p.force > .005) {
          const dx=px-p.x, dy=sy-p.y
          const r2=(dx*dx+dy*dy)/(125*125)
          if(r2 < 4) {
            heat = p.force*exp(-r2*1.3)
            const pulse = .19 + .105*sin(8*sqrt(r2)-t*4)
            px += dx*heat*pulse
            sy += (dy*pulse - 24)*heat
          }
        }
        const gleam = (.5+.5*cos(15*u-10*v + 1.7*sin(t*.48)))**8
        const shine = ridgeLight*(.34+.84*dist) + .42*gleam
        const power = (shine*.54 + .17 + .25*spark + heat*.56)
        const fog = clamp((1-py)*2.7) * pts[a+2]
        const spread = scatter>.94 ? (scatter-.94)*400 : 0
        if(spread) {px+=jx*spread;sy+=jy*spread*2}
        const size = (small ? .8 : .98) + spark*.94 + shine*.61 + heat
        const alpha = clamp((.17+.47*shine+.19*spark+.31*heat) * fog * (spread ? .65 : 1))
        const color=palette[Math.floor(clamp(power)*35)]
        buffer.point(px,sy,size,alpha,color[0],color[1])
      }
    }
    buffer.commit()
  }
}

// A slowly turning geodesic mesh and a separate Fibonacci lattice of points.
function sphere(ctx,w,h) {
  const rand=randomStream(56)
  const count = w < 500 ? 2500 : 4150
  const cloud=Array.from({length:count},(_,i)=>{
    const y=2*i/count-1, r=sqrt(1-y*y), a=i*2.39996323
    return [r*cos(a),y,r*sin(a),rand()]
  })
  const rings=14, segments=24
  const vertices=[]
  for(let row=0;row<=rings;row++) {
    const v=(row/rings-.5)*PI
    for(let col=0;col<segments;col++) {
      const u=(col+(row%2)*.5)*2*PI/segments
      vertices.push([cos(v)*sin(u),sin(v),cos(v)*cos(u)])
    }
  }
  const R = min(w,h)*.44
  return function draw(t,p) {
    ctx.clearRect(0,0,w,h)
    const a=t*.14+p.dx*.94, b=-.31+.11*sin(t*.28)+p.dy*.84
    const C=cos(a), S=sin(a), B=sin(b), D=cos(b)
    const project=([x,y,z],r)=>{
      const u=C*x-S*z, v=S*x+C*z
      return [w*.5+R*r*u,h*.5+R*r*(D*y-B*v), (D*v+B*y)]
    }
    for (const point of cloud) {
      const [x,y,z]=project(point,.737+.025*sin(5*point[1]+t))
      const k = point[3]
      ctx.fillStyle=k>.8?'#72cfff':'#2e69ff'
      ctx.globalAlpha=(.21+.51*k)*(.59+.38*z)
      ctx.fillRect(x,y,1+k,1+k)
    }
    const ps=vertices.map(pt=>project(pt,1))
    ctx.lineWidth=1
    ps.forEach(([x,y,z],i)=>{
      const f = i % segments, row=Math.floor(i/segments)
      const glow = p.force*exp(-((p.x-x)**2+(p.y-y)**2)/11000)
      const next=j=>row*segments+(segments+j)%segments
      const paths = [next(f+1)]
      if(row<rings)paths.push(i+segments,next(f+(row%2?1:-1))+segments)
      ctx.globalAlpha=clamp(.08+.41*(z+1)/2+.23*cos(i*.26-t*.8)+glow)
      ctx.beginPath()
      ctx.strokeStyle = glow>.33?'#88e6ff':'#2150ff'
      for(const j of paths){ctx.moveTo(x,y);ctx.lineTo(ps[j][0],ps[j][1])}
      ctx.stroke()
      const r= i%23===0 ? 2.7 : 1.25
      ctx.beginPath()
      ctx.fillStyle='#7fceff'
      ctx.arc(x,y,r+2*glow,0,PI*2)
      ctx.fill()
    })
    ctx.globalAlpha=1
  }
}

function planet(ctx,w,h){
  const rand=randomStream(601), r=Math.min(w*.388,h*1.12)
  const dots=Array.from({length:Math.round(Math.min(38000,w*26))},()=>{
    const v=rand(),a=rand()*Math.PI*2
    return [v,Math.sqrt(1-v*v),a,rand()]
  })
  return (t,p)=>{
    ctx.clearRect(0,0,w,h)
    const center=h*.53+r,tilt=.33+p.dy*.24
    const speed=t*.097+p.dx*.29
    for(const [v,radius,a,shine] of dots){
      const u=radius*sin(a+speed),z=radius*cos(a+speed)
      const front=z*cos(tilt)+v*sin(tilt)
      if(front<=0)continue
      const x=w*.5+r*u,y=center-r*(v*cos(tilt)-z*sin(tilt))
      if(y>h+3)continue
      const band=(.5+.5*cos(a*6+8*v+2.8*sin(12*v+3*a+t*.3)))**6
      const glow=band*shine+exp(-((x-p.x)**2+(y-p.y)**2)/7500)*p.force
      const size=(1.1+shine*1.6+glow*1.9)*clamp(r/390,.63,1.25)
      ctx.globalAlpha=clamp(.42+shine*.48+glow*.8)
      ctx.fillStyle=glow>.84?'#9aefff':glow>.48?'#368bff':shine>.75?'#154gad':'#020d2c'
      ctx.fillRect(x,y,size,size)
    }
    ctx.globalAlpha=1
  }
}
// A shared particle projector gives the activity banners different silhouettes.
// Shape coordinates are computed once per resize. Only the camera and light move.
function instrument(ctx,w,h,kind){
  const buf=pointBuffer(ctx,w)
  const rand=randomStream(347)
  const narrow=matchMedia('(max-width:699px)').matches
  const cx=w*(narrow?.54:.704), cy=h*(narrow?.376:.46)
  const R=narrow?min(w*.21,h*.217):min(w*.202,h*.36)
  const n=narrow?8500:20000
  const points=new Float32Array(n*5)
  for(let i=0;i<n;i++){
    const u=i/n*PI*2
    const v=rand()*2*PI
    let x,y,z
    if(kind==='lab'){
      // A torus knot with an illuminated filament inside the tube.
      const a=2*u,b=3*u,r=.75+.29*cos(b)+.13*cos(v)
      x=r*cos(a);y=r*sin(a);z=.44*sin(b)+.14*sin(v)
    }else if(kind==='game'){
      // Staggered, rounded triangular gates following the flight path.
      const angle=Math.floor(i/10)/(n/10)*PI*2
      const r=.96+.15*cos(angle*3+PI/2)+.04*rand()
      x=r*cos(angle);y=r*sin(angle);z=(i%10+rand()*.12)/10
    }else if(kind==='progress'){
      const ring=i%3, r=.88+.071*cos(v)
      const a=ring*PI/3, s=r*sin(u)*.37+.03*sin(v)
      x=r*cos(u)*cos(a)-s*sin(a);y=r*cos(u)*sin(a)+s*cos(a)
      z=r*sin(u)*.93
    }else{
      // Sweeps of light across a folded ribbon.
      const twist=kind==='glossary'?2:1
      const r=.82+.32*cos(u*twist)*cos(v)
      x=r*cos(u);y=r*sin(u);z=.51*sin(u*twist)*cos(v)
    }
    points.set([x,y,z,rand(),u],i*5)
  }
  return (t,p)=>{
    buf.begin()
    const flight=kind==='game'
    const pitch=flight?0:.38+.23*sin(t*.41)+p.dy*.85
    const roll=(flight?.055*sin(t*.35):-.75+t*.15)+p.dx*.64
    const c=cos(roll),s=sin(roll),a=cos(pitch),b=sin(pitch)
    for(let j=0;j<points.length;j+=5){
      const x=points[j],y=points[j+1],z=points[j+2]
      const noise=points[j+3],u=points[j+4]
      const depth=flight?(z+t*.086)%1:(.5+.46*(z*a+y*b))
      const scale=R*(flight?.085+1.39*depth**2:.86+.27*depth)
      const v=y*a-z*b
      let px=cx+(x*c-v*s)*scale,py=cy+(v*c+x*s)*scale
      const dx=px-p.x,dy=py-p.y
      const heat=p.force*exp(-(dx*dx+dy*dy)/8500)
      px+=dx*heat*.38
      py+=dy*heat*.38
      const light=(.5+.5*cos(u*3-t*1.08+z*2))**5
      const power=clamp(.55*light+.4*depth+.29*noise+heat)
      const fade=flight?min(1,depth*3,(1-depth)*8):.25+depth*.73
      const size=(.72+noise*.91+light*.6+heat)*clamp(R/170,.65,1.25)
      buf.point(px,py,size,clamp(fade*(.13+.3*noise+.38*light+heat)),8+115*power**5,55+157*power**2)
    }
    buf.commit()
  }
}

function fieldRenderer(ctx,w,h,type,page){
  if(type==='sphere')return sphere(ctx,w,h)
  if(type==='planet')return planet(ctx,w,h)
  if(type==='banner' && ['lab','game','progress','glossary','references'].includes(page)){
    return instrument(ctx,w,h,page)
  }
  return ridge(ctx,w,h,false)
}

export function mountMotion() {
  destroy?.()
  const items = [...document.querySelectorAll('[data-field]')].map(c => {
    const focus = c.parentElement
    const ctx = c.getContext('2d')
    const p={x:0,y:0,force:0,dx:0,dy:0}
    let hover = false
    let renderer
    let inView = true
    const render=()=>renderer?.(phase,p)
    const ro = new ResizeObserver(()=>{
      const w=c.clientWidth,h=c.clientHeight
      if(!w||!h||!ctx)return
      const dpr=min(devicePixelRatio,1.55)
      c.width=Math.round(w*dpr)
      c.height=Math.round(h*dpr)
      ctx.scale(dpr,dpr)
      renderer=fieldRenderer(ctx,w,h,c.dataset.field,c.closest('main').dataset.page)
      render()
    })
    ro.observe(c)
    const io=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting})
    io.observe(c)
    function point(e) {
      if(paused)return
      const bounds=c.getBoundingClientRect()
      p.x=e.clientX-bounds.left
      p.y=e.clientY-bounds.top
      hover=true
    }
    const exit=()=>{hover=false}
    focus.addEventListener('pointermove',point)
    focus.addEventListener('pointerdown',point)
    focus.addEventListener('pointerleave',exit)
    focus.addEventListener('pointercancel',exit)
    return {
      tick(){
        if(!inView)return
        p.force+=(Number(hover)-p.force)*.105
        p.dx+=((p.x/c.clientWidth-.5)*p.force-p.dx)*.07
        p.dy+=((p.y/c.clientHeight-.5)*p.force-p.dy)*.07
        render()
      },
      scroll(){
        const ref=focus.getBoundingClientRect()
        const banner=c.dataset.field==='banner'
        const scroll=paused?0:clamp(-ref.top/ref.height)
        const shift=c.dataset.field==='sphere'||c.dataset.field==='planet'
          ?clamp((innerHeight*.5-ref.top-ref.height*.5)*.115,-48,48)
          :ref.height*scroll*(banner?.36:.19)
        c.style.transform='translate3d(0,'+(paused?0:shift)+'px,0) scale('+(banner?1+scroll*.22:1)+')'
        if(banner){
          const copy=focus.querySelector('.banner-inner')
          copy.style.transform='translate3d(0,'+scroll*ref.height*.16+'px,0)'
          copy.style.opacity=clamp(1-scroll*1.5)
          c.style.opacity=.94-scroll*.78
        }
      },
      close(){
        ro.disconnect()
        io.disconnect()
        focus.removeEventListener('pointermove',point)
        focus.removeEventListener('pointerdown',point)
        focus.removeEventListener('pointerleave',exit)
        focus.removeEventListener('pointercancel',exit)
      }
    }
  })
  let last=0,frame
  function loop(now){
    if(now-last>32) {
      phase+=min(60,now-last)*.001
      last=now
      items.forEach(item=>item.tick())
    }
    frame=requestAnimationFrame(loop)
  }
  const scroll=()=>items.forEach(item=>item.scroll())
  const setting=document.querySelector('#reduce')
  function refresh() {
    cancelAnimationFrame(frame)
    if(!paused)frame=requestAnimationFrame(loop)
    scroll()
    document.documentElement.classList.toggle('still',paused)
    setting.checked=paused
    setting.disabled=preference.matches
  }
  function followOS(){paused=preference.matches||reduced;refresh()}
  setting.onchange=()=>{
    reduced=setting.checked
    try{localStorage.setItem('synapse.reduce',reduced?'yes':'no')}catch{}
    followOS()
  }
  preference.addEventListener('change',followOS)
  window.addEventListener('scroll',scroll,{passive:true})
  refresh()
  destroy=()=>{
    cancelAnimationFrame(frame)
    items.forEach(item=>item.close())
    window.removeEventListener('scroll',scroll)
    preference.removeEventListener('change',followOS)
  }
}
