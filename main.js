const $ = (s,parent=document)=>parent.querySelector(s)
const list = (s,parent=document)=>[...parent.querySelectorAll(s)]
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
const root = document.documentElement
const clamp = x=>Math.max(0,Math.min(1,x))
const segment = (p,from,to)=>clamp((p-from)/(to-from))
const smooth = x=>x*x*(3-2*x)
const bar=$('.bar'), menu=$('#menu'), menuButton=$('.menu-btn')
const darkAreas=list('[data-dark]')
root.classList.toggle('motion',!reduced.matches)

const desktopNav=matchMedia('(min-width:821px)')
function setMenu(open){
  if(desktopNav.matches){
    menu.hidden=false
    menuButton.setAttribute('aria-expanded','false')
    return
  }
  menu.hidden=!open
  menuButton.setAttribute('aria-expanded',open)
  $('span',menuButton).textContent=open?'Close':'Menu'
}
setMenu(false)
desktopNav.addEventListener('change',()=>setMenu(false))
menuButton.onclick=()=>setMenu(menu.hidden)
document.addEventListener('click',e=>{
  if(!desktopNav.matches&&!menu.hidden&&!menuButton.contains(e.target)&&!menu.contains(e.target))setMenu(false)
})
document.addEventListener('keydown',e=>{
  if(!desktopNav.matches&&e.key==='Escape'&&!menu.hidden){setMenu(false);menuButton.focus()}
})
document.addEventListener('focusin',e=>{
  if(!desktopNav.matches&&!bar.contains(e.target))setMenu(false)
})
const dialog=$('dialog')
if(dialog){
  $('#enquire').onclick=()=>dialog.showModal()
  $('.close').onclick=()=>dialog.close()
  $('form',dialog).onsubmit=e=>{
    e.preventDefault()
    const {email,message}=e.target.elements
    location.href='mailto:sahilmulla9152@gmail.com?subject=Project%20enquiry&body='+encodeURIComponent(message.value+'\n\nReply to '+email.value)
  }
}
const signature=$('.signature span')
const contactForm=$('.contact-form')
if(contactForm){
  contactForm.onsubmit=e=>{
    e.preventDefault()
    const {name,email,message}=e.target.elements
    const body=[name?.value?'From: '+name.value:'',message.value,'Reply to: '+email.value].filter(Boolean).join('\n\n')
    location.href='mailto:sahilmulla9152@gmail.com?subject='+encodeURIComponent('Project enquiry — sahiltech.app')+'&body='+encodeURIComponent(body)
  }
}
const sunset=$('.sunset')
sunset.onpointermove=e=>{
  if(reduced.matches||e.pointerType!=='mouse')return
  const x=e.clientX/innerWidth
  sunset.style.setProperty('--sun',((x-.5)*25)+'%')
}
sunset.onpointerleave=()=>sunset.style.removeProperty('--sun')
let signatureFitted=false
function fitType(force=false){
  if(!signature)return
  if(!force&&signatureFitted)return
  signatureFitted=true
  signature.style.transform='scaleX('+signature.parentNode.clientWidth/(signature.offsetWidth*.998)+')'
}
if(signature){
  new IntersectionObserver(([entry],obs)=>{
    if(entry.isIntersecting){fitType(true);obs.disconnect()}
  },{rootMargin:'300px'}).observe(signature.parentNode)
}

// A short, interruptible glide for navigation. Wheel and touch keep native scrolling.
let glide=0
function stopGlide(){cancelAnimationFrame(glide);glide=0}
for(const event of ['wheel','touchstart','pointerdown','keydown','popstate']){
  addEventListener(event,stopGlide,{passive:true})
}
list('a[href^="#"]').forEach(a=>a.addEventListener('click',event=>{
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button)return
  const target=$(a.hash)
  if(!target)return
  if(menu.contains(a))menuButton.focus({preventScroll:true})
  setMenu(false)
  if(reduced.matches){
    if(a.hasAttribute('data-choice'))requestAnimationFrame(()=>$('#goal').focus({preventScroll:true}))
    return
  }
  event.preventDefault()
  stopGlide()
  const start=scrollY
  const distance=target.getBoundingClientRect().top-80-parseFloat(getComputedStyle(target).scrollMarginTop)
  const end=Math.min(root.scrollHeight-innerHeight,Math.max(0,start+distance))
  const duration=Math.min(780,380+Math.abs(end-start)/innerHeight*58)
  const began=performance.now()
  if(location.hash!==a.hash)history.pushState(null,'',a.hash)
  function step(now){
    const t=clamp((now-began)/duration)
    scrollTo(0,start+(end-start)*smooth(t))
    if(t<1)glide=requestAnimationFrame(step)
    else{
      glide=0
      if(a.hasAttribute('data-choice'))$('#goal').focus({preventScroll:true})
    }
  }
  glide=requestAnimationFrame(step)
}))

// The type and film share the same smoothed scroll position, including on reverse.
const nameLine=$('.identity h1 span')
const originalName=nameLine?.textContent
const nameParts=nameLine?originalName.split(' ').map(word=>{
  const group=document.createElement('em')
  group.textContent=word
  return group
}):[]
if(nameLine)nameParts.push($('.identity p'))
const statement=list('.positioning span,.positioning small')
let lastCopy=-1
function positionCopy(p){
  const quiet=reduced.matches
  const at=p<.45?0:p>.86?1:p
  if(at===lastCopy)return
  lastCopy=at
  if(p>.45&&!nameLine.childElementCount)nameLine.replaceChildren(nameParts[0],' ',nameParts[1])
  if(p<=.45&&nameLine.childElementCount)nameLine.textContent=originalName
  const compact=innerWidth<=760
  function pose(el,amount,dy){
    el.style.opacity=amount
    el.style.transform=quiet||!amount||amount===1?'none':'translateY('+dy+'px)'
    el.style.filter=quiet||compact||!amount||amount===1?'none':'blur('+((1-amount)*6)+'px)'
  }
  nameParts.forEach((el,i)=>{
    const gone=smooth(segment(p,.45+(i===1?.02:0),i===2?.58:.62))
    pose(el,1-gone,-gone*(compact?12:21))
  })
  statement.forEach((el,i)=>{
    const visible=smooth(segment(p,[.56,.605,.69][i],[.735,.78,.86][i]))
    pose(el,visible,(1-visible)*(compact?18:32))
  })
}

// Track the section nearest the reading line without intercepting scroll.
const chapters=list('.chapter')
const sectionLinks=list('.chapters-nav a')
const pathLine=$('.founder ol')
// Use natural page travel. Buttons and horizontal swipes also work when
// the screen is too short to hold a stage or motion is reduced.
const journeys=list('.sequence').map(article=>{
  const panel=$('.chapter-stage',article)
  const plate=$('.capture',panel)
  const buttons=list('button',panel)
  const images=list('img',plate)
  let index=-1,override=null,origin=null
  function select(next){
    if(index===next)return
    index=next
    buttons.forEach((btn,i)=>{
      btn.setAttribute('aria-pressed',i===index)
      images[i].setAttribute('aria-hidden',i!==index)
      images[i].classList.toggle('on-top',i===index)
      images[i].classList.toggle('passed',i<index)
    })
  }
  function choose(i){
    override=scrollY
    select(Math.min(buttons.length-1,Math.max(0,i)))
  }
  buttons.forEach((btn,i)=>{
    btn.onclick=()=>choose(i)
    btn.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return
      e.preventDefault()
      choose(i+(e.key==='ArrowLeft'?-1:1))
      buttons[index].focus({preventScroll:true})
    }
  })
  plate.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    origin=[e.clientX,e.clientY]
    plate.setPointerCapture(e.pointerId)
  }
  plate.onpointercancel=()=>origin=null
  plate.onpointerup=e=>{
    if(!origin)return
    const dx=e.clientX-origin[0],dy=e.clientY-origin[1]
    origin=null
    if(Math.abs(dx)>Math.max(30,Math.abs(dy)))choose(index-Math.sign(dx))
  }
  select(0)
  return bounds=>{
    if(reduced.matches)return
    const box=bounds[chapters.indexOf(article)]
    if(box.bottom<0||box.top>innerHeight){override=null;return}
    if(override!==null&&Math.abs(scrollY-override)<innerHeight*.22)return
    override=null
    const style=getComputedStyle(panel)
    // Short landscape screens have no pin. Advance as the image passes the viewport.
    const travel=article.offsetHeight-panel.offsetHeight
    if(style.position!=='sticky'||travel<=0){
      const imageBox=plate.getBoundingClientRect()
      const center=imageBox.top+imageBox.height/2
      select(Math.round(2*clamp((innerHeight*.89-center)/(innerHeight*.75))))
      return
    }
    const offset=parseFloat(style.top)
    select(Math.min(2,Math.floor(3*clamp((offset-box.top)/travel))))
  }
})
const eyeIntro=$('.eye-intro')
const eyeStage=$('.eye-stage')
function analyseEye(){
  const bounds=eyeIntro.getBoundingClientRect()
  if(bounds.bottom<0)return
  const amount=reduced.matches?.5:smooth(segment(progress(eyeIntro,eyeStage),.02,.94))
  eyeStage.style.setProperty('--sweep',amount*100+'%')
}

let activeChapter=-1
function updateChapters(){
  const h=innerHeight
  const bounds=chapters.map(el=>el.getBoundingClientRect())
  const rect=pathLine.getBoundingClientRect()
  journeys.forEach(update=>update(bounds))
  const index=Math.max(0,bounds.filter(b=>b.top<h*.44).length-1)
  if(index!==activeChapter){
    activeChapter=index
    sectionLinks.forEach((a,i)=>a.setAttribute('aria-current',i===index?'location':'false'))
    chapters.forEach((c,i)=>c.classList.toggle('current',i===index))
  }
  if(rect.top>h||rect.bottom<0)return
  const fraction=reduced.matches?1:clamp((h*.94-rect.top)/(h*.35+rect.height*.5))
  pathLine.style.setProperty('--draw',fraction)
  const steps=pathLine.children
  for(let j=0;j<steps.length;j++)steps[j].classList.toggle('reached',fraction>=j/(steps.length-1)-.02)
}
for(const art of list('.capture img,.feature:not(#zeno) img')){
  const fallback=()=>art.parentElement.classList.add('unavailable')
  art.addEventListener('error',fallback)
  if(art.complete&&!art.naturalWidth)fallback()
}
if(chapters.length){
  const inView=new IntersectionObserver(entries=>entries.forEach(e=>{
    e.target.classList.toggle('in-view',e.isIntersecting)
  }),{threshold:.06})
  list('.product-photo,.capture').forEach(el=>inView.observe(el))
}

const video=$('video')
const film=$('.film'),track=$('.film-track'),identity=$('.identity')
let followFilm=()=>{}
if(video){
  const play=$('.play'),slider=$('.player input'),time=$('.time')
  let target=0,lastProgress=-1,manual=false
  const sound=$('.sound')
  sound.onclick=()=>{
    video.muted=!video.muted
    sound.classList.toggle('on',!video.muted)
    sound.setAttribute('aria-label',video.muted?'Unmute video':'Mute video')
  }
  const portrait=matchMedia('(max-aspect-ratio:4/5)')
  const conn=navigator.connection||navigator.mozConnection||navigator.webkitConnection
  const saveData=()=>!!(conn&&(conn.saveData||/^(slow-)?2g$/.test(conn.effectiveType||'')))
  let loading,objectURL,version=0
  // Stream on range-capable hosts. A local buffer keeps reverse seeking
  // available even on simple file servers that only return whole files.
  function loadFilm(){
    if(loading)return loading
    const source=portrait.matches?'media/mobile.mp4':'media/studio.mp4'
    const id=++version
    loading=(async()=>{
      let url=source
      if(location.protocol!=='file:'){
        try{
          const meta=await fetch(source,{method:'HEAD'})
          if(!meta.headers.get('accept-ranges')?.includes('bytes')){
            const response=await fetch(source)
            if(!response.ok)throw Error('Video unavailable')
            const buffer=await response.blob()
            if(id!==version)return
            url=objectURL=URL.createObjectURL(buffer)
          }
        }catch{/* Native video handles hosts that reject HEAD requests. */}
      }
      if(id!==version)return
      video.preload='auto'
      video.src=url
      video.load()
    })()
    return loading
  }
  portrait.onchange=()=>{
    if(!loading)return
    target=manual?video.currentTime:target
    video.pause()
    video.classList.remove('ready')
    if(objectURL)URL.revokeObjectURL(objectURL)
    loading=null
    loadFilm()
  }
  const duration=()=>video.duration||10
  function controls(t){
    if(manual)positionCopy(clamp(t/duration()))
    if(slider){
      slider.value=t
      slider.style.setProperty('--elapsed',clamp(t/duration())*100+'%')
    }
    if(time)time.textContent='00:'+String(Math.floor(t)).padStart(2,'0')
  }
  // Coalesce seeks while a frame is decoding, including reverse scroll.
  function seek(){
    if(!video.readyState||video.seeking||!video.paused||video.ended&&target>=duration()-.03)return
    if(Math.abs(video.currentTime-target)>.018)video.currentTime=target
  }
  function playState(){
    const paused=video.paused
    play.setAttribute('aria-label',paused?'Play video':'Pause video')
    $('path',play).setAttribute('d',paused?'M4 2L14 8 4 14Z':'M3 2H6V14H3ZM10 2H13V14H10Z')
  }
  // Media time drives exactly the same typography as the scroll playhead.
  let playbackFrame=0
  function playback(){
    if(!manual||video.paused)return
    target=video.currentTime
    controls(target)
    playbackFrame=requestAnimationFrame(playback)
  }
  video.onplay=()=>{
    playState()
    cancelAnimationFrame(playbackFrame)
    playback()
  }
  video.onpause=()=>{
    playState()
    cancelAnimationFrame(playbackFrame)
  }
  video.onseeked=seek
  video.onloadeddata=()=>{
    video.classList.add('ready')
    seek()
  }
  video.onerror=()=>{play.parentElement.hidden=true;video.classList.remove('ready')}

  video.onended=()=>{target=duration();controls(target)}
  play.onclick=async()=>{
    await loadFilm()
    manual=true
    if(!video.paused){target=video.currentTime;video.pause();return}
    if(video.currentTime>=duration()-.06)video.currentTime=0
    try{await video.play()}catch{playState()}
  }
  if(slider)slider.oninput=()=>{
    loadFilm()
    manual=true
    video.pause()
    target=Number(slider.value)
    controls(target)
    seek()
  }
  followFilm=progress=>{
    if(progress===lastProgress)return
    lastProgress=progress
    if(reduced.matches){
      if(manual&&!video.paused)return
      manual=false
      positionCopy(progress)
      return
    }
    if(progress>0.005 && progress<1 && film.getBoundingClientRect().bottom>0)loadFilm()
    manual=false
    if(!video.paused)video.pause()
    target=progress*(duration()-.025)
    controls(progress*duration())
    seek()
    positionCopy(progress)
  }
  // Wait for real user intent (scroll, tap, wheel, play) before downloading
  // the full-quality hero video so initial load stays tiny and fast.
  const triggerVideoOnIntent=()=>{
    if(reduced.matches||saveData()||loading)return
    if(film.getBoundingClientRect().bottom>0)loadFilm()
  }
  for(const ev of ['scroll','pointerdown','touchstart','wheel']){
    addEventListener(ev,triggerVideoOnIntent,{once:true,passive:true})
  }
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting&&!video.paused){target=video.currentTime;video.pause()}
  }).observe(film)
}

// The nine panels follow one continuous path. Distances along the path are
// measured in panel widths. The clock maps the 95-frame reference to scroll.
const showcase=$('#showcase'),stage=$('.stage'),grid=$('.grid')
const covers=list('.grid .project'),faces=list('.reel .art')
const heads=list('#work-title span'),ribbon=$('.ribbon')
const workNote=$('.work-note')
const travel=[
  [0,1.05],[4,2.10],[8,3.48],[12,5.02],[14,6.48],[16,7.42],[17,8.05],
  [18,8.94],[19,9.91],[20,10.61],[22,11.69],[24,12.66],[26,13.56],
  [28,14.41],[30,15.27],[32,16.07],[35,17.21],[38,18.01],[40,18.56],
  [42,19.83],[44,21.06],[48,21.96],[51,23.03],[54,25.17],[57,26.79],[60,28.65],[62,30]
]
const titleTravel=[[0,0],[3,.01],[8,.11],[12,.21],[16,.315],[21,.44],[27,.53],[34,.635],[40,.725],[48,.88],[54,1.02],[58,1.13]]
// Projected top and bottom of each seam in the reference's 320 × 200 view.
// The two tight turns invert the visible side of a panel as it passes edge-on.
const seams=[
  [-2,66,266,62,344],[-1,37,233,35,295],[0,27,196,27,251],
  [1,57,159,60,195],[2,91,143,94,173],[3,126,134,129,161],
  [4,164,129,166,154],[5,202,126,204,152],[6,240,125,242,155],
  [7,277,122,279,161],[8,296,110,296,168],[8.5,289,99,287,168],
  [9,263,86,256,163],[10,155,49,143,133],[11,54,29,48,100],
  [11.5,33,27,31,87],[12,26,27,26,77],[13,46,35,48,74],
  [14,81,40,83,71],[15,118,40,120,68],[16,155,36,157,62],
  [17,193,28,196,55],[18,229,12,232,44],[19,265,-17,267,23],
  [20,292,-73,292,-8],[21,280,-123,280,-42]
]
// Cubic interpolation preserves velocity across the measured poses. At each
// local extremum the tangent flattens, so a reversal never overshoots.
function curve(keys,x,axis=1){
  if(x<=keys[0][0])return keys[0][axis]
  if(x>=keys[keys.length-1][0])return keys[keys.length-1][axis]
  let i=0
  while(keys[i+1][0]<x)i++
  const a=keys[i],b=keys[i+1],dt=b[0]-a[0],t=(x-a[0])/dt
  const slope=(b[axis]-a[axis])/dt
  function tangent(other,center){
    if(!other)return slope
    const next=(center[axis]-other[axis])/(center[0]-other[0])
    return next*slope<=0?0:2*next*slope/(next+slope)
  }
  return a[axis]+(b[axis]-a[axis])*smooth(t)+
    dt*t*(1-t)*((1-t)*tangent(keys[i-1],a)-t*tangent(keys[i+2],b))
}

// The first row comes down from above, followed by the lower row from
// below. Each tile settles on its own beat while the last covers exit.
const landings=[
  [[50,1],[54,.54],[57,.29],[60,.096],[63,.032],[67,0]],
  [[53,1],[57,.60],[60,.31],[63,.17],[66,.037],[70,0]],
  [[57,1],[60,.73],[63,.52],[66,.20],[69,.085],[72,.023],[76,0]],
  [[63,1],[66,.62],[69,.30],[72,.102],[75,.039],[79,0]],
  [[66,1],[69,.75],[72,.274],[75,.137],[78,.054],[81,.016],[84,0]],
  [[70,1],[72,.80],[75,.52],[78,.237],[81,.15],[84,.058],[87,.014],[91,0]]
]
let geometry,sequence=-1
function measure(forceType=false){
  if(forceType)fitType(true)
  if(!stage)return
  sequence=-1
  const w=stage.clientWidth,h=stage.clientHeight
  const portrait=w<=h
  const scale=Math.min(w/320*(portrait?1.08:1),h/181)
  const sourceWidth=Math.ceil(113*scale),sourceHeight=Math.ceil(sourceWidth*.71)
  const origins=portrait?
    [[-.49,-.57],[.49,-.57],[-.85,-.03],[.85,.03],[-.49,.57],[.49,.57]]:
    [[-.29,-.5],[0,-.54],[.43,-.48],[-.39,.53],[0,.56],[.41,.5]]
  geometry={w,h,scale,sourceWidth,sourceHeight,portrait,origins}
  for(const face of faces){
    face.style.width=sourceWidth+'px'
    face.style.height=sourceHeight+'px'
  }
}
function edge(u,offset){
  const {w,h,scale}=geometry
  const topX=curve(seams,u,1),bottomX=curve(seams,u,3)
  const topY=curve(seams,u,2),bottomY=curve(seams,u,4)
  return {
    x:w/2+((topX+bottomX)/2-160)*scale,
    y:h/2+((topY+bottomY)/2-100)*scale+offset,
    height:(bottomY-topY)*scale,tilt:(bottomX-topX)/(bottomY-topY)
  }
}
function placeFace(face,u,offset){
  if(u<-.35||u>21){face.style.visibility='hidden';return}
  let left=edge(u-.977,offset),right=edge(u-.023,offset)
  if(left.x>right.x)[left,right]=[right,left]
  const dx=right.x-left.x,dy=right.y-left.y
  const tilt=(left.tilt+right.tilt)*.5
  // Keep the original project image readable on both sides. A perspective
  // divide compresses the far edge without re-rasterising the artwork.
  if(dx-tilt*dy<.65){face.style.visibility='hidden';return}
  const {sourceWidth:w,sourceHeight:h}=geometry
  const ratio=left.height/right.height
  const x=left.x-tilt*left.height/2,y=left.y-left.height/2
  const m=(ratio-1)/w
  face.style.transform='matrix3d('+[
    dx*ratio/w+m*left.x,dy*ratio/w+m*left.y,0,m,
    tilt*left.height/h,left.height/h,0,0,0,0,1,0,x,y,0,1
  ].join(',')+')'
  face.style.zIndex=Math.round(left.height+right.height)
  face.style.visibility='visible'
}
function projects(p){
  if(p===sequence)return
  sequence=p
  const {w,h,scale,portrait,origins}=geometry
  const clock=p*94
  const x=curve(titleTravel,clock)
  const spread=portrait?.175:.307
  for(let i=0;i<heads.length;i++){
    const start=i?spread:spread*.92
    const end=i?.66:.73
    const shift=(i?-1:1)*w*((start+end)*x-start)
    heads[i].style.transform='translate3d('+shift+'px,0,0)'
  }
  workNote.style.opacity=1-smooth(segment(clock,48,56))
  const active=clock<63
  ribbon.hidden=!active
  if(active){
    const distance=curve(travel,clock)
    const extra=h/2-100*scale
    const offset=extra*(1-smooth(segment(clock,0,21))-smooth(segment(clock,39,62)))
    faces.forEach((face,i)=>placeFace(face,distance-i,offset))
  }
  grid.inert=clock<83
  grid.hidden=clock<50
  if(clock<50)return
  covers.forEach((el,i)=>{
    const route=landings[i]
    const amount=curve(route,clock)
    // Keep each image, its soft edge and its label on the same timeline.
    const landing=Math.min(85,route[route.length-1][0])
    el.style.setProperty('--reveal',smooth(segment(clock,landing-10,landing-2)))
    el.style.visibility=clock<=route[0][0]?'hidden':'visible'
    const [x,y]=origins[i]
    el.style.transform=amount?'perspective('+w+'px) translate3d('+x*amount*w+'px,'+y*amount*h+'px,0) rotateX('+y*amount*24+'deg) rotateY('+(-x*amount*22)+'deg) rotate('+x*y*amount*14+'deg)':''
  })
}
const heading=$('#about h2')
let words=[]
if(heading){
  const copy=heading.textContent
  heading.textContent=''
  for(const part of copy.split(' ')){
    const word=document.createElement('span')
    word.textContent=part
    heading.append(word,' ')
    words.push(word)
  }
}
const cases=list('.cases article')
let current=0
function changeCase(step){
  cases[current].hidden=true
  current=(current+step+cases.length)%cases.length
  cases[current].hidden=false
  $('#research .transport span').textContent='0'+(current+1)+' / '+String(cases.length).padStart(2,'0')
}
list('#research button').forEach((button,i)=>button.onclick=()=>changeCase(i?1:-1))
if(cases.length){
  let origin
  $('.cases').ontouchstart=e=>origin=e.touches[0]
  $('.cases').ontouchend=e=>{
    const touch=e.changedTouches[0],dx=touch.clientX-origin.clientX
    if(Math.abs(dx)>Math.max(50,Math.abs(touch.clientY-origin.clientY)))changeCase(dx<0?1:-1)
  }
}
let frame=0,previous=0,filmPos=null,workPos=null,workTarget=null
function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
function progress(el,child){
  return clamp(-el.getBoundingClientRect().top/Math.max(1,el.offsetHeight-child.offsetHeight))
}
function follow(x,y,amount){
  if(x===null||Math.abs(x-y)<.0003)return y
  schedule()
  return x+(y-x)*amount
}
function draw(now){
  frame=0
  // When the page has rested, start with one frame of movement. Counting
  // idle time would make a single wheel notch jump halfway to its target.
  const dt=now-previous>85?16.67:Math.max(1,Math.min(42,now-previous))
  const amount=1-Math.exp(-dt/62)
  previous=now
  const line=bar.offsetHeight*.72
  const isLight=darkAreas.some(el=>{
    const bounds=el.getBoundingClientRect()
    return bounds.top<=line&&bounds.bottom>line
  })
  const overContent=film?stage.getBoundingClientRect().bottom<line:scrollY>35
  const meter=$('.reading-progress')
  const storyRect=meter?$('.story').getBoundingClientRect():null
  bar.classList.toggle('light',isLight)
  bar.classList.toggle('frost',overContent)
  if(meter&&storyRect){
    meter.style.transform='scaleX('+clamp((innerHeight-storyRect.top)/storyRect.height)+')'
  }
  if(eyeIntro)analyseEye()
  if(!film)return
  const rect=heading.getBoundingClientRect()
  const filmProgress=progress(track,film)
  const location=progress(showcase,stage)
  updateChapters()
  if(reduced.matches){
    followFilm(filmProgress)
    return
  }
  filmPos=follow(filmPos,filmProgress,amount)
  // Filter the incoming scroll velocity as well as position. Direct links
  // and restored scroll positions initialise at their correct pose.
  const blend=1-Math.exp(-dt/(geometry.portrait?44:59))
  workTarget=follow(workTarget,location,blend)
  workPos=follow(workPos,workTarget,blend)
  followFilm(filmPos)
  projects(workPos)
  const ratio=clamp((innerHeight*.77-rect.top)/(innerHeight*.37+rect.height*.62))
  words.forEach((word,i)=>{
    const c=Math.round(112-89*clamp((ratio*(words.length+2)-i)/3))
    const key=String(c)
    if(word.dataset.c!==key){
      word.dataset.c=key
      word.style.color='rgb('+c+' '+c+' '+(c-2)+')'
    }
  })
}
const reveal=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(isIntersecting){
    target.classList.remove('waiting')
    reveal.unobserve(target)
  }
}),{rootMargin:'0px 0px -5% 0px'})
if(!reduced.matches){
  const candidates=list('[data-rise], .cases, .feature-copy, .desk-link, .proposal, .foot-links')
  const vh=innerHeight
  const tops=candidates.map(el=>el.getBoundingClientRect().top)
  candidates.forEach((el,i)=>{
    if(tops[i]>=vh){
      el.classList.add('waiting')
      reveal.observe(el)
    }
  })
}
reduced.onchange=()=>{
  root.classList.toggle('motion',!reduced.matches)
  filmPos=workPos=workTarget=null
  lastCopy=-1
  if(grid){
    grid.hidden=false
    grid.inert=false
    for(const el of [grid,identity,...covers,...words])el.removeAttribute('style')
  }
  measure()
  schedule()
}
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',()=>{measure(true);schedule()})
document.fonts.ready.then(()=>{measure();schedule()})
if(scrollY>0)requestAnimationFrame(()=>{measure();schedule()})
else{
  addEventListener('scroll',()=>{if(!geometry)measure();schedule()},{once:true,passive:true})
  requestAnimationFrame(()=>measure())
}

// Product previews use captures from the live Zeno site.
const products=list('.product-switch button')
products.forEach(button=>button.onclick=()=>{
  products.forEach(other=>{
    other.setAttribute('aria-pressed',other===button)
    document.getElementById(other.getAttribute('aria-controls')).hidden=other!==button
  })
})
function openProduct(){
  const product=products.find(b=>'#'+b.getAttribute('aria-controls')===location.hash)
  if(!product)return
  product.click()
  $('#products').scrollIntoView()
}
if(products.length){
  openProduct()
  addEventListener('hashchange',openProduct)
}
let previewID=0
const previews=list('.specifics button')
previews.forEach((button,index)=>button.onclick=async()=>{
  const id=++previewID
  const direction=index>previews.findIndex(b=>b.getAttribute('aria-pressed')==='true')?1:-1
  const img=new Image()
  const small=innerWidth<520&&devicePixelRatio<=2
  img.src='/images/'+button.dataset.screen+(small?'-320w':'')+'.webp'
  img.alt='Zeno '+button.textContent
  try{await img.decode()}catch{return}
  if(previewID!==id)return
  previews.forEach(other=>other.setAttribute('aria-pressed',other===button))
  const phone=$('.phone')
  const previous=$('img',phone)
  phone.replaceChildren(img)
  const note=$('.detail')
  note.textContent=button.dataset.note
  if(reduced.matches)return
  const opts={duration:475,easing:'cubic-bezier(.24,.8,.22,1)'}
  phone.append(previous)
  previous.animate([{transform:'none'},{transform:'translateX('+(-100*direction)+'%)'}],opts).finished.then(()=>previous.remove())
  img.animate([{transform:'translateX('+(100*direction)+'%)'},{transform:'none'}],opts)
  note.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],opts)
})
if($('.phone')){
  let origin
  const phone=$('.phone')
  phone.ontouchstart=e=>origin=e.touches[0]
  phone.ontouchend=e=>{
    const to=e.changedTouches[0]
    const dx=to.clientX-origin.clientX
    if(Math.abs(dx)<Math.max(30,Math.abs(to.clientY-origin.clientY)))return
    const index=previews.findIndex(b=>b.getAttribute('aria-pressed')==='true')
    previews[(index+previews.length+(dx<0?1:-1))%previews.length].click()
  }
}

async function copyText(value,button){
  const label=button.textContent
  try{
    await navigator.clipboard.writeText(value)
    button.textContent='Copied'
    setTimeout(()=>button.textContent=label,1700)
  }catch{window.prompt('Copy this text',value)}
}
const goal=$('#goal')
if(goal){
  const note=$('.draft-note'),scope=$('.scope')
  const examples=['Let customers book a visit without calling us.','Route return requests and draft replies for review.','Follow up automatically if a lead hasn’t heard from us.','Let customers place a repeat order in two taps.','Show me where to start with our current process.']
  function updateScope(){
    scope.textContent=goal.selectedOptions[0].dataset.scope
    $('#context').placeholder='For example, '+examples[goal.selectedIndex]
    if(!reduced.matches)scope.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:340})
    note.textContent='Opens a draft in your email app.'
  }
  goal.onchange=updateScope
  list('[data-choice]').forEach(a=>a.addEventListener('click',()=>{
    goal.selectedIndex=Number(a.dataset.choice)
    updateScope()
  }))
  function brief(){
    const context=$('#context').value.trim()
    return ['Hi Sahil,','I’d like a quote for the following project.','My goal is '+goal.value.toLowerCase()+'.',context,'Could you share your availability and an estimate?'].filter(Boolean).join('\n\n')
  }
  $('.copy-brief').onclick=e=>copyText(brief(),e.currentTarget)
  $('#draft').onclick=()=>{
    note.textContent='No email app? Copy your brief and send it to '+$('.email').textContent.trim()+'.'
    location.href=$('.email').href+'?subject='+encodeURIComponent('Project enquiry — '+goal.value)+'&body='+encodeURIComponent(brief())
  }
}
if($('.share'))$('.share').onclick=e=>copyText(location.href.split('#')[0],e.currentTarget)
const filters=list('.filters button')
filters.forEach((button,index)=>button.onclick=()=>{
  filters.forEach(other=>other.setAttribute('aria-pressed',other===button))
  let count=0
  for(const card of list('.collection .project')){
    card.hidden=!!index&&Number(card.dataset.group)!==index
    if(card.hidden)continue
    card.classList.remove('waiting')
    if(!reduced.matches)card.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:520,delay:Math.min(count,4)*55,fill:'backwards',easing:'cubic-bezier(.2,.75,.25,1)'})
    count++
  }
  $('.filters span').textContent=count+' project'+(count===1?'':'s')
})
// Native scroll snapping keeps horizontal swipes independent of page scroll.
const shelf=$('.reading-shelf')
if(shelf){
  const row=$('.stories',shelf)
  const articles=list('a',row)
  const meter=$('.shelf-progress',shelf)
  const count=$('.transport span',shelf)
  const step=()=>articles[1].offsetLeft-articles[0].offsetLeft
  const index=()=>Math.round(row.scrollLeft/step())
  meter.style.setProperty('--part',100/articles.length+'%')
  const number=n=>String(n).padStart(2,'0')
  function reflect(){
    const i=index()
    const label=number(i+1)+' / '+number(articles.length)
    if(count.textContent!==label)count.textContent=label
    meter.style.setProperty('--offset',i*100+'%')
  }
  function turn(direction){
    const next=(index()+direction+articles.length)%articles.length
    row.scrollTo({left:step()*next,behavior:reduced.matches?'instant':'smooth'})
  }
  list('.transport button',shelf).forEach((button,i)=>button.onclick=()=>turn(i?1:-1))
  row.addEventListener('scroll',reflect,{passive:true})
  new ResizeObserver(reflect).observe(row)
  reflect()
}
// Reveal the original beneath each of the three recorded model outputs.
const scan=$('.scan')
if(scan){
  const divider=$('input',scan)
  const buttons=list('.model-select button')
  const predictions=list('.predictions .fundus')
  const stats=list('.findings dd')
  const revealOriginal=()=>{
    scan.style.setProperty('--split',divider.value+'%')
    divider.setAttribute('aria-valuetext',divider.value+'% original, '+(100-divider.value)+'% predictions')
  }
  divider.addEventListener('input',revealOriginal)
  revealOriginal()
  buttons.forEach((button,i)=>{
    button.onclick=()=>{
      buttons.forEach((item,n)=>item.setAttribute('aria-pressed',n===i))
      predictions.forEach((plot,n)=>plot.style.display=n===i?'block':'none')
      $('.model-label').textContent='YOLOv8 '+button.textContent
      ;['precision','recall','score'].forEach((key,n)=>stats[n].textContent=button.dataset[key]+'%')
      if(!reduced.matches) $('.findings dl').animate(
        [{opacity:.35,transform:'translateY(4px)'},{opacity:1,transform:'none'}],
        {duration:340,easing:'ease-out'})
    }
  })
}
