let user=null,sets=[];
const $=id=>document.getElementById(id);
async function loginGoogle(){try{await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider())}
 catch(e){alert('Không đăng nhập được: '+e.message+'\nKiểm tra đã bật Google và thêm tên miền utlan1-hash.github.io trong Firebase Authentication.')}}
auth.onAuthStateChanged(async u=>{user=u;
 $('loginBox').classList.toggle('hidden',!!u);$('panel').classList.toggle('hidden',!u);
 if(!u)return;$('who').textContent=u.displayName+' · '+u.email;
 const d=await db.collection('mazeTeachers').doc(u.uid).get();
 sets=d.exists?(d.data().sets||[]):[];renderSets()});
async function save(){await db.collection('mazeTeachers').doc(user.uid).set(
 {email:user.email.toLowerCase(),name:user.displayName,sets,updatedAt:Date.now()})}
function parseBulk(t){const out=[];const blocks=t.split(/\n(?=Câu\s*\d+\s*[:.])/i);
 for(const b of blocks){const m=b.match(/Câu\s*\d+\s*[:.]\s*([\s\S]*?)\nA\.\s*([\s\S]*?)\nB\.\s*([\s\S]*?)\nC\.\s*([\s\S]*?)\nD\.\s*([\s\S]*?)\nĐáp án\s*:\s*([ABCD])/i);
  if(m)out.push({type:'single',question:m[1].trim(),options:[m[2],m[3],m[4],m[5]].map(x=>x.trim()),correctIndex:'ABCD'.indexOf(m[6].toUpperCase())})}
 return out}
async function createSet(){const name=$('setName').value.trim();if(!name)return alert('Nhập tên bộ câu hỏi');
 const qs=parseBulk($('bulk').value);if(!qs.length)return alert('Chưa đọc được câu nào, kiểm tra mẫu dán.');
 sets.push({id:Date.now(),name,questions:qs});await save();renderSets();alert('Đã lưu bộ '+name+' với '+qs.length+' câu.')}
async function delSet(i){if(!confirm('Xóa bộ này?'))return;sets.splice(i,1);await save();renderSets()}
function renderSets(){$('sets').innerHTML=sets.map((x,i)=>'<div class="player"><b>'+x.name+'</b> · '+(x.questions||[]).length+' câu <button onclick="delSet('+i+')" style="float:right;padding:5px 12px;background:#dc2626">Xóa</button></div>').join('')||'<p>Chưa có bộ nào.</p>'}