
function renderRoomOptions(){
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
function createRoomLink(){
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
 const link=location.origin+location.pathname.replace('teacher.html','index.html')+'?'+params.toString();
 $('roomLink').value=link;$('roomLink').select();document.execCommand('copy');
 alert('Đã sao chép link phòng ('+(allSets?'tất cả':setIdx.length)+' bộ câu hỏi, '+
  (classNames.length?classNames.length+' lớp':'')+(free?(classNames.length?' + chơi tự do':'chơi tự do'):'')+').');
}
