/* 페이지 간·페이지 안 이동 모션 (공통)
   1) 주소에 ?from=출발지 가 있으면: 출발 위치에서 열린 뒤 도착지까지 쭉 이동
      from: part1 / part2 (planning), bottom (production, inhouse), store-end (inhouse)
      도착지: 주소의 #해시, 없으면 맨 위
   2) data-glide 가 붙은 같은 페이지 링크(#id)를 누르면 같은 모션으로 이동
   ?from= 도 data-glide 도 없으면 아무 일도 하지 않습니다. */
(function(){
  var de=document.documentElement, NAV=66, GAP=24, raf=0, running=false;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  function maxY(){return Math.max(0,Math.max(document.body.scrollHeight,de.scrollHeight)-window.innerHeight);}
  /* 위치 계산: 구분 띠(PART n)가 있으면 띠가 메뉴 바로 아래에 오도록 */
  function pos(id){
    if(id==='bottom') return maxY();
    if(id==='store-end'){ /* inhouse: 매장 브랜딩 완성본 영상 카드가 화면 맨 아래에 깔리는 위치 */
      var c=document.querySelector('#store-promo .mv-tab'); if(!c) return 0;
      var by=c.getBoundingClientRect().bottom+window.pageYOffset;
      return Math.max(0,Math.min(maxY(),by-window.innerHeight+40));
    }
    if(!id||id==='top') return 0;
    var el=document.getElementById(id); if(!el) return 0;
    if(id==='chan-intro'||id==='company-channel'){ /* 채널 배경·채널 전체 설계(같은 연출): 위의 '잠깐, 여기는 꼭 읽어 주세요' 띠는 지나치고, '채널 배경' 태그가 메뉴 바로 아래에 오게 도착 */
      var tg=el.querySelector('.chan-tag');
      if(tg) return Math.max(0,Math.min(maxY(),tg.getBoundingClientRect().top+window.pageYOffset-100));
    }
    var prev=el.previousElementSibling;
    var ref=(prev&&prev.classList.contains('p2-sep'))?prev:el;
    var y=ref.getBoundingClientRect().top+window.pageYOffset;
    return Math.max(0,Math.min(maxY(),y+((ref===el)?-80:-GAP)));
  }
  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}
  function stop(){if(!running)return;running=false;cancelAnimationFrame(raf);de.style.scrollBehavior='';}
  ['wheel','touchstart','mousedown','keydown'].forEach(function(n){
    window.addEventListener(n,function(){stop();},{passive:true});
  });
  /* 도착한 곳에 Q&A 블록이 있으면 "여기부터 읽으세요"라는 뜻으로 빛이 2번 터지듯 번쩍입니다.
     구성: ① 박스 전체에 번지는 노란 빛(블룸) ② 위·아래 경계선의 안쪽 광채 ③ Q·A 글자의 은은한 글로우 */
  function pulse(id){
    var el=(id&&id!=='top')?document.getElementById(id):document.querySelector('.hook'); /* 맨 위 도착(프로덕션)은 첫 Q&A 박스 */
    /* 인하우스 채널 배경(#chan-intro)은 흰 바탕 구간: 구간 안의 Q&A 띠가 파란 빛으로 번쩍이고, 끝나면 '채널 배경' 태그 테두리에 선이 한 바퀴 */
    var sec=null, light=false;
    if((id==='chan-intro'||id==='company-channel')&&el&&el.querySelector&&el.querySelector('.hook')){sec=el; el=el.querySelector('.hook'); light=true;}
    var qa=el&&el.querySelector&&el.querySelector('.qa');
    if(!qa||!qa.animate){ if(sec) traceTag(sec); return; }
    var c=light?'63,115,232':'255,255,255', dur=2000, ease='cubic-bezier(.2,.7,.2,1)';
    /* 흰 바탕 Q&A 띠: 상자에 색을 깔지 않고, 이 띠가 원래 가진 위·아래 파란 네온이 두 번 아주 세게 번쩍입니다 (글자 번짐 없음) */
    if(light){
      var nb='0 40px 64px -32px rgba(63,115,232,.7),0 -40px 64px -32px rgba(63,115,232,.7)';
      var ns2='0 70px 110px -20px rgba(63,115,232,1),0 -70px 110px -20px rgba(63,115,232,1),0 34px 40px -22px rgba(63,115,232,1),0 -34px 40px -22px rgba(63,115,232,1)';
      var done=function(){traceTag(sec);};
      try{
        var nz=el.animate([
          {opacity:.4,boxShadow:nb,offset:0},
          {opacity:1,boxShadow:ns2,offset:.14},
          {opacity:.25,boxShadow:nb,offset:.46},
          {opacity:1,boxShadow:ns2,offset:.6},
          {opacity:.4,boxShadow:nb,offset:1}
        ],{duration:dur,easing:ease,pseudoElement:'::before'});
        nz.onfinish=nz.oncancel=done;
      }catch(err){done();}
      return;
    }
    var fx=document.createElement('div'); fx.setAttribute('aria-hidden','true');
    fx.style.cssText=light
      ?'position:absolute;left:0;top:0;right:0;bottom:0;z-index:2;pointer-events:none;opacity:0;'
        +'background:radial-gradient(ellipse 95% 110% at 40% 50%,rgba('+c+',.16),rgba('+c+',.08) 50%,rgba('+c+',.02) 90%);'
        +'box-shadow:inset 0 0 90px 10px rgba('+c+',.22);'
      :'position:absolute;left:0;top:0;right:0;bottom:0;z-index:2;pointer-events:none;opacity:0;mix-blend-mode:screen;'
        +'background:radial-gradient(ellipse 95% 110% at 40% 50%,rgba('+c+',.5),rgba('+c+',.24) 50%,rgba('+c+',.07) 90%);'
        +'box-shadow:inset 0 0 90px 10px rgba('+c+',.55);';
    el.appendChild(fx);
    /* 두 번 터지는 박자: 세게 → 살짝 꺼짐 → 더 세게 → 사라짐 */
    var pop=[{opacity:0,offset:0},{opacity:1,offset:.14},{opacity:.12,offset:.46},{opacity:1,offset:.6},{opacity:0,offset:1}];
    var anim=fx.animate(pop,{duration:dur,easing:ease,fill:'both'});
    var glow=function(a){return '0 0 28px rgba('+c+','+a+'),0 0 8px rgba('+c+','+(a*.8)+')';};
    var tx=[].slice.call(qa.querySelectorAll('.q,.a,.qa-a,p,.q-mk,.a-mk'));
    tx.forEach(function(t){
      t.animate([{textShadow:glow(0),offset:0},{textShadow:glow(.9),offset:.14},{textShadow:glow(.1),offset:.46},{textShadow:glow(.9),offset:.6},{textShadow:glow(0),offset:1}],{duration:dur,easing:ease});
    });
    anim.onfinish=anim.oncancel=function(){if(fx.parentNode)fx.parentNode.removeChild(fx);if(sec)traceTag(sec);};
    /* 박스 빛이 끝나갈 즈음, 바로 아래 안내 문장의 글자가 한 번 번쩍입니다 */
    var nw=el.nextElementSibling, note=nw&&nw.querySelector&&nw.querySelector('.qa-note');
    /* 안내 문장이 없는 곳(인하우스 첫 Q&A)은 바로 아래 '주최 측이 요청한 건 단 한 가지' 띠가 같은 박자로 번쩍입니다.
       이 띠는 연한 초록 바탕이라 글자색을 바꾸지 않고, 띠 둘레에 빛이 번집니다. */
    var rq=!note&&nw&&nw.querySelector&&nw.querySelector('.req-lead');
    if(rq){
      var rg=function(a){return a>0?'0 0 30px 8px rgba('+c+','+(a*.8)+'),0 0 10px 2px rgba('+c+','+a+')':'0 0 0 0 rgba('+c+',0)';};
      rq.animate([[0,0],[.14,1],[.46,.1],[.6,1],[1,0]].map(function(k){
        return {boxShadow:rg(k[1]),filter:'brightness('+(1+k[1]*.12)+')',offset:k[0]};
      }),{duration:dur,delay:dur-200,easing:ease,fill:'backwards'});
    }
    if(note){
      var base=getComputedStyle(note).color;
      var ng=function(a){return glow(a)+(a>.5?',0 0 46px rgba('+c+',.55)':'');};
      var ns=[[0,0,0],[.14,1,1],[.46,.1,0],[.6,1,1],[1,0,0]].map(function(k){
        return {color:k[1]>=.5?'#fff':base,textShadow:ng(k[1]),offset:k[0]};
      });
      note.animate(ns,{duration:dur,delay:dur-200,easing:ease,fill:'backwards'});
    }
  }

  /* 인하우스 채널 배경 도착: "시작은 이랬습니다." 가 렌즈 초점을 당기듯 흐림→또렷해짐 (색 없이 움직임만) */
  function focusPull(id){
    var el=document.getElementById(id), t=el&&el.querySelector&&el.querySelector('.chan-lead');
    if(!t||!t.animate||t.__fp) return false; t.__fp=true;
    var ls=getComputedStyle(t).letterSpacing;
    var fp=t.animate([
      {filter:'blur(16px)',opacity:.15,letterSpacing:'.12em',offset:0},
      {filter:'blur(3px)',opacity:1,letterSpacing:'.03em',offset:.5},
      {filter:'blur(7px)',opacity:.9,letterSpacing:'.05em',offset:.68},   /* 초점이 살짝 흔들렸다가 */
      {filter:'blur(0px)',opacity:1,letterSpacing:ls,offset:1}            /* 딱 맞음 */
    ],{duration:1500,easing:'cubic-bezier(.3,.1,.2,1)',fill:'backwards'});
    fp.onfinish=function(){traceTag(el);}; /* 초점이 맞은 뒤 '채널 배경' 태그 테두리를 따라 선이 한 바퀴 */
    return true;
  }

  /* 태그("채널 배경") 테두리를 따라 선이 한 바퀴 그려지고 사라짐. 태그 위에 겹쳐 그린 SVG, 끝나면 제거 */
  function traceTag(el){
    var tag=el&&el.querySelector&&el.querySelector('.chan-tag'); if(!tag||!window.SVGElement) return;
    var r=tag.getBoundingClientRect(); if(r.width<10) return;
    var gap=5, sw=2, w=r.width+gap*2, h=r.height+gap*2, rad=11;
    var col=getComputedStyle(tag).color;
    var ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg');
    svg.setAttribute('width',w); svg.setAttribute('height',h); svg.setAttribute('aria-hidden','true');
    svg.style.cssText='position:absolute;pointer-events:none;z-index:50;overflow:visible;left:'+(r.left+window.pageXOffset-gap)+'px;top:'+(r.top+window.pageYOffset-gap)+'px';
    var rc=document.createElementNS(ns,'rect');
    rc.setAttribute('x',sw/2); rc.setAttribute('y',sw/2); rc.setAttribute('width',w-sw); rc.setAttribute('height',h-sw);
    rc.setAttribute('rx',rad); rc.setAttribute('fill','none'); rc.setAttribute('stroke',col); rc.setAttribute('stroke-width',sw); rc.setAttribute('stroke-linecap','round');
    svg.appendChild(rc); document.body.appendChild(svg);
    var len=rc.getTotalLength?rc.getTotalLength():2*(w+h);
    rc.style.strokeDasharray=len; rc.style.strokeDashoffset=len;
    var a=rc.animate([
      {strokeDashoffset:len,opacity:1,offset:0},
      {strokeDashoffset:0,opacity:1,offset:.6},     /* 한 바퀴 그려지고 */
      {strokeDashoffset:0,opacity:1,offset:.72},
      {strokeDashoffset:0,opacity:0,offset:1}       /* 사라짐 */
    ],{duration:1800,easing:'cubic-bezier(.45,.05,.25,1)',fill:'both'});
    a.onfinish=a.oncancel=function(){if(svg.parentNode)svg.parentNode.removeChild(svg);};
  }

  /* startY 에서 to 까지 이동. 도착지는 매 프레임 다시 계산(이미지가 늦게 떠도 어긋나지 않게) */
  function glide(startY,to){
    running=true; de.style.scrollBehavior='auto';
    var dur=Math.min(2600,Math.max(1400,700+Math.abs(pos(to)-startY)*0.3)), t0=null, fpd=false;
    (function step(ts){
      if(!running) return;
      if(t0===null) t0=ts;
      var p=Math.min(1,(ts-t0)/dur), target=pos(to);
      if(p>.8&&!fpd){fpd=true;if(to!=='chan-intro'&&to!=='company-channel')focusPull(to);} /* 도착 직전부터 초점 당기기 시작 (채널 배경은 Q&A 빛 → 태그 선 순서로 대체) */
      window.scrollTo(0,startY+(target-startY)*ease(p));
      if(p<1){raf=requestAnimationFrame(step);return;}
      window.scrollTo(0,target); running=false; de.style.scrollBehavior='';
      setTimeout(function(){pulse(to);},250);
      function fix(){var d=pos(to)-window.pageYOffset;if(Math.abs(d)>3&&Math.abs(d)<400)window.scrollTo(0,pos(to));}
      if(document.readyState==='complete') fix();
      else window.addEventListener('load',function(){setTimeout(fix,250);},{once:true});
    })(performance.now());
  }

  /* 2) 같은 페이지 안 링크 */
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[data-glide]');
    if(!a||reduce||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button) return;
    var h=a.getAttribute('href')||''; if(h.charAt(0)!=='#'||!document.getElementById(h.slice(1))) return;
    e.preventDefault(); stop(); glide(window.pageYOffset,h.slice(1));
  });

  /* 1) 다른 페이지에서 들어올 때 */
  var from=new URLSearchParams(location.search).get('from');
  if(!from||reduce) return;
  var to=decodeURIComponent((location.hash||'').slice(1)), started=false;
  var st=document.createElement('style');
  st.textContent='html.enter-pending body{opacity:0}';
  document.head.appendChild(st);
  de.classList.add('enter-pending');
  de.style.scrollBehavior='auto'; /* 브라우저 기본 부드러운 이동이 먼저 끼어들지 않게 */
  try{history.scrollRestoration='manual';}catch(e){}
  var fail=setTimeout(show,4000);
  function show(){de.classList.remove('enter-pending');clearTimeout(fail);}
  function go(){
    if(started) return; started=true;
    var startY=pos(from); window.scrollTo(0,startY); show();
    setTimeout(function(){glide(startY,to);},200);
  }
  /* 브라우저가 로딩 끝에 해시 위치로 이동시키므로, 로딩이 끝난 뒤(최대 2초)에 출발 위치로 보냅니다. */
  if(document.readyState==='complete') setTimeout(go,0);
  else{window.addEventListener('load',function(){setTimeout(go,60);});setTimeout(go,2000);}
})();
