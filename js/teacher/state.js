
window.T={user:null,sets:[],classes:[],selClass:-1,selSet:-1,editStudent:-1,editQuestion:-1};
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function saveTeacher(){await db.collection('mazeTeachers').doc(T.user.uid).set({email:T.user.email.toLowerCase(),name:T.user.displayName||'',displayName:$('displayNameInput').value.trim()||T.user.displayName||'',sets:T.sets,classes:T.classes,updatedAt:Date.now()})}
function showTab(id){['classes','bank','room','profile'].forEach(x=>$(x).classList.toggle('hidden',x!==id))}
