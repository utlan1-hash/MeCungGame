
function authMsg(t){$('authMsg').innerHTML=t}
function showLogin(){$('loginFrame').classList.remove('hidden');$('registerFrame').classList.add('hidden')}
function showRegister(){$('registerFrame').classList.remove('hidden');$('loginFrame').classList.add('hidden')}
async function registerTeacher(){
 const u=$('regUser').value.trim().toLowerCase(),p=$('regPass').value,g=$('regGmail').value.trim().toLowerCase(),dn=$('regDisplayName').value.trim()||u;
 if(!/^[a-z0-9_.-]{3,30}$/.test(u))return authMsg('<span class="err">Tên đăng nhập 3-30 ký tự: chữ thường, số, dấu chấm, gạch.</span>');
 if(p.length<6)return authMsg('<span class="err">Mật khẩu ít nhất 6 ký tự.</span>');
 if(!/^[^@\s]+@gmail\.com$/.test(g))return authMsg('<span class="err">Nhập Gmail để nhận thư đổi mật khẩu.</span>');
 try{const t=await db.collection('mazeUsernames').doc(u).get();
  if(t.exists)return authMsg('<span class="err">Tên đăng nhập đã có người dùng.</span>');
  const c=await auth.createUserWithEmailAndPassword(g,p);
  await c.user.updateProfile({displayName:dn});
  await db.collection('mazeUsernames').doc(u).set({email:g,uid:c.user.uid});
  await db.collection('mazeTeachers').doc(c.user.uid).set({email:g,name:dn,displayName:dn,sets:[],classes:[]});
 }catch(e){authMsg('<span class="err">'+(e.code==='auth/email-already-in-use'?'Gmail này đã có tài khoản, hãy đăng nhập.':esc(e.message))+'</span>')}}
async function resolveEmail(id){if(id.includes('@'))return id;const d=await db.collection('mazeUsernames').doc(id).get();return d.exists?d.data().email:null}
async function loginTeacher(){const id=$('loginId').value.trim().toLowerCase(),p=$('loginPass').value;
 if(!id||!p)return authMsg('<span class="err">Điền tên đăng nhập và mật khẩu.</span>');
 try{const e=await resolveEmail(id);if(!e)return authMsg('<span class="err">Không thấy tài khoản này.</span>');
  await auth.signInWithEmailAndPassword(e,p)}catch(x){authMsg('<span class="err">Sai tên đăng nhập hoặc mật khẩu.</span>')}}
async function forgotPass(){const id=$('loginId').value.trim().toLowerCase();
 if(!id)return authMsg('<span class="err">Điền tên đăng nhập hoặc Gmail trước nhé.</span>');
 try{const e=await resolveEmail(id);if(!e)return authMsg('<span class="err">Không thấy tài khoản này.</span>');
  await auth.sendPasswordResetEmail(e);
  authMsg('<span class="ok">Đã gửi thư đổi mật khẩu về Gmail '+esc(e)+'.</span>')}catch(x){authMsg('<span class="err">'+esc(x.message)+'</span>')}}
async function loginGoogle(){try{await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider())}
 catch(e){authMsg('<span class="err">'+esc(e.message)+'</span>')}}
