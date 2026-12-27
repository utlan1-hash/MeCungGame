
// ===== NHAC NEN: nut 🎵 nho gon nam chung giao dien chinh =====
(function(){if(window.__musicBox)return;window.__musicBox=true;
 const base=location.pathname.includes('/games/')?'../../':'';
 const wrap=document.createElement('span');
 wrap.style.cssText='position:relative;display:inline-block;vertical-align:middle';
 wrap.innerHTML='<button id="bgMusicToggle" title="Nhạc nền" style="padding:8px 11px;'+
  'font-size:15px;border:0;border-radius:12px;background:rgba(124,58,237,.85);'+
  'color:#fff;font-weight:800;cursor:pointer;margin:5px 2px">🎵</button>'+
  '<span id="bgMusicPanel" style="display:none;position:absolute;right:0;top:112%;z-index:9999;'+
  'width:215px;background:rgba(15,10,40,.55);backdrop-filter:blur(6px);color:#fff;'+
  'border:1.5px solid rgba(255,255,255,.5);border-radius:14px;padding:9px;'+
  'font-family:\'Segoe UI\',sans-serif;text-align:left;box-shadow:0 6px 20px #0008">'+
  '<b style="font-size:13px">🎵 Nhạc nền</b>'+
  '<select id="bgMusicSel" style="width:100%;padding:6px;border-radius:9px;margin:6px 0;font-size:13px">'+
  '<option value="">🔇 Tắt nhạc nền</option></select>'+
  '<button id="bgMusicBtn" style="padding:5px 11px;border:0;border-radius:9px;font-size:13px;'+
  'background:#f59e0b;color:#fff;font-weight:800;cursor:pointer">▶ Phát</button> '+
  '<input id="bgMusicVol" type="range" min="0" max="100" value="55" style="width:82px;vertical-align:middle">'+
  '</span>';
 // Gan vao giao dien chinh: khung HUD neu co, khong thi goc phai tren nho gon
 const hud=document.getElementById('hud');
 if(hud)hud.appendChild(wrap);
 else{wrap.style.cssText+=';position:fixed;right:10px;top:10px;z-index:9999';
  document.body.appendChild(wrap)}
 const panel=wrap.querySelector('#bgMusicPanel'),
  toggle=wrap.querySelector('#bgMusicToggle');
 toggle.onclick=e=>{e.stopPropagation();
  panel.style.display=panel.style.display==='none'?'block':'none'};
 document.addEventListener('click',e=>{
  if(!wrap.contains(e.target))panel.style.display='none'});
 const audio=new Audio();audio.loop=true;audio.volume=.55;audio.preload='none';audio.pause();
 const sel=wrap.querySelector('#bgMusicSel'),btn=wrap.querySelector('#bgMusicBtn'),
       vol=wrap.querySelector('#bgMusicVol');
 localStorage.removeItem('bgMusic');const saved='';
 fetch('https://api.github.com/repos/utlan1-hash/MeCungGame/contents/nhac')
  .then(r=>r.ok?r.json():[]).then(items=>{
   (items||[]).filter(x=>x.type==='file'&&/\.(mp3|ogg|wav|m4a)$/i.test(x.name))
   .forEach(x=>{const o=document.createElement('option');
    o.value=base+'nhac/'+encodeURIComponent(x.name);
    o.textContent='🎶 '+x.name.replace(/\.[^.]+$/,'').replace(/[-_]/g,' ');
    sel.appendChild(o)});
   if(saved&&[...sel.options].some(o=>o.value===saved)){sel.value=saved;setTrack(false)}
   if(sel.options.length===1){const o=document.createElement('option');
    o.textContent='(chưa có nhạc, tải mp3 vào thư mục nhac)';o.disabled=true;
    sel.appendChild(o)}
  }).catch(()=>{});
 function stopOld(){audio.pause();
  try{audio.currentTime=0}catch(e){}
  audio.removeAttribute('src');audio.load();delete audio.dataset.src;
  document.querySelectorAll('audio').forEach(a=>{if(a!==audio)a.pause()})}
 function setTrack(play){if(!sel.value){stopOld();btn.textContent='▶ Phát';
   toggle.textContent='🎵';localStorage.setItem('bgMusic','');return}
  if(audio.dataset.src!==sel.value){stopOld();
   audio.src=sel.value;audio.dataset.src=sel.value;audio.load()}
  localStorage.setItem('bgMusic',sel.value);
  if(play)audio.play().then(()=>{btn.textContent='⏸ Dừng';toggle.textContent='🎶'}).catch(()=>{})}
 sel.onchange=()=>setTrack(true);
 btn.onclick=()=>{if(!sel.value){alert('Chọn một bài nhạc trước nhé.');return}
  if(audio.paused)setTrack(true);
  else{audio.pause();btn.textContent='▶ Phát';toggle.textContent='🎵'}};
 vol.oninput=()=>audio.volume=vol.value/100;
 // Khong tu phat: chi phat khi nguoi dung chon bai hoac bam nut Phat
})();
