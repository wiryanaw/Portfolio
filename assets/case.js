(function(){
  var calm=matchMedia('(prefers-reduced-motion: reduce)').matches,$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))},one=function(s){return document.querySelector(s)};
  var root=document.documentElement,toc=one('.toc'),dlg=one('dialog'),sw=$('.sw [data-mode]'),pill=one('.sw .tabs i'),read=one('.sw>span'),links=[],mode='short',navs={short:one('.toc ol').innerHTML},time={short:read.textContent};
  var first=1;sw.forEach(function(t){var c=t.cloneNode(true);['href','aria-current','aria-pressed','data-mode','type'].forEach(function(a){c.removeAttribute(a)});pill.appendChild(c)});pill.setAttribute('aria-hidden','true');pill.inert=true;
  function clip(t){if(!t||!t.offsetWidth)return;if(first)pill.style.transition='none';var l=t.offsetLeft;pill.style.clipPath='inset(4px '+(pill.offsetWidth-l-t.offsetWidth)+'px 4px '+l+'px round 99px)';if(first){void pill.offsetWidth;pill.style.transition='';first=0}}
  // Fonts arriving or the lock leaving change the widths: refit at once, without sliding
  if(window.ResizeObserver){var fit0=new ResizeObserver(function(){first=1;place()});fit0.observe(pill);sw.forEach(function(t){fit0.observe(t)})}
  function place(){clip(sw.filter(function(x){return x.dataset.mode===mode})[0])}
  // Contents follow the page
  function mark(){var cur=0,y=innerHeight*.3;links.forEach(function(a,i){var t=document.getElementById(a.hash.slice(1));if(t&&t.offsetParent!==null&&t.getBoundingClientRect().top<y)cur=i});if(innerHeight+scrollY>=root.scrollHeight-4)cur=links.length-1;
    links.forEach(function(a,i){i===cur?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});var a=links[cur],m=one('.toc .mk'),tb=toc.querySelector('button');if(a){say2(tb.querySelector('span'),a.textContent);tb.setAttribute('aria-label','Contents, now at '+a.textContent)}if(a&&m){m.style.height=a.offsetHeight-6+'px';m.style.transform='translateY('+(a.offsetTop+3)+'px)';var s=one('.side');if(s.scrollHeight>s.clientHeight&&innerWidth>=1100){var r=a.getBoundingClientRect();if(r.bottom>innerHeight-20)s.scrollTop+=r.bottom-innerHeight+40;else if(cur===0)s.scrollTop=0}}}
  // Changing words fade in where they stand
  function say2(el,t){if(el.textContent===t)return;el.textContent=t;if(!calm&&el.animate)el.animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:180,easing:'cubic-bezier(.23,1,.32,1)'})}
  function wire(){links=$('.toc a');links.forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var t=document.getElementById(a.hash.slice(1));if(!t)return;menu(false);scrollTo({top:t.getBoundingClientRect().top+scrollY-(innerWidth<1100?20:32),behavior:calm||!e.detail?'instant':'smooth'})})});mark()}
  function show(m,jump){var was=mode;mode=m;root.classList.toggle('full',m==='full');sw.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.mode===m)});one('.toc ol').innerHTML=navs[m];say2(read,time[m]);place();wire();media();once();if(was!==m&&!calm)$('.main>*').forEach(function(x){if(x.offsetParent!==null&&x.animate)x.animate([{opacity:.25},{opacity:1}],{duration:260,easing:'ease-out'})});if(jump){var t=document.getElementById('problem');scrollTo({top:m==='full'&&t?t.getBoundingClientRect().top+scrollY-32:0,behavior:'instant'})}try{history.replaceState(null,'',m==='full'?'#full':location.pathname)}catch(e){}mark()}
  if(!dlg){navs.full=document.getElementById('nav-full').innerHTML;time.full=root.dataset.time}
  // The full case is encrypted. The password is the key, so the text can't be read from the source
  var ready=!dlg,b64=function(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})},then=null;
  async function open(raw){var d=await (await fetch(root.dataset.full)).json(),k;
    if(typeof raw==='string'){var pk=await crypto.subtle.importKey('raw',new TextEncoder().encode(raw),'PBKDF2',false,['deriveBits']);k=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:b64(d.salt),iterations:d.n},pk,256))}else k=raw;
    var key=await crypto.subtle.importKey('raw',k,'AES-GCM',false,['decrypt']),out=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(d.iv)},key,b64(d.data))));
    out.parts.forEach(function(p){document.getElementById(p.before).insertAdjacentHTML('beforebegin',p.html)});navs.full=out.nav;time.full=out.time;ready=true;root.classList.add('open');try{sessionStorage.setItem('case:'+root.dataset.case,btoa(String.fromCharCode.apply(null,k)))}catch(e){}}
  var say,peep,pw;
  function want(m,jump){if(m!=='full'||ready)return show(m,jump);then=jump;pw.value='';say('');peep(false);dlg.classList.remove('ok');dlg.showModal();pw.focus()}
  $('[data-mode]').forEach(function(b){b.addEventListener('click',function(){want(b.dataset.mode,!b.closest('.sw'))})});
  if(dlg){pw=dlg.querySelector('input');var go=dlg.querySelector('.k'),er=one('.er'),eye=one('.eye');
  say=function(t){er.textContent=t;dlg.classList.remove('bad');if(t){void dlg.offsetWidth;dlg.classList.add('bad')}pw.setAttribute('aria-invalid',!!t)};
  peep=function(on){pw.type=on?'text':'password';eye.setAttribute('aria-pressed',on);eye.setAttribute('aria-label',on?'Hide password':'Show password')};
  eye.addEventListener('click',function(){peep(pw.type==='password');pw.focus()});pw.addEventListener('input',function(){if(er.textContent)say('')});
  dlg.querySelector('form').addEventListener('submit',async function(e){e.preventDefault();if(go.disabled)return;if(!pw.value){say('Type the password first.');pw.focus();return}go.disabled=true;go.textContent='Checking';
    try{await open(pw.value);dlg.classList.add('ok');go.textContent='Unlocked';setTimeout(function(){dlg.close();show('full',then);go.disabled=false;go.textContent='Unlock'},calm?0:620)}catch(x){say(x&&x.name==='OperationError'?'That password didn’t work. Check it and try again.':'The full case didn’t load. Check your connection and try again.');pw.select();go.disabled=false;go.textContent='Unlock'}});
  one('dialog .x').addEventListener('click',function(){dlg.close()});dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});}
  function menu(o){toc.classList.toggle('o',o);toc.querySelector('button').setAttribute('aria-expanded',o);if(o){var l=toc.querySelector('ol'),c=l.querySelector('[aria-current]');if(c)l.scrollTop=c.offsetTop-l.clientHeight/2}}
  toc.querySelector('button').addEventListener('click',function(){menu(!toc.classList.contains('o'))});
  document.addEventListener('click',function(e){if(toc.classList.contains('o')&&(e.target===toc||!toc.contains(e.target)))menu(false)});addEventListener('keydown',function(e){if(e.key==='Escape'&&toc.classList.contains('o')){menu(false);toc.querySelector('button').focus()}});
  // Videos play while they are on screen
  var see=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;v._in=e.isIntersecting;if(v._in){if(!v.src)v.src=v.dataset.src;var p=v.play();if(p)p.catch(function(){})}else v.pause()})},{threshold:.15,rootMargin:'120px'});
  function media(){$('.vid video').forEach(function(v){if(v._w)return;v._w=1;if(calm){v.autoplay=false;v.src=v.dataset.src;v.controls=true}else see.observe(v)})}
  if(!calm)addEventListener('touchend',function(){$('.vid video').forEach(function(v){if(v._in&&v.paused)v.play().catch(function(){})})},{passive:true});
  $('.snd').forEach(function(b){b.addEventListener('click',function(){var v=b.parentNode.querySelector('video'),on=v.muted;v.muted=!on;b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Turn sound off':'Turn sound on')})});
  addEventListener('scroll',mark,{passive:true});addEventListener('resize',function(){place();mark()});if(document.fonts)document.fonts.ready.then(function(){place();mark()});
  // The receipt prints when it comes into view
  // Charts grow and markers land the first time they are seen. Pointing at a caption picks out its marker
  var land=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var t=e.target;t.classList.add('land');t.classList.remove('wait');land.unobserve(t);setTimeout(function(){t.classList.remove('land')},700)}})},{threshold:.5});
  function once(){$('.brs,.ann').forEach(function(x){if(x._o)return;x._o=1;if(!calm){x.classList.add('wait');land.observe(x)}});
    $('.leg').forEach(function(l){if(l._o)return;l._o=1;var a=l.previousElementSibling;a=a&&(a.matches('.ann')?a:a.querySelector('.ann'));if(!a)return;var bs=$('.ann>b',a.parentNode);$('li',l).forEach(function(li,i){li.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'&&bs[i]){a.classList.add('pick');bs[i].classList.add('hit')}});li.addEventListener('pointerleave',function(){a.classList.remove('pick');if(bs[i])bs[i].classList.remove('hit')})})})}
  media();wire();place();once();
  var saved;if(!dlg){if(location.hash==='#full')show('full');return}try{saved=sessionStorage.getItem('case:'+root.dataset.case)}catch(e){}
  if(saved)open(b64(saved)).then(function(){if(location.hash==='#full')show('full')}).catch(function(){});else if(location.hash==='#full')want('full')
})();
