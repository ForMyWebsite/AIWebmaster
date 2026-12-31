// One longitudinal unit is one kilometre. Lane boundaries are integers and
// the pilot's axis lies at ship + 0.5. The contact plane is z = 0 for both
// cameras. Changing perspective alters only the projection of those points.
export function flightPath(w,h,s,view,menu=false){
  const {pov,turn,surge}=view
  const count=s.lanes||3
  const eye=(s.ship??1)+.5
  const offset=eye-count*.5
  const horizon=h*(menu?.552:.337-.037*pov)
  const nearY=h*(.819-.235*pov)
  const size=Math.min(w/count*(w<700?.416:.336),h*.197)*(1-.084*surge)
  const flightY=h*(.791-.327*pov)
  // The chase model is drawn about its centre. Aim the pickups at the nose
  // so a crystal stays visible until its centre reaches the collection plane.
  const interceptY=flightY-size*.49*(1-pov)
  const focus=(.395-.139*pov)*(1-.08*surge)
  const stride=w/count*(1.134+.72*pov)*(1-.049*surge)
  const cameraX=offset*(.24+.76*pov)
  const vanish=w*(.5-turn*.014)
  const cx=w*.5-cameraX*stride
  // Perspective scale from signed distance ahead of the pilot.
  const depthAt=z=>focus/Math.max(.04,focus+z)
  const point=(lane,p,height=0)=>[
    vanish+(cx-vanish+(lane-count*.5)*stride)*p,
    horizon+(nearY-horizon-height)*p
  ]
  const gateZ=1-(s.distance||0)-((s.runout||0)-(s.gateRunout||0))
  const contact=point(eye,1,nearY-flightY)
  // Reverse the perspective for taps on the runway. Points above the sill
  // intersect the gate face, nearer taps intersect the deck under the pilot.
  function laneAt(x,y){
    const p=Math.min(1,Math.max(depthAt(Math.max(0,gateZ)),(y-horizon)/(nearY-horizon)))
    const index=Math.floor((x-point(0,p)[0])/(p*stride))
    return Math.max(0,Math.min(count-1,index))
  }
  return {count,eye,horizon,nearY,interceptY,stride,vanish,point,depthAt,gateZ,contact,laneAt,size}
}
