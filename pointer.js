// The tip stays locked to the click point. Only the contextual label follows.
(() => {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)')
  const fine = matchMedia('(any-pointer: fine)')
  const root = document.documentElement
  const portrait = document.querySelector('.portrait')
  function layer(name, parent = document.body) {
    const node = document.createElement('div')
    node.className = name
    node.setAttribute('aria-hidden', 'true')
    parent.append(node)
    return node
  }
  const tip = layer('pointer-tip')
  tip.innerHTML='<svg viewBox="0 0 28 30" width="26" height="28" fill="currentColor" aria-hidden="true"><path d="M2 3.4Q1.6 1.4 3.5 2.45L24.3 15.4Q26 16.6 24 17L14.3 18.4 8.3 26Q7 27.4 6.7 25.5Z" stroke="#fffaf4" stroke-width="1.65" stroke-linejoin="round"/><path d="M3 3.1 14.15 17.3 8.1 24.6Z" fill="white" opacity=".22"/></svg>'
  const badge = layer('pointer-badge')
  const caption=layer('pointer-caption',badge)
  const verb=document.createElement('span')
  caption.append(verb,document.createElement('i'))
  // The overlay supplies colour only. The original cutout retains its luminance.
  function createBrush(photo) {
    const canvas = document.createElement('canvas')
    canvas.width = 561
    canvas.height = 701
    canvas.className = 'portrait colour-brush'
    canvas.setAttribute('aria-hidden','true')
    const ctx = canvas.getContext('2d')
    if(!ctx) return
    const shade=canvas.cloneNode()
    shade.className="portrait brush-shade"
    const shadow=shade.getContext("2d")
    photo.after(canvas,shade)
    const colour = new Image()
    colour.decoding = 'async'
    let colourLoaded = false
    function ensureColour() {
      if (colourLoaded) return
      colourLoaded = true
      colour.src = 'images/portrait-colour-561w.webp'
    }

    // Cache one irregular, angled brush tip with a dense core and dry bristles.
    const tip = document.createElement('canvas')
    tip.width = tip.height = 180
    const ink = tip.getContext('2d')
    ink.translate(90,90)
    ink.rotate(-.55)
    ink.lineCap='round'
    for(let i=0;i<550;i++){
      const y=Math.random()*136-68
      const edge=Math.sqrt(1-(y/68)**2)
      const length=(28+Math.random()*43)*edge
      const x=(Math.random()-.5)*24
      ink.globalAlpha=(.23+Math.random()*.67)*edge
      ink.lineWidth=.4+Math.random()*2.5
      ink.beginPath()
      ink.moveTo(x-length,y)
      ink.lineTo(x+length,y+Math.random()*2)
      ink.stroke()
    }

    let active=false, anim=0, previous=null
    const trail=[]
    function draw(now){
      anim=0
      const lastPoint=trail[trail.length-1]
      if(active && lastPoint) lastPoint.time=now
      while(trail.length && now-trail[0].time>1450)trail.shift()
      shadow.clearRect(0,0,canvas.width,canvas.height)
      ctx.clearRect(0,0,canvas.width,canvas.height)
      if(!trail.length || !colour.naturalWidth)return
      ctx.globalCompositeOperation='source-over'
      for(const point of trail){
        const age=now-point.time
        const fade=Math.max(0,(age-370)/1080)
        ctx.globalAlpha=(1-fade)**2
        const size=point.size*(1-.28*fade)
        ctx.drawImage(tip,point.x-size/2,point.y-size/2,size,size)
      }
      ctx.globalAlpha=1
      ctx.globalCompositeOperation='source-in'
      ctx.drawImage(colour,0,0,canvas.width,canvas.height)
      shadow.drawImage(canvas,0,0)
      if(!active || trail.length>1)schedule()
    }
    function schedule(){
      if(!anim)anim=requestAnimationFrame(draw)
    }
    colour.onload=schedule
    return {
      paint(u,v){
        ensureColour()
        const x=u*canvas.width,y=v*canvas.height
        const now=performance.now()
        const from=previous||{x,y}
        const distance=Math.hypot(x-from.x,y-from.y)
        if(active && distance<3)return
        if(active && trail.length)trail[trail.length-1].time=now
      const count=Math.max(1,Math.ceil(distance/10))
        for(let n=1;n<=count;n++){
          trail.push({x:from.x+(x-from.x)*n/count,y:from.y+(y-from.y)*n/count,
            size:148+Math.random()*20,time:now})
        }
        if(trail.length>190)trail.splice(0,trail.length-190)
        active=true
        previous={x,y}
        schedule()
      },
      release(){
        if(!active)return
        active=false
        previous=null
        if(trail.length)trail[trail.length-1].time=performance.now()
        if(!motion.matches)trail.length=0
        schedule()
      }
    }
  }
  let brush=null
  function getBrush(){
    if(!brush && portrait) brush=createBrush(portrait)
    return brush
  }
  let x=0, y=0, cx=0, cy=0, frame=0, last=0, timer
  let tracking=false, inspecting=false, touch=false
  function update() {
    frame=0
    const now=performance.now()
    const follow=1-Math.exp(-Math.min(64,now-last)/47)
    last=now
    cx+=(x-cx)*follow
    cy+=(y-cy)*follow
    const left=x>innerWidth-130, above=y>innerHeight-74
    badge.style.transform='translate3d('+(cx+(left?-104:18))+'px,'+(cy+(above?-46:20))+'px,0)'
    if (Math.abs(cx-x)+Math.abs(cy-y)>.15) frame=requestAnimationFrame(update)
  }
  function inspect(on) {
    if(inspecting===on)return
    inspecting=on
    if(!on)brush?.release()
    tip.classList.toggle('inspecting',on)
  }
  function reset() {
    clearTimeout(timer)
    tracking=false
    inspect(false)
    root.classList.remove('custom-pointer')
    tip.classList.remove('over','pressed')
    badge.classList.remove('shown')
    cancelAnimationFrame(frame)
    frame=0
  }
  function move(e) {
    if(!motion.matches || !e.target.closest)return reset()
    touch=e.pointerType==='touch'
    if(!touch && (!fine.matches || e.pointerType==='pen'))return reset()
    if(e.target.closest('input,textarea,[contenteditable],select,dialog'))return reset()
    x=e.clientX
    y=e.clientY
    let face=false
    if(portrait && portrait.complete && e.target===portrait){
      const r=portrait.getBoundingClientRect()
      const dx=((x-r.left)/r.width-.527)/.226
      const dy=((y-r.top)/r.height-.347)/.225
      face=dx*dx+dy*dy<1.25
      if(face)getBrush()?.paint((x-r.left)/r.width,(y-r.top)/r.height)
    }
    if(touch && !face)return reset()
    if(!tracking || touch){cx=x;cy=y}
    tracking=true
    clearTimeout(timer)
    inspect(face)
    root.classList.toggle('custom-pointer',!touch)
    const action=e.target.closest('a,button,summary')
    tip.classList.toggle('over',!!action)
    tip.style.transform='translate3d('+x+'px,'+y+'px,0)'
    const label=action?.matches('.project')?'View':action?.matches('.stories a') && e.target.closest('.art')?'Read':''
    if(label && verb.textContent!==label)verb.textContent=label
    badge.classList.toggle('shown',!!label)
    if(!label){
      cancelAnimationFrame(frame)
      frame=0
      cx=x
      cy=y
    }else if(!frame){
      last=performance.now()-16
      frame=requestAnimationFrame(update)
    }
  }
  document.addEventListener('pointermove',move,{passive:true})
  document.addEventListener('pointerdown',e=>{
    move(e)
    if(tracking)tip.classList.add('pressed')
  },{passive:true})
  document.addEventListener('pointerup',()=>{
    tip.classList.remove('pressed')
    if(touch)timer=setTimeout(reset,750)
  })
  document.addEventListener('pointercancel',reset)
  document.addEventListener('focusin',event=>{if(event.target.closest('dialog'))reset()})
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget && !touch)reset()})
  window.addEventListener('scroll',()=>{
    if(touch)return reset()
    if(!tracking)return
    const target=document.elementFromPoint(x,y)
    if(target)move({target,clientX:x,clientY:y,pointerType:'mouse'})
  },{passive:true})
  for(const event of ['blur','resize','keydown'])window.addEventListener(event,reset)
  motion.addEventListener('change',reset)
  fine.addEventListener('change',reset)
})()
