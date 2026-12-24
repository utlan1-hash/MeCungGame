
function renderRoomOptions(){
 $('roomSet').innerHTML=T.sets.map((x,i)=>'<option value="'+i+'">'+esc(x.name)+'</option>').join('');
 $('roomClass').innerHTML='<option value="">Chơi tự do</option>'+T.classes.map(c=>'<option>'+esc(c.name)+'</option>').join('')}
function createRoomLink(){if(!T.sets.length)return alert('Tạo bộ câu hỏi trước.');
 const email=teacherEmail();
 if(!email)return alert('Tài khoản này chưa có Gmail trong hồ sơ nên chưa tạo link phòng được.');
 const link=location.origin+location.pathname.replace('teacher.html','index.html')+'?gv='+encodeURIComponent(email)+'&set='+$('roomSet').value+($('roomClass').value?'&class='+encodeURIComponent($('roomClass').value):'');
 $('roomLink').value=link;$('roomLink').select();document.execCommand('copy');alert('Đã sao chép link phòng.')}
