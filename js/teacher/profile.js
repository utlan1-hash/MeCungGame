
async function loadProfile(u){T.user=u;
 $('authCard').classList.toggle('hidden',!!u);$('panel').classList.toggle('hidden',!u);$('userBox').classList.toggle('hidden',!u);
 if(!u)return;
 const ref=db.collection('mazeTeachers').doc(u.uid);let d=await ref.get();
 if(!d.exists){const dn=u.displayName||u.email.split('@')[0];
  await ref.set({email:u.email.toLowerCase(),name:dn,displayName:dn,sets:[],classes:[]});d=await ref.get()}
 const data=d.data();T.sets=data.sets||[];
 T.classes=(data.classes||[]).map(c=>({name:c.name,note:c.note||'',students:(c.students||[]).map(s=>typeof s==='string'?{name:s,code:'',note:''}:s)}));
 const dn=data.displayName||u.displayName||u.email;
 $('displayNameTop').textContent='👩‍🏫 '+dn;$('displayNameInput').value=dn;$('profileInfo').textContent='Tài khoản: '+u.email;
 renderClasses();renderSets();renderRoomOptions();
 const h=location.hash.slice(1);if(['classes','bank','room','profile'].includes(h))showTab(h)}
async function saveDisplayName(){const dn=$('displayNameInput').value.trim();if(!dn)return alert('Nhập tên hiển thị');
 await T.user.updateProfile({displayName:dn});await saveTeacher();$('displayNameTop').textContent='👩‍🏫 '+dn;alert('Đã lưu tên hiển thị.')}
