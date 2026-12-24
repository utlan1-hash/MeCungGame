
// Giu phien dang nhap GV tren trang chu: khong dang xuat khi bam Trang chu
auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(()=>{});
auth.onAuthStateChanged(async u=>{
 const box=document.getElementById('teacherHomeBox'); if(!box)return;
 if(!u){box.innerHTML='<button class="glass" onclick="location.href=\'teacher.html\'">👩‍🏫 Giáo viên đăng nhập / đăng ký</button>';return}
 let dn=u.displayName||u.email||'Giáo viên';
 try{const d=await db.collection('mazeTeachers').doc(u.uid).get();
  if(d.exists&&d.data().displayName)dn=d.data().displayName;}catch(e){}
 box.innerHTML='<span class="glass" style="display:inline-block">👩‍🏫 '+dn+'</span> '+
  '<button class="glass" onclick="location.href=\'teacher.html\'">Vào trang giáo viên</button> '+
  '<button class="glass" onclick="auth.signOut()">Đăng xuất</button>';
});
