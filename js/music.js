
// ===== NHAC NEN TU TAI LEN: quet thu muc nhac/ tren GitHub =====
(function(){if(window.__musicBox)return;window.__musicBox=true;
 const base=location.pathname.includes('/games/')?'../../':'';
 const box=document.createElement('div');
 box.style.cssText='position:fixed;left:10px;bottom:10px;z-index:9999;'+
  'background:rgba(15,10,40,.78);color:#fff;border:1.5px solid rgba(255,255,255,.55);'+
  'border-radius:16px;padding:10px;font-family:"Segoe UI",sans-serif;max-width:270px;'+
  'backdrop-filter:blur(6px);box-shadow:0 6px 20px #0008';
 box.innerHTML='<b>🎵 Nhạc nền game</b><br>'+
  '<select id="bgMusicSel" style="width:100%;padding:8px;border-radius:10px;margin:6px 0">'+
  '<option value="">🔇 Tắt nhạc nền</option></select>'+
  '<button id="bgMusicBtn" style="padding:7px 14px;border:0;border-radius:10px;'+
  'background:#f59e0b;color:#fff;font-weight:800;cursor:pointer">▶ Phát</button> '+
  '<input id="bgMusicVol" type="range" min="0" max="100" value="55" style="width:105px;vertical-align:middle">';
 document.body.appendChild(box);
 const audio=new Audio();audio.loop=true;audio.volume=.55;
 const sel=box.querySelector('#bgMusicSel'),btn=box.querySelector('#bgMusicBtn'),
       vol=box.querySelector('#bgMusicVol');
 const saved=localStorage.getItem('bgMusic')||'';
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
 function setTrack(play){if(!sel.value){audio.pause();btn.textContent='▶ Phát';
   localStorage.setItem('bgMusic','');return}
  if(audio.dataset.src!==sel.value){audio.src=sel.value;audio.dataset.src=sel.value}
  localStorage.setItem('bgMusic',sel.value);
  if(play)audio.play().then(()=>btn.textContent='⏸ Tạm dừng').catch(()=>{})}
 sel.onchange=()=>setTrack(true);
 btn.onclick=()=>{if(!sel.value){alert('Chọn một bài nhạc trước nhé.');return}
  if(audio.paused){setTrack(true)}else{audio.pause();btn.textContent='▶ Phát'}};
 vol.oninput=()=>audio.volume=vol.value/100;
 document.addEventListener('click',function once(){
  if(sel.value&&audio.paused)setTrack(true);
  document.removeEventListener('click',once)});
})();
