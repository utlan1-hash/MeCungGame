
function renderClasses(){
 $('classList').innerHTML=T.classes.map((c,i)=>`<div class="item ${i===T.selClass?'active':''}"><b>${esc(c.name)}</b> · ${c.students.length} học sinh ${c.note?'· '+esc(c.note):''}
 <div class="row" style="margin-top:8px"><button class="small blue" onclick="selectClass(${i})">👁 Xem học sinh</button>
 <button class="small gray" onclick="editClass(${i})">✏️ Sửa lớp</button>
 <button class="small danger" onclick="deleteClass(${i})">🗑 Xoá lớp</button></div></div>`).join('')||'<p>Chưa có lớp nào.</p>';
 renderStudents()}
function selectClass(i){T.selClass=i;T.editStudent=-1;renderClasses()}
async function createClass(){const name=$('className').value.trim();if(!name)return alert('Nhập tên lớp');
 const students=$('studentsBulk').value.split(/\n/).map(x=>x.trim()).filter(Boolean).map(name=>({name,code:'',note:''}));
 T.classes.push({name,note:$('classNote').value.trim(),students});
 $('className').value='';$('classNote').value='';$('studentsBulk').value='';T.selClass=T.classes.length-1;
 await saveTeacher();renderClasses();renderRoomOptions()}
async function editClass(i){const c=T.classes[i],name=prompt('Tên lớp:',c.name);if(name===null)return;
 const note=prompt('Ghi chú lớp:',c.note||'');if(note===null)return;
 c.name=name.trim()||c.name;c.note=note.trim();await saveTeacher();renderClasses();renderRoomOptions()}
async function deleteClass(i){if(!confirm('Xoá hẳn lớp '+T.classes[i].name+'?'))return;
 T.classes.splice(i,1);if(T.selClass>=T.classes.length)T.selClass=T.classes.length-1;
 await saveTeacher();renderClasses();renderRoomOptions()}
function renderStudents(){const box=$('studentBox');
 if(T.selClass<0||!T.classes[T.selClass]){box.innerHTML='<p>Chọn một lớp để xem đầy đủ học sinh.</p>';return}
 const c=T.classes[T.selClass];
 box.innerHTML='<h3>👥 Học sinh lớp '+esc(c.name)+' ('+c.students.length+' em)</h3>'+
 (c.students.length?'<table><tr><th>STT</th><th>Họ tên</th><th>Mã HS</th><th>Ghi chú</th><th>Thao tác</th></tr>'+
 c.students.map((s,i)=>`<tr><td>${i+1}</td><td>${esc(s.name)}</td><td>${esc(s.code)}</td><td>${esc(s.note)}</td>
 <td><button class="small gray" onclick="startEditStudent(${i})">✏️ Sửa</button>
 <button class="small danger" onclick="deleteStudent(${i})">🗑 Xoá</button></td></tr>`).join('')+'</table>':'<p>Lớp chưa có học sinh.</p>')}
async function addStudent(){if(T.selClass<0)return alert('Chọn lớp trước');
 const name=$('stName').value.trim();if(!name)return alert('Nhập họ tên');
 const s={name,code:$('stCode').value.trim(),note:$('stNote').value.trim()};
 if(T.editStudent>=0)T.classes[T.selClass].students[T.editStudent]=s;else T.classes[T.selClass].students.push(s);
 T.editStudent=-1;['stName','stCode','stNote'].forEach(id=>$(id).value='');$('addStudentBtn').textContent='➕ Thêm học sinh';
 await saveTeacher();renderClasses()}
function startEditStudent(i){const s=T.classes[T.selClass].students[i];T.editStudent=i;
 $('stName').value=s.name;$('stCode').value=s.code||'';$('stNote').value=s.note||'';
 $('addStudentBtn').textContent='💾 Lưu chỉnh sửa';$('stName').focus()}
async function deleteStudent(i){const c=T.classes[T.selClass];if(!confirm('Xoá '+c.students[i].name+'?'))return;
 c.students.splice(i,1);await saveTeacher();renderClasses()}
async function addStudentsBulk(){if(T.selClass<0)return alert('Chọn lớp trước');
 const names=$('studentsBulk2').value.split(/\n/).map(x=>x.trim()).filter(Boolean);
 names.forEach(name=>T.classes[T.selClass].students.push({name,code:'',note:''}));
 $('studentsBulk2').value='';await saveTeacher();renderClasses();alert('Đã thêm '+names.length+' học sinh.')}
function downloadClassList(){if(T.selClass<0)return alert('Chọn lớp trước');
 const c=T.classes[T.selClass];
 const csv='\ufeffSTT,Họ tên,Mã học sinh,Ghi chú\n'+c.students.map((s,i)=>[i+1,'"'+s.name.replace(/"/g,'""')+'"','"'+(s.code||'')+'"','"'+(s.note||'')+'"'].join(',')).join('\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
 a.download='danh-sach-lop-'+c.name+'.csv';a.click();URL.revokeObjectURL(a.href)}
