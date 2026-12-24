
function renderSets(){
 $('setList').innerHTML=T.sets.map((x,i)=>`<div class="item ${i===T.selSet?'active':''}"><b>${esc(x.name)}</b> · ${(x.questions||[]).length} câu
 <div class="row" style="margin-top:8px"><button class="small blue" onclick="selectSet(${i})">👁 Xem câu hỏi</button>
 <button class="small gray" onclick="renameSet(${i})">✏️ Đổi tên</button>
 <button class="small danger" onclick="deleteSet(${i})">🗑 Xoá bộ</button></div></div>`).join('')||'<p>Chưa có bộ nào.</p>';
 renderQuestions()}
function selectSet(i){T.selSet=i;T.editQuestion=-1;renderSets()}
async function createSet(){const name=$('setName').value.trim();if(!name)return alert('Nhập tên bộ');
 T.sets.push({id:Date.now(),name,questions:[]});$('setName').value='';T.selSet=T.sets.length-1;
 await saveTeacher();renderSets();renderRoomOptions()}
async function renameSet(i){const n=prompt('Tên bộ:',T.sets[i].name);if(!n)return;
 T.sets[i].name=n.trim();await saveTeacher();renderSets();renderRoomOptions()}
async function deleteSet(i){if(!confirm('Xoá hẳn bộ '+T.sets[i].name+'?'))return;
 T.sets.splice(i,1);if(T.selSet>=T.sets.length)T.selSet=T.sets.length-1;
 await saveTeacher();renderSets();renderRoomOptions()}
function renderQuestions(){const box=$('questionBox');
 if(T.selSet<0||!T.sets[T.selSet]){box.innerHTML='<p>Chọn một bộ để xem, thêm, sửa câu hỏi.</p>';return}
 const qs=T.sets[T.selSet].questions||[];
 box.innerHTML='<h3>❓ Bộ '+esc(T.sets[T.selSet].name)+' ('+qs.length+' câu)</h3>'+
 (qs.map((q,i)=>`<div class="qItem"><b>Câu ${i+1}:</b> ${esc(q.question)}<br>
 ${q.type==='fill'?'Đáp án: <b>'+esc(q.answer)+'</b>':(q.options||[]).map((o,j)=>'ABCD'[j]+'. '+esc(o)).join(' &nbsp; ')+
 '<br>Đáp án: <b>'+(q.type==='multiple'?(q.correctIndexes||[]).map(j=>'ABCD'[j]).join(', '):'ABCD'[q.correctIndex])+'</b>'}
 <div class="row" style="margin-top:8px"><button class="small gray" onclick="startEditQuestion(${i})">✏️ Sửa</button>
 <button class="small danger" onclick="deleteQuestion(${i})">🗑 Xoá</button></div></div>`).join('')||'<p>Bộ chưa có câu hỏi.</p>')}
function readQuestionForm(){const type=$('qType').value,question=$('qText').value.trim();if(!question)return null;
 if(type==='fill'){const answer=$('qAnswerFill').value.trim();return answer?{type,question,answer}:null}
 const options=[$('qA').value,$('qB').value,$('qC').value,$('qD').value].map(x=>x.trim());
 if(options.some(x=>!x))return null;
 if(type==='multiple'){const idx=[0,1,2,3].filter(j=>$('qCorrect'+j).checked);
  return idx.length?{type,question,options,correctIndexes:idx}:null}
 return{type,question,options,correctIndex:Number($('qCorrectSingle').value)}}
async function addQuestion(){if(T.selSet<0)return alert('Chọn bộ trước');
 const q=readQuestionForm();if(!q)return alert('Điền đủ câu hỏi, đáp án, đáp án đúng.');
 if(T.editQuestion>=0)T.sets[T.selSet].questions[T.editQuestion]=q;else T.sets[T.selSet].questions.push(q);
 T.editQuestion=-1;$('addQuestionBtn').textContent='➕ Thêm câu hỏi';
 ['qText','qA','qB','qC','qD','qAnswerFill'].forEach(id=>$(id).value='');
 await saveTeacher();renderSets()}
function startEditQuestion(i){const q=T.sets[T.selSet].questions[i];T.editQuestion=i;
 $('qType').value=q.type||'single';$('qText').value=q.question;
 $('qA').value=(q.options||[])[0]||'';$('qB').value=(q.options||[])[1]||'';
 $('qC').value=(q.options||[])[2]||'';$('qD').value=(q.options||[])[3]||'';
 $('qAnswerFill').value=q.answer||'';
 if(q.type==='multiple')[0,1,2,3].forEach(j=>$('qCorrect'+j).checked=(q.correctIndexes||[]).includes(j));
 else $('qCorrectSingle').value=q.correctIndex??0;
 $('addQuestionBtn').textContent='💾 Lưu chỉnh sửa';$('qText').focus()}
async function deleteQuestion(i){if(!confirm('Xoá câu '+(i+1)+'?'))return;
 T.sets[T.selSet].questions.splice(i,1);await saveTeacher();renderSets()}
function parseBulkQuestions(t){const out=[];
 for(const b of t.split(/\n(?=Câu\s*\d+\s*[:.])/i)){
  let m=b.match(/Câu\s*\d+\s*[:.]\s*([\s\S]*?)\nA\.\s*([\s\S]*?)\nB\.\s*([\s\S]*?)\nC\.\s*([\s\S]*?)\nD\.\s*([\s\S]*?)\nĐáp án\s*:\s*([A-D](?:\s*,\s*[A-D])*)/i);
  if(m){const idx=m[6].toUpperCase().split(',').map(x=>'ABCD'.indexOf(x.trim()));
   out.push(idx.length>1?{type:'multiple',question:m[1].trim(),options:[m[2],m[3],m[4],m[5]].map(x=>x.trim()),correctIndexes:idx}
   :{type:'single',question:m[1].trim(),options:[m[2],m[3],m[4],m[5]].map(x=>x.trim()),correctIndex:idx[0]});continue}
  m=b.match(/Câu\s*\d+\s*[:.]\s*([\s\S]*?)\nĐáp án\s*:\s*(-?[\d.,]+)/i);
  if(m)out.push({type:'fill',question:m[1].trim(),answer:m[2].replace(',','.')})}
 return out}
async function addQuestionsBulkText(text){if(T.selSet<0)return alert('Chọn bộ trước');
 const qs=parseBulkQuestions(text);
 if(!qs.length)return alert('Chưa đọc được câu nào, kiểm tra mẫu Câu / A B C D / Đáp án.');
 T.sets[T.selSet].questions.push(...qs);await saveTeacher();renderSets();
 alert('Đã thêm '+qs.length+' câu.')}
