// Danh sach game: tu quet thu muc games/, tai game nao len la hien game do
(async function(){const box=document.getElementById('gameCards');if(!box)return;
 const card=(href,icon,name,desc)=>'<a href="'+href+'" style="display:block;text-decoration:none;color:#fff;'+
  'background:rgba(255,255,255,.14);border:1.5px solid rgba(255,255,255,.5);border-radius:16px;'+
  'padding:14px;margin:8px 0"><b style="font-size:20px">'+icon+' '+name+'</b><br>'+desc+'</a>';
 const pretty=n=>n.replace(/[-_]/g,' ').replace(/([a-zà-ỹ])([A-ZÀ-Ỹ])/g,'$1 $2');
 const dirs=new Set();
 // Nguon 1: GitHub API (moi nhat)
 try{const r=await fetch('https://api.github.com/repos/utlan1-hash/MeCungGame/contents/games?ref=main',
   {cache:'no-store',headers:{Accept:'application/vnd.github+json'}});
  if(r.ok)(await r.json()).filter(x=>x.type==='dir').forEach(x=>dirs.add(x.name));
 }catch(e){}
 // Nguon 2: jsDelivr (khi GitHub API bi gioi han luot goi o truong/mang chung)
 try{const r=await fetch('https://data.jsdelivr.com/v1/packages/gh/utlan1-hash/MeCungGame@main?structure=flat',
   {cache:'no-store'});
  if(r.ok){const d=await r.json();
   (d.files||[]).forEach(f=>{const m=f.name.match(/^\/games\/([^/]+)\/index\.html$/i);
    if(m)dirs.add(m[1])})}
 }catch(e){}
 let html=card('#','⭐','Mê Cung Sao Vàng','Nhập mã phòng ở khung trên để vào chơi');
 for(const name of [...dirs].sort()){
  let title=pretty(name),icon='🎲';
  try{const r=await fetch('games/'+encodeURIComponent(name)+'/name.txt',{cache:'no-store'});
   if(r.ok){const lines=(await r.text()).trim().split(/\r?\n/);
    if(lines[0])title=lines[0].trim();if(lines[1])icon=lines[1].trim()}}catch(e){}
  html+=card('games/'+encodeURIComponent(name)+'/index.html',icon,title,
   'Bấm để mở game, hoặc nhập mã phòng giáo viên gửi ở khung trên')}
 if(!dirs.size)html+='<p>Chưa quét được thư mục games (mạng đang chặn), '+
  'bấm tải lại trang sau ít phút nhé.</p>';
 box.innerHTML=html;
 box.querySelector('a').onclick=e=>{e.preventDefault();
  document.getElementById('roomCodeIn').focus();
  document.getElementById('join').scrollIntoView({behavior:'smooth'})};
})();
