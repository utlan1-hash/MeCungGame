
async function loadProfile(u){T.user=u;
 $('authCard').classList.toggle('hidden',!!u);
 $('panel').classList.toggle('hidden',!u);
 $('userBox').classList.toggle('hidden',!u);
 if(!u)return;
 const ref=db.collection('mazeTeachers').doc(u.uid);
 let d=await ref.get();
 if(!d.exists){
  const dn=u.displayName||u.email.split('@')[0];
  await ref.set({email:u.email.toLowerCase(),name:dn,displayName:dn,sets:[],classes:[]});
  d=await ref.get();
 }
 const data=d.data();
 T.sets=data.sets||[];
 T.classes=(data.classes||[]).map(c=>({name:c.name,note:c.note||'',
  students:(c.students||[]).map(s=>typeof s==='string'?{name:s,code:'',note:''}:s)}));
 const dn=data.displayName||data.name||u.displayName||u.email;
 T.displayName=dn;
 $('displayNameTop').textContent='👩‍🏫 '+dn;
 $('displayNameInput').value=dn;
 $('profileInfo').textContent='Tài khoản: '+u.email;
 renderClasses();renderSets();renderRoomOptions();
 const h=location.hash.slice(1);
 if(['classes','bank','room','profile'].includes(h))showTab(h);
}
async function saveDisplayName(){
 const dn=$('displayNameInput').value.trim();
 if(!dn)return alert('Nhập tên hiển thị trước nhé.');
 try{
  // Luu thang vao ho so giao vien truoc, day la noi trang doc lai khi tai trang
  await db.collection('mazeTeachers').doc(T.user.uid).set(
   {displayName:dn,name:dn,email:T.user.email.toLowerCase(),updatedAt:Date.now()},
   {merge:true});
  T.displayName=dn;
  $('displayNameTop').textContent='👩‍🏫 '+dn;
  try{await T.user.updateProfile({displayName:dn})}catch(e){}
  alert('Đã lưu tên hiển thị: '+dn);
 }catch(e){
  alert('Chưa lưu được tên hiển thị. Lỗi Firebase: '+e.message);
 }
}
