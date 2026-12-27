
function renderRoomOptions(){loadRoomHistory();
 $('roomSets').innerHTML=T.sets.map((x,i)=>
  '<label style="display:block;padding:8px;border:1.5px solid #fecaca;border-radius:10px;margin:6px 0;background:#fff7ed">'+
  '<input type="checkbox" class="roomSetCheck" value="'+i+'" style="width:auto"> <b>'+esc(x.name)+'</b> · '+(x.questions||[]).length+' câu</label>').join('')
  ||'<p>Chưa có bộ câu hỏi nào.</p>';
 $('roomClasses').innerHTML=T.classes.map(c=>
  '<label style="display:block;padding:8px;border:1.5px solid #bfdbfe;border-radius:10px;margin:6px 0;background:#eff6ff">'+
  '<input type="checkbox" class="roomClassCheck" value="'+esc(c.name)+'" style="width:auto"> <b>'+esc(c.name)+'</b> · '+c.students.length+' học sinh</label>').join('')
  ||'<p>Chưa có lớp nào, có thể chọn Chơi tự do.</p>';
}
function checkAllRoomSets(v){document.querySelectorAll('.roomSetCheck').forEach(x=>x.checked=v)}
function checkAllRoomClasses(v){document.querySelectorAll('.roomClassCheck').forEach(x=>x.checked=v)}
async function createRoomLink(){
 if(!T.user)return alert('Đăng nhập lại nhé.');
 const setIdx=[...document.querySelectorAll('.roomSetCheck:checked')].map(x=>Number(x.value));
 if(!setIdx.length)return alert('Chọn ít nhất một bộ câu hỏi, hoặc bấm Chọn tất cả.');
 const classNames=[...document.querySelectorAll('.roomClassCheck:checked')].map(x=>x.value);
 const free=$('roomFree').checked;
 if(!classNames.length&&!free)return alert('Chọn ít nhất một lớp, hoặc tick Chơi tự do.');
 const allSets=setIdx.length===T.sets.length;
 const params=new URLSearchParams();
 params.set('gvuid',T.user.uid);
 params.set('sets',allSets?'all':setIdx.join(','));
 if(classNames.length)params.set('classes',classNames.join(','));
 if(free)params.set('free','1');
 let code='';try{
  for(let i=0;i<10;i++){code=String(Math.floor(100000+Math.random()*900000));
   const ex=await db.collection('mazeRoomCodes').doc(code).get();if(!ex.exists)break}
  const gameSel=($('roomGame')||{}).value||'me-cung';
  await db.collection('mazeRoomCodes').doc(code).set({gvuid:T.user.uid,game:gameSel,
   sets:allSets?'all':setIdx,setNames:setIdx.map(i=>T.sets[i].name),classes:classNames,free:free,createdAt:Date.now()});
 }catch(e){return alert('Chưa lưu được mã phòng. Kiểm tra Firestore Rules có mazeRoomCodes chưa nhé.')}
 const gameSel2=($('roomGame')||{}).value||'me-cung';
 const link=gameSel2==='me-cung'
  ?location.origin+location.pathname.replace('teacher.html','index.html')+'?roomcode='+code
  :location.origin+location.pathname.replace('teacher.html','games/'+gameSel2+'/')+'?roomcode='+code;
 const rc=$('roomCodeOut');if(rc)rc.value=code;
 $('roomLink').value=link;$('roomLink').select();document.execCommand('copy');
 loadRoomHistory();
 alert('Mã phòng: '+code+'\nĐã sao chép link phòng ('+(allSets?'tất cả':setIdx.length)+' bộ câu hỏi, '+
  (classNames.length?classNames.length+' lớp':'')+(free?(classNames.length?' + chơi tự do':'chơi tự do'):'')+').\nHọc sinh chỉ cần nhập mã '+code+' ở trang chủ.');
}

async function loadRoomHistory(){
 const box=$('roomHistory'); if(!box||!T.user)return;
 try{
  const q=await db.collection('mazeRoomCodes').where('gvuid','==',T.user.uid).get();
  const rows=q.docs.map(d=>({code:d.id,...d.data()}))
   .sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
  if(!rows.length){box.innerHTML='<p>Chưa có phòng nào. Tạo phòng đầu tiên ở trên nhé.</p>';return}
  box.innerHTML=rows.map(r=>{
   const when=r.createdAt?new Date(r.createdAt).toLocaleString('vi-VN'):'';
   const sets=(r.setNames&&r.setNames.length)?r.setNames.join(' + ')
     :(r.sets==='all'?'Tất cả bộ câu hỏi':(r.sets||[]).map(i=>(T.sets[i]||{}).name||('Bộ '+(i+1))).join(' + '));
   const cls=[...(r.classes||[]),...(r.free?['Chơi tự do']:[])].join(', ');
   return '<div style="border:1.5px solid #fecaca;border-radius:12px;padding:10px;margin:8px 0;background:#fff7ed">'+
     '<b style="font-size:24px;letter-spacing:4px">'+r.code+'</b> <span>'+when+'</span> 🎮 '+(r.game||'me-cung')+'<br>'+
    '📚 '+esc(sets)+'<br>🏫 '+esc(cls||'Chơi tự do')+'<br>'+
    '<button class="small blue" onclick="copyRoomCode(\''+r.code+'\')">📋 Sao chép mã</button> '+
    '<button class="small green" onclick="copyRoomLink(\''+r.code+'\',\''+(r.game||'me-cung')+'\')">🔗 Sao chép link</button> '+
    '<button class="small gray" onclick="deleteRoomCode(\''+r.code+'\')">🗑 Xoá mã này</button></div>';
  }).join('');
 }catch(e){box.innerHTML='<p>Chưa tải được lịch sử ('+esc(e.code||e.message)+'). Kiểm tra Firestore Rules nhé.</p>'}
}
function copyText(t){const i=document.createElement('input');i.value=t;document.body.appendChild(i);
 i.select();document.execCommand('copy');i.remove()}
function copyRoomCode(code){copyText(code);const o=$('roomCodeOut');if(o)o.value=code;alert('Đã sao chép mã phòng '+code)}
async function copyRoomLink(code,game){
 if(!game){try{const d=await db.collection('mazeRoomCodes').doc(code).get();
  game=d.exists?(d.data().game||'me-cung'):'me-cung'}catch(e){game='me-cung'}}
 const link=game==='me-cung'
  ?location.origin+location.pathname.replace('teacher.html','index.html')+'?roomcode='+code
  :location.origin+location.pathname.replace('teacher.html','games/'+game+'/')+'?roomcode='+code;
 copyText(link);const o=$('roomLink');if(o)o.value=link;
 const c=$('roomCodeOut');if(c)c.value=code;alert('Đã sao chép link phòng '+code+' của game '+game)}
async function deleteRoomCode(code){
 if(!confirm('Xoá mã phòng '+code+'? Học sinh sẽ không vào bằng mã này nữa.'))return;
 await db.collection('mazeRoomCodes').doc(code).delete();loadRoomHistory();
}
