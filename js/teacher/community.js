
// ===== BO CAU HOI CONG DONG: chia se dung chung cho moi giao vien =====
let communityCache=[];
function communityEsc(s){return String(s||'').replace(/[&<>"']/g,c=>(
 {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
setInterval(()=>{const card=document.getElementById('communityCard');if(!card)return;
 const logged=typeof T!=='undefined'&&T.user;
 card.classList.toggle('hidden',!logged);
 if(logged){const sel=document.getElementById('shareSetSel');
  const html=(T.sets||[]).map((s,i)=>'<option value="'+i+'">'+
   communityEsc(s.name)+' ('+(s.questions||[]).length+' câu)</option>').join('');
  if(sel.innerHTML!==html)sel.innerHTML=html||'<option value="">Chưa có bộ câu hỏi</option>'}
},1200);
async function shareMySet(){if(!T.user)return alert('Đăng nhập lại nhé.');
 const i=Number(document.getElementById('shareSetSel').value);
 const set=(T.sets||[])[i];if(!set)return alert('Chọn một bộ câu hỏi nhé.');
 if(!(set.questions||[]).length)return alert('Bộ này chưa có câu hỏi nào.');
 if(!confirm('Chia sẻ bộ "'+set.name+'" ('+set.questions.length+
  ' câu) cho mọi giáo viên dùng chung?'))return;
 try{await db.collection('communitySets').add({
   name:set.name,questions:set.questions,
   ownerUid:T.user.uid,
   ownerName:(T.profile&&T.profile.displayName)||T.displayName||T.user.email||'Giáo viên',
   createdAt:Date.now()});
  alert('🌍 Đã chia sẻ! Mọi giáo viên đều thấy bộ "'+set.name+'" trong mục cộng đồng.');
  loadCommunity();
 }catch(e){alert('Chưa chia sẻ được ('+(e.code||e.message)+
  '). Kiểm tra Firestore Rules có communitySets chưa nhé.')}}
async function loadCommunity(){const box=document.getElementById('communityList');
 box.innerHTML='<p>Đang tải...</p>';
 try{const q=await db.collection('communitySets').get();
  communityCache=q.docs.map(d=>({id:d.id,...d.data()}))
   .sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
  if(!communityCache.length){box.innerHTML='<p>Chưa ai chia sẻ bộ nào, bạn là người đầu tiên nhé!</p>';return}
  box.innerHTML=communityCache.map((s,i)=>{
   const mine=T.user&&s.ownerUid===T.user.uid;
   const when=s.createdAt?new Date(s.createdAt).toLocaleDateString('vi-VN'):'';
   return '<div style="border:1.5px solid #bbf7d0;border-radius:12px;padding:10px;margin:8px 0;background:#f0fdf4">'+
    '<b>📚 '+communityEsc(s.name)+'</b> · '+(s.questions||[]).length+' câu<br>'+
    '👩‍🏫 '+communityEsc(s.ownerName||'Giáo viên')+' · '+when+(mine?' · <b>của tôi</b>':'')+'<br>'+
    '<button class="small green" onclick="copyCommunitySet('+i+')">📥 Chép về kho của tôi</button> '+
    (mine?'<button class="small gray" onclick="unshareSet(\''+s.id+'\')">🗑 Gỡ chia sẻ</button>':'')+
    '</div>'}).join('');
 }catch(e){box.innerHTML='<p>Chưa tải được ('+communityEsc(e.code||e.message)+
  '). Kiểm tra Firestore Rules có communitySets chưa nhé.</p>'}}
async function copyCommunitySet(i){const s=communityCache[i];if(!s||!T.user)return;
 const copy=JSON.parse(JSON.stringify({name:s.name+' (cộng đồng)',questions:s.questions||[]}));
 T.sets=T.sets||[];T.sets.push(copy);
 try{await db.collection('mazeTeachers').doc(T.user.uid).update({sets:T.sets});
  ['saveTeacher','saveData','persistTeacher','saveAll'].forEach(f=>{
   if(typeof window[f]==='function')try{window[f]()}catch(e){}});
  alert('📥 Đã chép bộ "'+s.name+'" về kho của bạn. Tải lại trang để thấy trong danh sách bộ câu hỏi và chọn khi tạo phòng.');
 }catch(e){T.sets.pop();alert('Chưa chép được ('+(e.code||e.message)+')')}}
async function unshareSet(id){if(!confirm('Gỡ bộ này khỏi cộng đồng? Bản trong kho của bạn vẫn còn.'))return;
 await db.collection('communitySets').doc(id).delete();loadCommunity()}
