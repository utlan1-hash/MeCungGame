
// Du phong: neu game.js bi cache ban cu, van vao duoc khung chon ten
if(typeof show!=='function'){window.show=function(id){
 ['join','who','lobby','wait','play','finish'].forEach(x=>{
  const el=document.getElementById(x);if(el)el.classList.toggle('hidden',x!==id)})}}
if(typeof fillStudents!=='function'){window.fillStudents=function(){const sc=document.getElementById('stClass');const freeOnly=sc.options.length===1&&!sc.value;sc.style.display=freeOnly?'none':'';sc.previousElementSibling.style.display=freeOnly?'none':'';const isFree=!sc.value;document.getElementById('freeBox').classList.toggle('hidden',!isFree);const sn=document.getElementById('stName');sn.style.display=isFree?'none':'';sn.previousElementSibling.style.display=isFree?'none':'';
 const c=game&&game.data.classes.find(x=>x.name===document.getElementById('stClass').value);
 document.getElementById('stName').innerHTML=c?c.students.map(n=>'<option>'+n+'</option>').join('')
  :'<option value="">(nhập tên ở ô dưới)</option>'}}

let gvSets=[],gvTeacher=null,gvUid='';
async function loadTeacherByUid(uid){
 const d=await db.collection('mazeTeachers').doc(uid).get();
 if(!d.exists){alert('Chưa thấy dữ liệu giáo viên của link này.');return false}
 gvTeacher=d.data();gvUid=uid;gvSets=gvTeacher.sets||[];return true;
}
async function enterRoomCode(){
 const code=document.getElementById('roomCodeIn').value.trim();
 const msg=document.getElementById('msg');
 if(!/^\d{6}$/.test(code)){msg.innerHTML='<span class="err">Nhập mã phòng 6 số giáo viên cung cấp nhé.</span>';return}
 msg.textContent='Đang vào phòng...';
 try{
  const d=await db.collection('mazeRoomCodes').doc(code).get();
  if(!d.exists){msg.innerHTML='<span class="err">Mã phòng không đúng, kiểm tra lại nhé.</span>';return}
  const r=d.data();window.teacherRoomCode=code;
  if(r.game&&r.game!=='me-cung'){location.href='games/'+encodeURIComponent(r.game)+'/?roomcode='+code;return}
  if(!await loadTeacherByUid(r.gvuid))return;
  const idx=r.sets==='all'?gvSets.map((_,i)=>i):(r.sets||[]);
  startWithSets(idx,r.classes||[],!!r.free);
 }catch(e){console.error(e);
  msg.innerHTML='<span class="err">'+(e.code==='permission-denied'
   ?'Firebase chưa cho học sinh đọc mã phòng. Giáo viên dán bộ Rules mới rồi bấm Publish nhé.'
   :'Không vào được phòng ('+(e.code||e.message)+').')+'</span>'}
}
async function loadTeacherSets(){
 const el=document.getElementById('gvEmail'); if(!el)return;
 const email=el.value.trim().toLowerCase();if(!email)return;
 const q=await db.collection('mazeTeachers').where('email','==',email).limit(1).get();
 if(q.empty){alert('Chưa thấy giáo viên với email này.');return}
 gvTeacher=q.docs[0].data();gvUid=q.docs[0].id;gvSets=gvTeacher.sets||[];
 const sel=document.getElementById('gvSet');
 if(sel){sel.innerHTML=gvSets.map((x,i)=>'<option value="'+i+'">'+x.name+' ('+(x.questions||[]).length+' câu)</option>').join('');
 sel.classList.remove('hidden');const b=document.getElementById('gvPlay');if(b)b.classList.remove('hidden')}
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
 game={code:window.teacherRoomCode||gvUid||'GV',username:gvUid||gvTeacher.email||'GV',teacherName:gvTeacher.displayName||gvTeacher.name||'Giáo viên',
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
 const s=document.getElementById('gvSet');startWithSets([s?Number(s.value):0],[],true);
}
window.addEventListener('load',async()=>{
 const p=new URLSearchParams(location.search);
 if(!p.get('home')&&typeof restoreSession==='function'&&await restoreSession())return;
 if(p.get('home')){show('join');return}
 try{
  if(p.get('gvuid')){if(await loadTeacherByUid(p.get('gvuid')))playTeacherSet()}
  else if(p.get('roomcode')){document.getElementById('roomCodeIn').value=p.get('roomcode');enterRoomCode()}
  else if(p.get('gv')){
   await loadTeacherSets();
   if(p.get('set')!==null&&document.getElementById('gvSet'))document.getElementById('gvSet').value=p.get('set');
   playTeacherSet();
  }
 }catch(e){console.warn(e)}
});
