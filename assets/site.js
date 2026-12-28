(function(){
  var calm=matchMedia('(prefers-reduced-motion: reduce)').matches,$=function(s){return [].slice.call(document.querySelectorAll(s))};
  // Tabs follow the page
  var tabs=$('.tabs a'),pill=document.querySelector('.tabs i'),secs=$('[data-tab]'),cur=-1,lock=0;
  var first=1;tabs.forEach(function(t){var c=t.cloneNode(true);['href','aria-current','aria-pressed','data-mode','type'].forEach(function(a){c.removeAttribute(a)});pill.appendChild(c)});pill.setAttribute('aria-hidden','true');pill.inert=true;
  function clip(t){if(!t||!t.offsetWidth)return;if(first)pill.style.transition='none';var l=t.offsetLeft;pill.style.clipPath='inset(4px '+(pill.offsetWidth-l-t.offsetWidth)+'px 4px '+l+'px round 99px)';if(first){void pill.offsetWidth;pill.style.transition='';first=0}}
  // Fonts arriving or the lock leaving change the widths: refit at once, without sliding
  if(window.ResizeObserver){var fit0=new ResizeObserver(function(){first=1;place()});fit0.observe(pill);tabs.forEach(function(t){fit0.observe(t)})}
  function set(i){if(i===cur)return;cur=i;tabs.forEach(function(t,k){k===i?t.setAttribute('aria-current','true'):t.removeAttribute('aria-current')});place()}
  function place(){clip(tabs[cur])}
  function spy(){var y=innerHeight*.35,i=0;secs.forEach(function(s,k){if(s.getBoundingClientRect().top<y)i=k});if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)i=secs.length-1;if(!lock)set(i)}
  tabs.forEach(function(t,i){t.addEventListener('click',function(e){e.preventDefault();set(i);lock=1;clearTimeout(t._t);var top=i?secs[i].getBoundingClientRect().top+scrollY-24:innerWidth<720?secs[0].getBoundingClientRect().top+scrollY-20:innerWidth<1100?secs[0].getBoundingClientRect().top+scrollY-24:0;scrollTo({top:top,behavior:calm||!e.detail?'instant':'smooth'});try{history.replaceState(null,'',t.getAttribute('href'))}catch(x){}t._t=setTimeout(function(){lock=0;spy()},900)})});
  // Tabs only appear at the bottom after scrolling
  var bar=document.querySelector('.bar'),main=document.querySelector('.main');
  function room(){var r=main.getBoundingClientRect();bar.style.setProperty('--ml',r.left+'px');bar.style.setProperty('--mw',r.width+'px')}
  room();addEventListener('resize',room);
  function dock(){bar.classList.toggle('dock',scrollY>80)}
  dock();addEventListener('scroll',dock,{passive:true});addEventListener('resize',dock);
  addEventListener('scroll',spy,{passive:true});addEventListener('resize',function(){place();spy()});if(document.fonts)document.fonts.ready.then(place);set(0);spy();
  // Videos load when near, play when seen
  var near=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting&&!v.src){v.src=v.dataset.src;v.load()}})},{rootMargin:'600px'});
  // People who ask for less motion get normal video controls instead of autoplay
  function go(v){if(!v.src){v.src=v.dataset.src;v.load()}var p=v.play();if(p)p.catch(function(){})}
  var see=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;v._in=e.isIntersecting;v._in?go(v):v.pause()})},{threshold:.15});
  $('.vid video').forEach(function(v){near.observe(v);if(calm){v.autoplay=false;v.controls=true}else see.observe(v)});
  // Phones in low power mode block autoplay until the first touch
  if(!calm)addEventListener('touchend',function(){$('.vid video').forEach(function(v){if(v._in&&v.paused)go(v)})},{passive:true});
  // Entrance
  var els=$('.in');if(calm)els.forEach(function(e){e.classList.add('on')});else{var io=new IntersectionObserver(function(es){var k=0;es.forEach(function(e){if(e.isIntersecting){e.target.style.transitionDelay=Math.min(k++*60,240)+'ms';e.target.classList.add('on');io.unobserve(e.target);setTimeout(function(){e.target.style.transitionDelay='';e.target.classList.remove('in')},1300)}})},{rootMargin:'0px 0px -6% 0px'});els.forEach(function(e){io.observe(e)})}
  // The five steps act themselves out once they are properly in view
  var act=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('go2');act.unobserve(e.target)}})},{threshold:.45});$('.step').forEach(function(s){act.observe(s)});
  // Teaching passes hang from their lanyards: brush past them, or swipe the row, and they swing and settle
  var row=document.querySelector('.passes');if(row&&!calm){
    var ps=$('.ps').map(function(el){return{el:el,a:0,v:0,x:el.offsetLeft,w:0,seals:[]}}),raf=0,last=0,seen=0;
    function fit(){ps.forEach(function(p){p.x=p.el.offsetLeft;p.w=p.el.offsetWidth||258;p.seals=[]});$('.seal').forEach(function(s){var c=s.offsetLeft+s.offsetWidth/2,b=ps[0];ps.forEach(function(p){if(Math.abs(p.x+p.w/2-c)<Math.abs(b.x+b.w/2-c))b=p});b.seals.push({el:s,r:s.offsetTop+s.offsetHeight/2+80})})}
    function tick(t){var dt=Math.min((t-last)/1000,.032)||.016,live=0;last=t;ps.forEach(function(p){p.v+=(-30*p.a-1.5*p.v)*dt;p.a+=p.v*dt;if(Math.abs(p.a)<.02&&Math.abs(p.v)<.1)p.a=p.v=0;else live=1;p.el.style.transform=p.a?'rotate('+p.a.toFixed(3)+'deg)':'';p.seals.forEach(function(s){s.el.style.translate=p.a?(-s.r*Math.sin(p.a*Math.PI/180)).toFixed(2)+'px':''})});raf=live?requestAnimationFrame(tick):0}
    function push(p,f){p.v=Math.max(-20,Math.min(20,p.v+f));if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
    if(matchMedia('(hover:hover) and (pointer:fine)').matches)ps.forEach(function(p){p.el.addEventListener('pointermove',function(e){if(e.movementX)push(p,-e.movementX*.4)})});
    var sx=row.scrollLeft;row.addEventListener('scroll',function(){var d=row.scrollLeft-sx;sx=row.scrollLeft;ps.forEach(function(p,i){push(p,d*(.2+i*.03))})},{passive:true});
    new IntersectionObserver(function(es,o){if(es[0].isIntersecting){o.disconnect();fit();ps.forEach(function(p,i){setTimeout(function(){push(p,i%2?-16:16)},i*60)})}},{threshold:.3}).observe(row);addEventListener('resize',fit)}
  // How I work with AI opens from the button beside the contact icons
  var aid=document.querySelector('.aid'),ab=document.querySelector('.so .t');
  if(aid&&ab&&aid.showModal){ab.addEventListener('click',function(){aid.showModal();aid.focus({preventScroll:true})});aid.querySelector(':scope>.x').addEventListener('click',function(){aid.close()});
    aid.addEventListener('click',function(e){if(e.target!==aid)return;var r=aid.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)aid.close()})}
})();
