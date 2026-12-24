
let gvSets=[],gvTeacher=null,gvUid='';
async function loadTeacherByUid(uid){
 const d=await db.collection('mazeTeachers').doc(uid).get();
 if(!d.exists){alert('Chưa thấy dữ liệu giáo viên của link này.');return false}
 gvTeacher=d.data();gvUid=uid;gvSets=gvTeacher.sets||[];return true;
}
async function loadTeacherSets(){
 const email=document.getElementById('gvEmail').value.trim().toLowerCase();if(!email)return;
 const q=await db.collection('mazeTeachers').where('email','==',email).limit(1).get();
 if(q.empty){alert('Chưa thấy giáo viên với email này.');return}
 gvTeacher=q.docs[0].data();gvUid=q.docs[0].id;gvSets=gvTeacher.sets||[];
 const sel=document.getElementById('gvSet');
 sel.innerHTML=gvSets.map((x,i)=>'<option value="'+i+'">'+x.name+' ('+(x.questions||[]).length+' câu)</option>').join('');
 sel.classList.remove('hidden');document.getElementById('gvPlay').classList.remove('hidden');
}
function startWithSets(setIdx,classNames,free){
 const chosen=setIdx.map(i=>gvSets[i]).filter(Boolean);
 const questions=chosen.flatMap(x=>x.questions||[]);
 if(!questions.length){alert('Các bộ đã chọn chưa có câu hỏi.');return}
 const set={name:chosen.map(x=>x.name).join(' + '),questions};
 let classes=(gvTeacher.classes||[]).map(c=>({name:c.name,
  students:(c.students||[]).map(s=>typeof s==='string'?s:s.name)}));
 if(classNames&&classNames.length)classes=classes.filter(c=>classNames.includes(c.name));
 else if(!free)classes=classes; else classes=classes; // free chi them lua chon tu nhap ten
 game={username:gvUid||gvTeacher.email||'GV',teacherName:gvTeacher.displayName||gvTeacher.name||'Giáo viên',
  data:{classes,settings:{}},set,code:'GV'};
 document.getElementById('whoTitle').textContent='⭐ '+set.name+' — '+game.teacherName;
 const opts=classes.map(c=>'<option>'+c.name+'</option>').join('');
 document.getElementById('stClass').innerHTML=opts+((free||!classes.length)?'<option value="">Chơi tự do</option>':'');
 document.getElementById('freeBox').classList.toggle('hidden',!!classes.length&&!free);
 show('who');fillStudents();
 const who=document.getElementById('who');if(who)who.scrollIntoView({behavior:'smooth'});
}
function playTeacherSet(){
 const p=new URLSearchParams(location.search);
 if(p.get('sets')){
  const idx=p.get('sets')==='all'?gvSets.map((_,i)=>i)
   :p.get('sets').split(',').map(Number).filter(i=>!isNaN(i));
  const classNames=p.get('classes')?p.get('classes').split(',').filter(Boolean):[];
  startWithSets(idx,classNames,p.get('free')==='1');return;
 }
 startWithSets([Number(document.getElementById('gvSet').value)],[],true);
}
window.addEventListener('load',async()=>{
 const p=new URLSearchParams(location.search);
 try{
  if(p.get('gvuid')){if(await loadTeacherByUid(p.get('gvuid')))playTeacherSet()}
  else if(p.get('gv')){
   document.getElementById('gvEmail').value=p.get('gv');
   await loadTeacherSets();
   if(p.get('set')!==null&&document.getElementById('gvSet'))document.getElementById('gvSet').value=p.get('set');
   playTeacherSet();
  }
 }catch(e){console.warn(e)}
});
