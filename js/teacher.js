
function msg(t){document.getElementById('authMsg').innerHTML=t}
async function registerTeacher(){
 const username=document.getElementById('regUser').value.trim().toLowerCase();
 const pass=document.getElementById('regPass').value, gmail=document.getElementById('regGmail').value.trim().toLowerCase();
 if(!/^[a-z0-9_.-]{3,30}$/.test(username))return msg('<span class="err">Tên tài khoản 3-30 ký tự, chữ thường, số, dấu chấm, gạch.</span>');
 if(pass.length<6)return msg('<span class="err">Mật khẩu ít nhất 6 ký tự.</span>');
 if(!/^[^@\s]+@gmail\.com$/.test(gmail))return msg('<span class="err">Hãy nhập địa chỉ Gmail để nhận thư đổi mật khẩu.</span>');
 try{const taken=await db.collection('mazeUsernames').doc(username).get();
  if(taken.exists)return msg('<span class="err">Tên tài khoản đã có người dùng.</span>');
  const cred=await auth.createUserWithEmailAndPassword(gmail,pass);
  await cred.user.updateProfile({displayName:username});
  await db.collection('mazeUsernames').doc(username).set({email:gmail,uid:cred.user.uid});
  msg('<span class="ok">Đăng ký xong, đang vào hệ thống...</span>');
 }catch(e){msg('<span class="err">'+(e.code==='auth/email-already-in-use'?'Gmail này đã đăng ký rồi, hãy đăng nhập.':e.message)+'</span>')}}
async function resolveEmail(id){if(id.includes('@'))return id;
 const d=await db.collection('mazeUsernames').doc(id).get();return d.exists?d.data().email:null}
async function loginTeacher(){
 const id=document.getElementById('loginId').value.trim().toLowerCase(),pass=document.getElementById('loginPass').value;
 if(!id||!pass)return msg('<span class="err">Nhập tài khoản/Gmail và mật khẩu.</span>');
 try{const email=await resolveEmail(id);if(!email)return msg('<span class="err">Không thấy tài khoản này.</span>');
  await auth.signInWithEmailAndPassword(email,pass);
 }catch(e){msg('<span class="err">Sai tài khoản hoặc mật khẩu.</span>')}}
async function forgotPass(){
 const id=document.getElementById('loginId').value.trim().toLowerCase()||document.getElementById('regGmail').value.trim().toLowerCase();
 if(!id)return msg('<span class="err">Nhập tên tài khoản hoặc Gmail ở ô đăng nhập trước nhé.</span>');
 try{const email=await resolveEmail(id);if(!email)return msg('<span class="err">Không thấy tài khoản này.</span>');
  await auth.sendPasswordResetEmail(email);
  msg('<span class="ok">Hệ thống đã gửi thư đổi mật khẩu về Gmail '+email+'. Mở hộp thư, bấm đường link trong thư để đặt mật khẩu mới.</span>');
 }catch(e){msg('<span class="err">Không gửi được: '+e.message+'</span>')}}

let classes=[];
function showTab(id){['classes','bank','room'].forEach(x=>document.getElementById(x).classList.toggle('hidden',x!==id))}
let user=null,sets=[];
const $=id=>document.getElementById(id);
async function loginGoogle(){try{await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider())}
 catch(e){alert('Không đăng nhập được: '+e.message+'\nKiểm tra đã bật Google và thêm tên miền utlan1-hash.github.io trong Firebase Authentication.')}}
auth.onAuthStateChanged(async u=>{user=u;
 $('loginBox').classList.toggle('hidden',!!u);$('panel').classList.toggle('hidden',!u);
 if(!u)return;$('who').textContent=u.displayName+' · '+u.email;
 const d=await db.collection('mazeTeachers').doc(u.uid).get();
 sets=d.exists?(d.data().sets||[]):[];classes=d.exists?(d.data().classes||[]):[];renderAll();const h=location.hash.slice(1);if(h)showTab(h)});
async function save(){await db.collection('mazeTeachers').doc(user.uid).set(
 {email:user.email.toLowerCase(),name:user.displayName||user.email,sets,classes,updatedAt:Date.now()})}
function parseBulk(t){const out=[];const blocks=t.split(/\n(?=Câu\s*\d+\s*[:.])/i);
 for(const b of blocks){const m=b.match(/Câu\s*\d+\s*[:.]\s*([\s\S]*?)\nA\.\s*([\s\S]*?)\nB\.\s*([\s\S]*?)\nC\.\s*([\s\S]*?)\nD\.\s*([\s\S]*?)\nĐáp án\s*:\s*([ABCD])/i);
  if(m)out.push({type:'single',question:m[1].trim(),options:[m[2],m[3],m[4],m[5]].map(x=>x.trim()),correctIndex:'ABCD'.indexOf(m[6].toUpperCase())})}
 return out}
async function createSet(){const name=$('setName').value.trim();if(!name)return alert('Nhập tên bộ câu hỏi');
 const qs=parseBulk($('bulk').value);if(!qs.length)return alert('Chưa đọc được câu nào, kiểm tra mẫu dán.');
 sets.push({id:Date.now(),name,questions:qs});await save();renderSets();alert('Đã lưu bộ '+name+' với '+qs.length+' câu.')}
async function delSet(i){if(!confirm('Xóa bộ này?'))return;sets.splice(i,1);await save();renderSets()}
function renderSets(){$('sets').innerHTML=sets.map((x,i)=>'<div class="player"><b>'+x.name+'</b> · '+(x.questions||[]).length+' câu <button onclick="delSet('+i+')" style="float:right;padding:5px 12px;background:#dc2626">Xóa</button></div>').join('')||'<p>Chưa có bộ nào.</p>'}
function renderAll(){renderSets();
 document.getElementById('classList').innerHTML=classes.map((c,i)=>'<div class="player"><b>'+c.name+'</b> · '+c.students.length+' học sinh <button onclick="delClass('+i+')" style="float:right;padding:5px 12px;background:#dc2626">Xóa</button></div>').join('')||'<p>Chưa có lớp nào.</p>';
 document.getElementById('roomSet').innerHTML=sets.map((x,i)=>'<option value="'+i+'">'+x.name+'</option>').join('');
 document.getElementById('roomClass').innerHTML='<option value="">Chơi tự do</option>'+classes.map(c=>'<option>'+c.name+'</option>').join('')}
async function createClass(){const name=document.getElementById('className').value.trim();if(!name)return alert('Nhập tên lớp');
 const students=document.getElementById('students').value.split(/\n/).map(x=>x.trim()).filter(Boolean);
 classes.push({name,students});await save();renderAll();alert('Đã tạo lớp '+name+' với '+students.length+' học sinh.')}
async function delClass(i){if(confirm('Xóa lớp này?')){classes.splice(i,1);await save();renderAll()}}
function createRoomLink(){if(!sets.length)return alert('Hãy tạo bộ câu hỏi trước.');
 const link=location.origin+location.pathname.replace('teacher.html','index.html')
  +'?gv='+encodeURIComponent(user.email)+'&set='+document.getElementById('roomSet').value
  +(document.getElementById('roomClass').value?'&class='+encodeURIComponent(document.getElementById('roomClass').value):'');
 const el=document.getElementById('roomLink');el.value=link;el.select();document.execCommand('copy');
 alert('Đã sao chép link phòng. Gửi link này cho học sinh.')}
// upgrade parseBulk to 3 types
parseBulk=function(t){const out=[];const blocks=t.split(/\n(?=Câu\s*\d+\s*[:.])/i);
 for(const b of blocks){
  let m=b.match(/Câu\s*\d+\s*[:.]\s*([\s\S]*?)\nA\.\s*([\s\S]*?)\nB\.\s*([\s\S]*?)\nC\.\s*([\s\S]*?)\nD\.\s*([\s\S]*?)\nĐáp án\s*:\s*([A-D](?:\s*,\s*[A-D])*)/i);
  if(m){const idx=m[6].toUpperCase().split(',').map(x=>'ABCD'.indexOf(x.trim()));
   out.push(idx.length>1?{type:'multiple',question:m[1].trim(),options:[m[2],m[3],m[4],m[5]].map(x=>x.trim()),correctIndexes:idx}
    :{type:'single',question:m[1].trim(),options:[m[2],m[3],m[4],m[5]].map(x=>x.trim()),correctIndex:idx[0]});continue}
  m=b.match(/Câu\s*\d+\s*[:.]\s*([\s\S]*?)\nĐáp án\s*:\s*(-?[\d.,]+)/i);
  if(m)out.push({type:'fill',question:m[1].trim(),answer:m[2].replace(',','.')})}
 return out};
