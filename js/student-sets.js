
let gvSets=[],gvTeacher=null;
async function loadTeacherSets(){const email=document.getElementById('gvEmail').value.trim().toLowerCase();if(!email)return;
 const q=await db.collection('mazeTeachers').where('email','==',email).limit(1).get();
 if(q.empty){alert('Chưa thấy giáo viên với email này.');return}
 gvTeacher=q.docs[0].data();gvSets=gvTeacher.sets||[];
 const sel=document.getElementById('gvSet');
 sel.innerHTML=gvSets.map((x,i)=>'<option value="'+i+'">'+x.name+' ('+(x.questions||[]).length+' câu)</option>').join('');
 sel.classList.remove('hidden');document.getElementById('gvPlay').classList.remove('hidden')}
function playTeacherSet(){const set=gvSets[Number(document.getElementById('gvSet').value)];
 if(!set||!set.questions.length){alert('Bộ này chưa có câu hỏi.');return}
 const cls=gvTeacher.classes||[];
 game={username:gvTeacher.email,teacherName:gvTeacher.name,data:{classes:cls},set,code:'GV'};
 document.getElementById('whoTitle').textContent='⭐ '+set.name+' — '+gvTeacher.name;
 const want=new URLSearchParams(location.search).get('class');
 const use=want?cls.filter(c=>c.name===want):cls;
 document.getElementById('stClass').innerHTML=use.map(c=>'<option>'+c.name+'</option>').join('')+'<option value="">Chơi tự do</option>';
 document.getElementById('freeBox').classList.toggle('hidden',use.length>0);
 show('who');fillStudents();
 document.getElementById('who').scrollIntoView({behavior:'smooth'})}
window.addEventListener('load',async()=>{const p=new URLSearchParams(location.search);
 if(p.get('gv')){document.getElementById('gvEmail').value=p.get('gv');await loadTeacherSets();
  if(p.get('set')!==null)document.getElementById('gvSet').value=p.get('set');
  playTeacherSet()}});
