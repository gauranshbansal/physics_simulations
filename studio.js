(() => {
  const groups = ['Touch & response','Living fields','Scrolling','The collection','Discovery']
  const studies = [
    ['Gravity well','Move across the page to bend the coordinate grid.'],
    ['Echo chamber','Click in two places to overlap expanding wavefronts.'],
    ['Cloud chamber','Click empty space to release curved particle tracks.'],
    ['Tether','Move quickly, then stop. A weighted thread follows your hand.'],
    ['Electric dipole','Move one charge. Click to place the other.'],
    ['Light pen','Draw with the pointer. Faster strokes leave a wider spectrum.'],
    ['Pendulum choir','Watch the pendulums drift apart and meet again.'],
    ['Standing waves','Move horizontally to tune the number of nodes.'],
    ['Twin suns','Move vertically to change the separation of the two stars.'],
    ['Aurora','Move across the sky to tilt the luminous curtains.'],
    ['Crystal growth','Click to grow a new sixfold crystal.'],
    ['Phase portrait','Move up and down to tune a pair of oscillators.'],
    ['Depth of field','Scroll down. The laboratory recedes behind the type.'],
    ['Developing bath','Scroll to develop the photograph from monochrome to colour.'],
    ['Elastic type','Scroll at different speeds to stretch and release the title.'],
    ['Orbital clock','Scroll to advance the brass dial along the right edge.'],
    ['Seismograph','Scroll in bursts. The trace records direction and speed.'],
    ['Iris shutter','Scroll to close the aperture over the featured image.'],
    ['Balance point','Move across the cards to tip them toward your hand.'],
    ['Reading light','Move across a card to cast a warm pool of light.'],
    ['Chromatic focus','Hover or tab through monochrome cards to restore colour.'],
    ['Microscope','Move over a thumbnail to inspect the image at 2×.'],
    ['Field notes','Hover over a simulation to read its description.'],
    ['Specimen index','Scan circular specimens and use the existing filters.'],
    ['Orbital shelf','Point to a planet, then open its simulation in the centre.'],
    ['Question paths','Choose a question to uncover a route through the library.'],
    ['Double exposure','Choose two simulations to compare their ideas side by side.'],
    ['Serendipity','Draw a simulation from the collection without repeats.'],
    ['Topic threads','Choose a tag to follow the connections between simulations.'],
    ['Personal syllabus','Add simulations to a reading list in this tab.']
  ]
  const get = id => document.getElementById(id)
  const row = get('sim-row')
  const panel = document.createElement('aside')
  panel.id = 'studio'
  panel.innerHTML = '<div id="choices" hidden></div><header><button aria-expanded="false" aria-controls="choices"></button><button aria-label="Previous experiment">←</button><button aria-label="Next experiment">→</button><button aria-label="All experiments">☰</button></header><p aria-live="polite"></p>'
  document.body.append(panel)
  const [label, back, next, menu] = panel.querySelectorAll('header button')
  const choices = get('choices')
  const atlas = document.createElement('section')
  atlas.id = 'atlas'
  get('featured').before(atlas)
  const layer = document.createElement('canvas')
  layer.id = 'field'
  layer.setAttribute('aria-hidden','true')
  document.body.append(layer)
  const ctx = layer.getContext('2d')
  const tau = Math.PI * 2
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let index, width, height, x, y, anchor, time, last, velocity, previousScroll
  let events = [], trail = [], trace = [], beads = []
  let frameId
  function resize() {
    width = innerWidth
    height = innerHeight
    const ratio = Math.min(devicePixelRatio, 1.5)
    layer.width = width * ratio
    layer.height = height * ratio
    layer.style.width = width + 'px'
    layer.style.height = height + 'px'
    ctx.scale(ratio,ratio)
    x = width * .71
    y = height * .45
    anchor = [width * .37,height * .44]
  }
  resize()
  function toggle() {
    choices.hidden = !choices.hidden
    label.setAttribute('aria-expanded', String(!choices.hidden))
    if (!choices.hidden) choices.querySelector('[aria-current=true]').scrollIntoView({block:'nearest'})
  }
  function select(n) {
    index = (n + studies.length) % studies.length
    location.hash = 'study-' + (index+1)
    document.body.dataset.study = index
    row.querySelectorAll('.example-active').forEach(card=>card.classList.remove('example-active'))
    choices.hidden = true
    label.setAttribute('aria-expanded','false')
    label.innerHTML = '<small>' + groups[Math.floor(index/6)] + ' · ' + (index+1) + '/30</small>' + studies[index][0]
    panel.querySelector('p').textContent = studies[index][1]
    choices.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-current',i===index))
    atlas.hidden = index < 24
    atlas.replaceChildren()
    if (index >= 24) discover(index)
    cancelAnimationFrame(frameId)
    resize()
    time = velocity = 0
    last = performance.now()
    events = [[x,y,0]]
    trail = []
    trace = []
    beads = Array.from({length:22},(_,i)=>[x-i*6,y,0,0])
    const top = index >= 18 && index < 24 ? get('library').getBoundingClientRect().top + scrollY - (innerWidth<768?0:60) : 0
    window.scrollTo({top,behavior:'instant'})
    previousScroll = scrollY
    render(last)
  }
  groups.forEach((name,g)=>{
    const title = document.createElement('small')
    title.textContent = name
    const section = document.createElement('section')
    choices.append(title,section)
    studies.slice(g*6,g*6+6).forEach(([name],i)=>{
      const button = document.createElement('button')
      button.textContent = (g*6+i+1) + '  ' + name
      button.onclick = ()=>select(g*6+i)
      section.append(button)
    })
  })
  choices.insertAdjacentHTML('beforeend','<a href="./index.html">Open plain preview</a>')
  label.onclick = menu.onclick = toggle
  back.onclick = ()=>select(index-1)
  next.onclick = ()=>select(index+1)
  window.addEventListener('keydown', e=>{
    if (e.target.closest('input,textarea,select') || e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key==='Escape' && !choices.hidden) toggle()
    if (e.key==='ArrowRight' || e.key==='ArrowLeft') {
      e.preventDefault()
      select(index + (e.key==='ArrowRight'?1:-1))
    }
  })
  function respond(e) {
    if (panel.contains(e.target)) return
    x=e.clientX
    y=e.clientY
    const card=e.target.closest('.sim-card')
    if (card && index>=18 && index<23) {
      const box=card.getBoundingClientRect()
      const u=(x-box.left)/box.width
      card.style.setProperty('--mx',100*u+'%')
      card.style.setProperty('--my',100*(y-box.top)/box.height+'%')
      card.style.setProperty('--lean',(u-.5)*7+'deg')
      card.style.setProperty('--lift','1.025')
      card.dataset.note=simulations.find(s=>card.getAttribute('href')===s.url)?.description || ''
    }
    if (index===5) {
      trail.push([x,y,time])
      if (trail.length>150) trail.shift()
    }
    if (e.type==='pointerdown') {
      if (index===10) events=[]
      events.push([x,y,time])
      if (events.length>8) events.shift()
      anchor=[x,y]
    }
    if (reduced.matches) render(performance.now())
  }
  row.addEventListener('pointerout', e=>{
    const card=e.target.closest('.sim-card')
    if (card && !card.contains(e.relatedTarget)) {
      card.style.removeProperty('--lean')
      card.style.removeProperty('--lift')
    }
  })
  window.addEventListener('pointermove',respond)
  row.addEventListener('click',e=>{
    const card=e.target.closest('.sim-card')
    if (!card || index<18 || index>22 || !e.detail || !matchMedia('(pointer:coarse)').matches) return
    if (card.classList.contains('example-active')) return
    e.preventDefault()
    row.querySelector('.example-active')?.classList.remove('example-active')
    card.classList.add('example-active')
  })
  window.addEventListener('pointerdown',respond)
  window.addEventListener('resize',()=>{resize();render(performance.now())})
  window.addEventListener('scroll',()=>{if(reduced.matches) render(performance.now())})
  reduced.addEventListener('change',()=>render(performance.now()))
  function line(points,color,weight=1) {
    ctx.beginPath()
    for (const [a,b] of points) ctx.lineTo(a,b)
    ctx.strokeStyle=color
    ctx.lineWidth=weight
    ctx.stroke()
  }
  function dot(a,b,r,color,ring=false) {
    ctx.beginPath()
    ctx.arc(a,b,r,0,tau)
    if (ring) {
      ctx.lineWidth=1
      ctx.strokeStyle=color
      ctx.stroke()
    } else {
      ctx.fillStyle=color
      ctx.fill()
    }
  }
  const mint='#98f6ee', gold='#ffcd85'
  const {sin,cos,exp,hypot}=Math
  const series=(count,fn)=>Array.from({length:count},(_,i)=>fn(i))
  function render(now) {
    cancelAnimationFrame(frameId)
    const dt=Math.min(.05,(now-last)/1000)
    last=now
    time+=dt
    const t=time
    const cx=width*.74, cy=height*.45, size=Math.min(width*.205,height*.31)
    const progress=scrollY/Math.max(1,document.documentElement.scrollHeight-height)
    velocity=.82*velocity+.18*(scrollY-previousScroll)
    previousScroll=scrollY
    ctx.clearRect(0,0,width,height)
    ctx.globalAlpha=.72
    switch(index) {
      case 0: {
        const warp=(a,b)=>{
          const f=.75*exp(-hypot(a-x,b-y)/145)
          return [a+(x-a)*f,b+(y-b)*f]
        }
        for(let a=0;a<width;a+=44) line(series(Math.ceil(height/12)+1,i=>warp(a,i*12)),'#94e8ff50')
        for(let b=0;b<height;b+=44) line(series(Math.ceil(width/12)+1,i=>warp(i*12,b)),'#94e8ff50')
        dot(x,y,5,mint)
        break
      }
      case 1:
      case 2:
        for(const [a,b,born] of events) {
          const age=reduced.matches ? .55 : t-born
          if(age>2.6) continue
          ctx.globalAlpha=.78*(1-age/2.6)
          if(index===1) {
            for(let i=0;i<6;i++) dot(a,b,Math.max(0,age*190-i*13),i%2?mint:gold,true)
          } else {
            for(let i=1;i<=17;i++) {
              const r=18+i*6, phase=i*2.4
              line(series(65,k=>{
                const angle=phase+Math.min(age,1.5)*k*.09*(i%2?1:-1)
                return [a+r*(cos(angle)-cos(phase)),b+r*(sin(angle)-sin(phase))]
              }),i%3?mint:gold,.8)
            }
          }
        }
        break
      case 3:
        beads.forEach((p,i)=>{
          const leader=beads[i-1] || [x,y]
          for(let axis=0;axis<2;axis++) {
            p[axis+2]=.25*p[axis+2]+.32*(leader[axis]-p[axis])+(axis===1 ? 1.85 : 0)
            p[axis]+=p[axis+2]
          }
          dot(p[0],p[1],i===21?7:1.8,gold)
        })
        line(beads,gold)
        break
      case 4:
        for(let i=0;i<24;i++) {
          let a=x+12*cos(i*tau/24), b=y+12*sin(i*tau/24)
          const path=[]
          for(let k=0;k<220;k++) {
            path.push([a,b])
            const d=hypot(a-x,b-y), h=hypot(a-anchor[0],b-anchor[1])
            if(h<9 || d<1) break
            const u=(a-x)/d**3-(a-anchor[0])/h**3
            const v=(b-y)/d**3-(b-anchor[1])/h**3
            const length=hypot(u,v)
            if(!length) break
            a+=6*u/length
            b+=6*v/length
          }
          line(path,'#92eeff88')
        }
        dot(x,y,8,gold)
        dot(...anchor,8,mint)
        break
      case 5:
        trail=trail.filter(p=>t-p[2]<1.3)
        trail.slice(1).forEach(([a,b,born],i)=>{
          const [u,v]=trail[i]
          ctx.globalAlpha=.6*(1-(t-born)/1.3)
          for(let k=-2;k<=2;k++) {
            const offset=k*Math.min(10,hypot(a-u,b-v)*.17)
            line([[u,v+offset],[a,b+offset]],'hsl('+(180+k*44)+' 90% 75%)',2)
          }
        })
        break
      case 6:
        for(let i=0;i<19;i++) {
          const length=size*(1.55-i*.036)
          const angle=.48*cos(t*tau*(24+i)/36)
          const a=cx+length*sin(angle),b=cy-size*.78+length*cos(angle)
          line([[cx,cy-size*.78],[a,b]],'#ffd8a577')
          dot(a,b,4+i*.18,i%2?gold:mint)
        }
        break
      case 7:
        for(let i=0;i<13;i++) line(series(241,k=>[
          cx-size+2*size*k/240,cy+size*.65*sin(Math.PI*k*(1+Math.floor(x/width*8))/240)*cos(t*2+i*.15)
        ]),'hsl('+(165+i*6)+' 80% 71% / .55)')
        break
      case 8:
        for(const sign of [-1,1]) {
          const r=size*(.3+.6*y/height)
          const orbit=angle=>[cx+sign*r*cos(angle),cy+sign*r*.54*sin(angle)]
          line(series(110,i=>orbit(t-i*.02)) ,sign>0?gold:mint)
          const [a,b]=orbit(t)
          const glow=ctx.createRadialGradient(a,b,0,a,b,55)
          glow.addColorStop(0,sign>0?gold:mint)
          glow.addColorStop(1,'transparent')
          dot(a,b,55,glow)
          dot(a,b,9,'white')
        }
        break
      case 9:
        for(let i=0;i<width;i+=4) {
          const base=height*(.32+.095*sin(i*.009+t*.6)+.045*cos(i*.019-t))
          const end=base-110-60*cos(i*.012+t)
          const gradient=ctx.createLinearGradient(i,base,i,end)
          gradient.addColorStop(0,'#71ffcf99')
          gradient.addColorStop(1,'#8f57ff00')
          line([[i,base],[i+100*(x/width-.5),end]],gradient,3)
        }
        break
      case 10: {
        const [a,b,born]=events.at(-1)
        const radius=size*Math.min(1,reduced.matches?1:(t-born)/3)
        for(let i=0;i<6;i++) {
          const angle=i*tau/6
          const point=r=>[a+cos(angle)*r,b+sin(angle)*r]
          line([[a,b],point(radius)],mint,2)
          for(let j=1;j<12;j++) {
            const d=j*size/13
            if(d>radius) break
            const [u,v]=point(d)
            const len=Math.min(radius-d,size*(.16+.12*cos(j*3+born)))
            for(const side of [-1,1]) line([[u,v],[u+len*cos(angle+side*tau/6),v+len*sin(angle+side*tau/6)]],mint)
          }
        }
        break
      }
      case 11:
        for(let j=0;j<9;j++) line(series(501,k=>{
          const angle=k*tau/500
          return [cx+size*sin(3*angle+t*.38+j*.035),cy+size*.8*sin((2+Math.floor(y/height*6))*angle)]
        }),j===0?gold:'#f9cb8f38')
        break
      case 12: document.body.style.setProperty('--depth',scrollY*.28+'px');break
      case 13: document.body.style.setProperty('--gray',Math.max(0,1-scrollY/height*2));break
      case 14:
        document.body.style.setProperty('--tracking',Math.min(3,Math.abs(velocity)*.14)+'px')
        document.body.style.setProperty('--shift',Math.max(-30,Math.min(30,velocity))+'px')
        break
      case 15: {
        const a=width-58,b=height*.52
        dot(a,b,43,'#07101e')
        for(let i=0;i<60;i++) {
          const angle=i*tau/60
          const point=r=>[a+r*sin(angle),b-r*cos(angle)]
          line([point(i%5?36:31),point(39)],gold)
        }
        dot(a+32*sin(progress*tau),b-32*cos(progress*tau),5,mint)
        ctx.fillStyle='white'
        ctx.font='13px monospace'
        ctx.textAlign='center'
        ctx.fillText(Math.round(progress*100)+'%',a,b+5)
        break
      }
      case 16:
        trace.unshift(Math.tanh(velocity/14)*44)
        trace.length=Math.min(trace.length,160)
        line(trace.map((v,i)=>[width-57+v,100+i*2.5]),mint,1.6)
        dot(width-57+trace[0],100,4,gold)
        break
      case 17: document.body.style.setProperty('--iris',Math.max(4,82-scrollY/height*105)+'%');break
    }
    if(index<18 && !reduced.matches) frameId=requestAnimationFrame(render)
  }
  function discover(n) {
    const chosen = new Set(JSON.parse(sessionStorage.getItem('study-list') || '[]'))
    const heading = ['Orbital shelf','Begin with a question','Two ways of seeing','A chance encounter','Follow a thread','Your syllabus'][n-24]
    atlas.innerHTML = '<small>Simulations library / Discovery</small><h1>'+heading+'</h1>'
    const controls=document.createElement('div')
    const results=document.createElement('div')
    atlas.append(controls,results)
    function button(parent,name,action) {
      const b=document.createElement('button')
      b.textContent=name
      b.onclick=action
      parent.append(b)
      return b
    }
    function card(s) {
      const article=document.createElement('article')
      article.innerHTML='<img alt=""><div><small></small><h2></h2><p></p><a>Launch simulation ↗</a></div>'
      article.querySelector('img').src=s.image
      article.querySelector('small').textContent=s.category
      article.querySelector('h2').textContent=s.title
      article.querySelector('p').textContent=s.subtitle
      article.querySelector('a').href=s.url
      return article
    }
    function shelf(list) {
      results.className='shelf'
      results.replaceChildren(...list.map(card))
    }
    function options(items,select) {
      items.forEach((item,i)=>button(controls,item,()=>{
        Array.from(controls.children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
        select(item,i)
      }))
      controls.firstChild.click()
    }
    if(n===24) {
      results.className='wheel'
      const centre=document.createElement('a')
      results.append(centre)
      simulations.forEach((s,i)=>{
        const choose=()=>{
          centre.textContent=s.title+' ↗'
          centre.href=s.url
        }
        const b=button(results,'',choose)
        b.onpointerenter=b.onfocus=choose
        b.style.left=50+50*sin(i*tau/simulations.length)+'%'
        b.style.top=50-50*cos(i*tau/simulations.length)+'%'
        const image=new Image()
        image.src=s.image
        image.alt=s.title
        b.append(image)
        if(!i) choose()
      })
    }
    if(n===25) {
      const routes=[
        ['What can we hear?',4,5,12],
        ['When does prediction fail?',7,6,5],
        ['How does order emerge?',1,11,12],
        ['How do we measure the invisible?',0,3,2],
        ['How do we compute change?',9,10,8]
      ]
      options(routes.map(r=>r[0]),(_,i)=>shelf(routes[i].slice(1).map(j=>simulations[j])))
    }
    if(n===26) {
      const pair=[1,7]
      const selectors=pair.map((value,i)=>{
        const select=document.createElement('select')
        select.style.cssText='background:#101824;color:white;padding:12px;width:48%;margin:0 2% 22px 0;border-radius:8px'
        select.setAttribute('aria-label','Simulation '+(i+1))
        simulations.forEach((s,j)=>select.add(new Option(s.title,j)))
        select.value=value
        select.onchange=()=>{
          if(+select.value===pair[1-i]) {
            pair[1-i]=pair[i]
            selectors[1-i].value=pair[i]
          }
          pair[i]=+select.value
          compare()
        }
        controls.append(select)
        return select
      })
      function compare() {
        shelf(pair.map(i=>simulations[i]))
        pair.forEach((i,j)=>results.children[j].querySelector('p').textContent=simulations[i].description)
      }
      compare()
    }
    if(n===27) {
      let pool=[]
      function draw() {
        if(!pool.length) pool=simulations.slice()
        const s=pool.splice(Math.floor(Math.random()*pool.length),1)[0]
        results.replaceChildren(card(s))
        results.querySelector('p').textContent=s.description
      }
      button(controls,'Draw again ↻',draw)
      draw()
    }
    if(n===28) {
      const tags=[...new Set(simulations.flatMap(s=>s.tags))].filter(tag=>simulations.filter(s=>s.tags.includes(tag)).length>1)
      options(tags,tag=>shelf(simulations.filter(s=>s.tags.includes(tag))))
    }
    if(n===29) {
      function update() {
        controls.replaceChildren()
        shelf([...chosen].map(i=>simulations[i]))
        simulations.forEach((s,i)=>{
          const active=chosen.has(i)
          const b=button(controls,(active?'✓ ':'+ ')+s.title,()=>{
            if(active) chosen.delete(i)
            else chosen.add(i)
            sessionStorage.setItem('study-list',JSON.stringify([...chosen]))
            update()
          })
          b.setAttribute('aria-pressed',active)
          b.style.fontSize='12px'
        })
        if(!chosen.size) results.textContent='Choose a title to start your list.'
        results.style.marginTop='24px'
      }
      update()
    }
  }
  window.addEventListener('hashchange',()=>{
    const number=Number(location.hash.split('-')[1])
    if(number>=1 && number<=30 && index!==number-1) select(number-1)
  })
  const initial=Number(location.hash.split('-')[1])
  select(initial>=1 && initial<=30?initial-1:0)
  get('wbEnterBtn').click()
})()
