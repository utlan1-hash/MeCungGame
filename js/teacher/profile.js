
async function loadProfile(u){T.user=u;
 $('authCard').classList.toggle('hidden',!!u);
 $('panel').classList.toggle('hidden',!u);
 $('userBox').classList.toggle('hidden',!u);
 if(!u)return;
 const ref=db.collection('mazeTeachers').doc(u.uid);
 let d=await ref.get();
 const authEmail=(u.email||(u.providerData&&u.providerData[0]&&u.providerData[0].email)||'').toLowerCase();
 if(!d.exists){
  const dn=u.displayName||(authEmail?authEmail.split('@')[0]:'Giáo viên');
  const init={name:dn,displayName:dn,sets:[],classes:[]};
  if(authEmail)init.email=authEmail;
  await ref.set(init); d=await ref.get();
 }
 const data=d.data()||{};
 T.email=(data.email||authEmail||'').toLowerCase();
 T.sets=data.sets||[];
 T.classes=(data.classes||[]).map(c=>({name:c.name,note:c.note||'',
  students:(c.students||[]).map(s=>typeof s==='string'?{name:s,code:'',note:''}:s)}));
 const dn=data.displayName||data.name||u.displayName||T.email||'Giáo viên';
 T.displayName=dn;
 $('displayNameTop').textContent='👩‍🏫 '+dn;
 $('displayNameInput').value=dn;
 $('profileInfo').textContent='Tài khoản: '+(T.email||u.uid);
 renderClasses();renderSets();renderRoomOptions();
 const h=location.hash.slice(1);
 if(['classes','bank','room','profile'].includes(h))showTab(h);
}
async function saveDisplayName(){
 const dn=$('displayNameInput').value.trim();
 if(!dn)return alert('Nhập tên hiển thị trước nhé.');
 if(!T.user)return alert('Phiên đăng nhập đã hết, đăng nhập lại nhé.');
 try{
  const data={displayName:dn,name:dn,updatedAt:Date.now()};
  const email=teacherEmail(); if(email)data.email=email;
  await db.collection('mazeTeachers').doc(T.user.uid).set(data,{merge:true});
  T.displayName=dn;
  $('displayNameTop').textContent='👩‍🏫 '+dn;
  try{await T.user.updateProfile({displayName:dn})}catch(e){}
  alert('Đã lưu tên hiển thị: '+dn);
 }catch(e){
  alert('Chưa lưu được tên hiển thị. Lỗi: '+e.message);
 }
}
