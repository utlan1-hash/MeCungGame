
// Danh sach game tu quet games/; hien ngay ban biet truoc + cache, quet xong cap nhat
(function(){
 const box=document.getElementById('gameCards');
 const sel=document.getElementById('roomGame');
 if(!box&&!sel)return;
 const KNOWN={'me-cung-sieu-to':['🏰','Mê Cung Siêu To Khổng Lồ'],
  'PhieuLuuRungXanh':['🌲','Phiêu Lưu Rừng Xanh'],
  'game-mau':['🎲','Game Mẫu (ngăn game mới)']};
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const pretty=n=>n.replace(/[-_]/g,' ').replace(/([a-zà-ỹ0-9])([A-ZÀ-Ỹ])/g,'$1 $2');
 let dirs=new Set(Object.keys(KNOWN));
 try{(JSON.parse(localStorage.getItem('gameDirs')||'[]')).forEach(x=>dirs.add(x))}catch(e){}
 const info={}; Object.keys(KNOWN).forEach(k=>info[k]={icon:KNOWN[k][0],title:KNOWN[k][1]});
 function render(){
  const list=[...dirs].sort((a,b)=>a.localeCompare(b));
  if(box){
   let html='<a href="#" id="cardMeCung" style="display:block;text-decoration:none;color:#fff;background:rgba(255,255,255,.14);border:1.5px solid rgba(255,255,255,.5);border-radius:16px;padding:14px;margin:8px 0"><b style="font-size:20px">⭐ Mê Cung Sao Vàng</b><br>Nhập mã phòng ở khung trên để vào chơi</a>';
   list.forEach(name=>{const i=info[name]||{icon:'🎲',title:pretty(name)};
    html+='<a href="games/'+encodeURIComponent(name)+'/index.html" style="display:block;text-decoration:none;color:#fff;background:rgba(255,255,255,.14);border:1.5px solid rgba(255,255,255,.5);border-radius:16px;padding:14px;margin:8px 0"><b style="font-size:20px">'+esc(i.icon)+' '+esc(i.title)+'</b><br>Bấm để mở game, hoặc nhập mã phòng giáo viên gửi ở khung trên</a>'});
   box.innerHTML=html;
   const c=document.getElementById('cardMeCung');
   if(c)c.onclick=e=>{e.preventDefault();const r=document.getElementById('roomCodeIn');
    if(r)r.focus();const j=document.getElementById('join');if(j)j.scrollIntoView({behavior:'smooth'})};
  }
  if(sel){
   const cur=sel.value||'me-cung';
   let html='<option value="me-cung">⭐ Mê Cung Sao Vàng</option>';
   list.forEach(name=>{const i=info[name]||{icon:'🎲',title:pretty(name)};
    html+='<option value="'+esc(name)+'">'+esc(i.icon)+' '+esc(i.title)+'</option>'});
   sel.innerHTML=html;
   sel.value=[...sel.options].some(o=>o.value===cur)?cur:'me-cung';
  }
 }
 render(); // hien ngay, khong cho mang
 function fetchT(url,ms){const ctl=new AbortController();
  const t=setTimeout(()=>ctl.abort(),ms);
  return fetch(url,{cache:'no-store',signal:ctl.signal}).finally(()=>clearTimeout(t))}
 async function scan(){
  const found=new Set();
  const jobs=[
   fetchT('https://api.github.com/repos/utlan1-hash/MeCungGame/contents/games?ref=main',6000)
    .then(r=>r.ok?r.json():[]).then(a=>{if(Array.isArray(a))a.filter(x=>x.type==='dir').forEach(x=>found.add(x.name))}).catch(()=>{}),
   fetchT('https://data.jsdelivr.com/v1/packages/gh/utlan1-hash/MeCungGame@main?structure=flat',6000)
    .then(r=>r.ok?r.json():{}).then(d=>{(d.files||[]).forEach(f=>{
      const m=f.name.match(/^\/games\/([^/]+)\/index\.html$/i);if(m)found.add(m[1])})}).catch(()=>{})
  ];
  await Promise.all(jobs);
  if(found.size){dirs=new Set([...Object.keys(KNOWN),...found]);
   try{localStorage.setItem('gameDirs',JSON.stringify([...found]))}catch(e){}}
  // name.txt song song, moi file toi da 2 giay
  await Promise.all([...dirs].map(async name=>{
   try{const r=await fetchT('games/'+encodeURIComponent(name)+'/name.txt',2000);
    if(r.ok){const L=(await r.text()).trim().split(/\r?\n/);
     if(L[0])info[name]={title:L[0].trim(),icon:(L[1]||'🎲').trim()}}}catch(e){}
  }));
  render();
 }
 scan();
})();
