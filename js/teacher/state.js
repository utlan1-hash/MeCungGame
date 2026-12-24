
window.T={user:null,sets:[],classes:[],selClass:-1,selSet:-1,editStudent:-1,editQuestion:-1,displayName:''};
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function saveTeacher(){
 const dn=(T.displayName||$('displayNameInput').value||'').trim();
 await db.collection('mazeTeachers').doc(T.user.uid).set({
  email:T.user.email.toLowerCase(),
  name:dn,
  displayName:dn,
  sets:T.sets,
  classes:T.classes,
  updatedAt:Date.now()
 },{merge:true});
}
function showTab(id){['classes','bank','room','profile'].forEach(x=>$(x).classList.toggle('hidden',x!==id))}
