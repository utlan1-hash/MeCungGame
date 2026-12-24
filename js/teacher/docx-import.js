
async function importDocx(input){const file=input.files[0];if(!file)return;
 if(T.selSet<0){alert('Chọn bộ câu hỏi đích trước.');input.value='';return}
 try{const res=await mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()});
  $('bulkText').value=res.value;const qs=parseBulkQuestions(res.value);
  if(!qs.length)alert('Đọc được chữ nhưng chưa nhận ra câu theo mẫu, nội dung đã hiện ở ô thêm hàng loạt.');
  else if(confirm('Đọc được '+qs.length+' câu từ '+file.name+'. Thêm vào bộ '+T.sets[T.selSet].name+'?'))
   await addQuestionsBulkText(res.value);
 }catch(e){alert('Không đọc được file .docx: '+e.message)}
 input.value=''}
