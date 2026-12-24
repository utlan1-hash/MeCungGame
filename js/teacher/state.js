
window.T={user:null,email:'',sets:[],classes:[],selClass:-1,selSet:-1,editStudent:-1,editQuestion:-1,displayName:''};
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function teacherEmail(){
 return (T.email||(T.user&&T.user.email)||
  (T.user&&T.user.providerData&&T.user.providerData[0]&&T.user.providerData[0].email)||'').toLowerCase();
}
async function saveTeacher(){
 const dn=(T.displayName||$('displayNameInput').value||'').trim();
 const data={name:dn,displayName:dn,sets:T.sets,classes:T.classes,updatedAt:Date.now()};
 const email=teacherEmail(); if(email)data.email=email;
 await db.collection('mazeTeachers').doc(T.user.uid).set(data,{merge:true});
}
function showTab(id){['classes','bank','room','profile'].forEach(x=>$(x).classList.toggle('hidden',x!==id))}
