
let user=null,sets=[],classes=[];const $=id=>document.getElementById(id);
async function loginGoogle(){try{await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider())}
 catch(e){alert('Không đăng nhập được: '+e.message)}}
auth.onAuthStateChanged(async u=>{user=u;
 $('loginBox').classList.toggle('hidden',!!u);$('panel').classList.toggle('hidden',!u);
 if(!u)return;$('who').textContent=u.displayName+' · '+u.email;
 const d=await db.collection('mazeTeachers').doc(u.uid).get();
 sets=d.exists?(d.data().sets||[]):[];classes=d.exists?(d.data().classes||[]):[];
 renderAll();const h=location.hash.slice(1);if(h)showTab(h)});
function showTab(id){['classes','bank','room'].forEach(x=>$(x).classList.toggle('hidden',x!==id))}
async function save(){await db.collection('mazeTeachers').doc(user.uid).set(
 {email:user.email.toLowerCase(),name:user.displayName,sets,classes,updatedAt:Date.now()})}
function renderAll(){
 $('classList').innerHTML=classes.map((c,i)=>'<div class="player"><b>'+c.name+'</b> · '+c.students.length+' học sinh <button onclick="delClass('+i+')" style="float:right;padding:5px 12px;background:#dc2626">Xóa</button></div>').join('')||'<p>Chưa có lớp nào.</p>';
 $('sets').innerHTML=sets.map((x,i)=>{const t={single:0,multiple:0,fill:0};(x.questions||[]).forEach(q=>t[q.type||'single']++);
  return '<div class="player"><b>'+x.name+'</b> · '+(x.questions||[]).length+' câu (1 đáp án: '+t.single+', nhiều đáp án: '+t.multiple+', điền số: '+t.fill+') <button onclick="delSet('+i+')" style="float:right;padding:5px 12px;background:#dc2626">Xóa</button></div>'}).join('')||'<p>Chưa có bộ nào.</p>';
 $('roomSet').innerHTML=sets.map((x,i)=>'<option value="'+i+'">'+x.name+'</option>').join('');
 $('roomClass').innerHTML='<option value="">Chơi tự do</option>'+classes.map(c=>'<option>'+c.name+'</option>').join('')}
async function createClass(){const name=$('className').value.trim();if(!name)return alert('Nhập tên lớp');
 const students=$('students').value.split(/\n/).map(x=>x.trim()).filter(Boolean);
 classes.push({name,students});await save();renderAll();alert('Đã tạo lớp '+name+' với '+students.length+' học sinh.')}
async function delClass(i){if(confirm('Xóa lớp này?')){classes.splice(i,1);await save();renderAll()}}
function parseBulk(t){const out=[];const blocks=t.split(/\n(?=Câu\s*\d+\s*[:.])/i);
 for(const b of blocks){
  let m=b.match(/Câu\s*\d+\s*[:.]\s*([\s\S]*?)\nA\.\s*([\s\S]*?)\nB\.\s*([\s\S]*?)\nC\.\s*([\s\S]*?)\nD\.\s*([\s\S]*?)\nĐáp án\s*:\s*([A-D](?:\s*,\s*[A-D])*)/i);
  if(m){const idx=m[6].toUpperCase().split(',').map(x=>'ABCD'.indexOf(x.trim()));
   out.push(idx.length>1?{type:'multiple',question:m[1].trim(),options:[m[2],m[3],m[4],m[5]].map(x=>x.trim()),correctIndexes:idx}
    :{type:'single',question:m[1].trim(),options:[m[2],m[3],m[4],m[5]].map(x=>x.trim()),correctIndex:idx[0]});continue}
  m=b.match(/Câu\s*\d+\s*[:.]\s*([\s\S]*?)\nĐáp án\s*:\s*(-?[\d.,]+)/i);
  if(m)out.push({type:'fill',question:m[1].trim(),answer:m[2].replace(',','.')})}
 return out}
async function createSet(){const name=$('setName').value.trim();if(!name)return alert('Nhập tên bộ');
 const qs=parseBulk($('bulk').value);if(!qs.length)return alert('Chưa đọc được câu nào, kiểm tra mẫu dán.');
 sets.push({id:Date.now(),name,questions:qs});await save();renderAll();
 alert('Đã lưu bộ '+name+' với '+qs.length+' câu.')}
async function delSet(i){if(confirm('Xóa bộ này?')){sets.splice(i,1);await save();renderAll()}}
function createRoomLink(){if(!sets.length)return alert('Hãy tạo bộ câu hỏi trước.');
 const link=location.origin+location.pathname.replace('teacher.html','index.html')
  +'?gv='+encodeURIComponent(user.email)+'&set='+$('roomSet').value
  +($('roomClass').value?'&class='+encodeURIComponent($('roomClass').value):'');
 $('roomLink').value=link;$('roomLink').select();document.execCommand('copy');
 alert('Đã sao chép link phòng. Gửi link này cho học sinh, các em vào là chọn tên, tạo phòng rủ bạn thi.')}
