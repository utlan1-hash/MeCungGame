
// Danh sach game: tu quet thu muc games/ tren GitHub, tai game nao len la hien game do
(async function(){const box=document.getElementById('gameCards');if(!box)return;
 const card=(href,icon,name,desc)=>'<a href="'+href+'" style="display:block;text-decoration:none;color:#fff;'+
  'background:rgba(255,255,255,.14);border:1.5px solid rgba(255,255,255,.5);border-radius:16px;'+
  'padding:14px;margin:8px 0"><b style="font-size:20px">'+icon+' '+name+'</b><br>'+desc+'</a>';
 let html=card('#','⭐','Mê Cung Sao Vàng','Nhập mã phòng ở khung trên để vào chơi');
 try{const r=await fetch('https://api.github.com/repos/utlan1-hash/MeCungGame/contents/games');
  if(r.ok){const items=await r.json();
   items.filter(x=>x.type==='dir').forEach(x=>{
    html+=card('games/'+x.name+'/','🎲',x.name.replace(/-/g,' '),
     'Bấm để mở game, hoặc nhập mã phòng giáo viên gửi ở khung trên')})}
 }catch(e){}
 box.innerHTML=html;
 box.querySelector('a').onclick=e=>{e.preventDefault();
  document.getElementById('roomCodeIn').focus();
  document.getElementById('join').scrollIntoView({behavior:'smooth'})};
})();
