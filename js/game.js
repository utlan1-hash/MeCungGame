
// Chuan hoa dap an dung moi dinh dang luu tru: so 0-3, so 1-4, chu A-D, text dap an
function normalizeQ(q){q={...q};
 q.question=q.question||q.text||q.q||q.content||q.cauHoi||'';
 if(!q.options)q.options=q.answers||q.choices||[q.a,q.b,q.c,q.d].filter(x=>x!=null);
 q.options=(q.options||[]).map(o=>String(o).replace(/^[A-Da-d][.)]\s*/,''));
 let raw=q.correctIndexes;
 if(!raw||!raw.length)raw=q.correctIndex!=null?[q.correctIndex]:
  q.answer!=null?[q.answer]:q.dapAn!=null?[q.dapAn]:
  q.correct!=null?[q.correct]:q.correctAnswer!=null?[q.correctAnswer]:[0];
 if(typeof raw==='string')raw=raw.split(/[,\s]+/).filter(Boolean);
 let idx=raw.map(v=>{
  if(typeof v==='string'&&/^[A-Da-d]$/.test(v.trim()))
   return v.trim().toUpperCase().charCodeAt(0)-65;
  const n=Number(v);
  if(!isNaN(n))return n;
  const byText=q.options.findIndex(o=>o.trim().toLowerCase()===String(v).trim().toLowerCase());
  return byText>=0?byText:0});
 // Luu kieu 1-4 (co so 4 hoac khong co so 0 ma dap an lech) -> tru 1
 if(idx.some(i=>i>=q.options.length))idx=idx.map(i=>i-1);
 q.correctIndexes=[...new Set(idx.filter(i=>i>=0&&i<q.options.length))];
 if(!q.correctIndexes.length)q.correctIndexes=[0];
 q.correctIndex=q.correctIndexes[0];
 return q}

const $=id=>document.getElementById(id); // db, auth da khai bao o firebase-config.js
const BAD=['đụ','địt','cặc','lồn','buồi','đéo','vãi','chó','ngu','khốn','mẹ mày','fuck','shit','bitch'];
const AVATARS=['🦊','🐰','🐼','🦁'];
const LEVELS=[
 {name:'Rừng Xanh',rows:5,cols:7,sky:0x87ceeb,ground:0x2e7d32,hedge:0x166534,path:0xf5deb3,tree:0x15803d},
 {name:'Sa Mạc Vàng',rows:6,cols:7,sky:0xfde68a,ground:0xd97706,hedge:0xb45309,path:0xfef3c7,tree:0x65a30d},
 {name:'Biển Ngọc',rows:6,cols:8,sky:0x7dd3fc,ground:0x0e7490,hedge:0x155e75,path:0xecfeff,tree:0x0891b2},
 {name:'Núi Tuyết',rows:7,cols:8,sky:0xe0f2fe,ground:0xe2e8f0,hedge:0x64748b,path:0xffffff,tree:0x334155},
 {name:'Vườn Hoa',rows:7,cols:9,sky:0xfbcfe8,ground:0x65a30d,hedge:0xbe185d,path:0xfff7ed,tree:0xdb2777},
 {name:'Cung Sao Đêm',rows:8,cols:9,sky:0x1e1b4b,ground:0x312e81,hedge:0x6d28d9,path:0xfde68a,tree:0xf59e0b}];
const levelCfg=l=>LEVELS[((l||1)-1)%6];
function makeBase(level){const cfg=levelCfg(level),pts=[];
 const x0=6,x1=44,y0=7,y1=44;
 for(let r=0;r<cfg.rows;r++){const y=y0+(y1-y0)*(cfg.rows===1?0:r/(cfg.rows-1));
  const xs=[];for(let c=0;c<cfg.cols;c++)xs.push(x0+(x1-x0)*c/(cfg.cols-1));
  if(r%2===1)xs.reverse();
  xs.forEach(x=>pts.push([x,y]))}
 pts.push([47,47],[50,50]);return pts}
let curLevel=1,BASE=makeBase(1);
let ROUTES=[BASE,BASE.map(p=>[100-p[0],p[1]]),BASE.map(p=>[p[0],100-p[1]]),BASE.map(p=>[100-p[0],100-p[1]])];
let PATH=BASE;
let QTILES=new Set(PATH.map((_,i)=>i).filter(i=>i>0&&i<PATH.length-1&&i%3===0));
function setLevelRoutes(level){curLevel=level;BASE=makeBase(level);
 ROUTES=[BASE,BASE.map(p=>[100-p[0],p[1]]),BASE.map(p=>[p[0],100-p[1]]),BASE.map(p=>[100-p[0],100-p[1]])];
 PATH=BASE;QTILES=new Set(PATH.map((_,i)=>i).filter(i=>i>0&&i<PATH.length-1&&i%3===0))}
let forceFlag=false,scheduledKey='',lastQShown='';
let game=null,me=null,roomCode=null,room=null,unsub=null,picked=[],saved=false,curQ=null,lastDice=0,diceSpins=0,advanceTimer=null;
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const DICE_ROT={1:[0,0],2:[-90,0],3:[0,-90],4:[0,90],5:[90,0],6:[0,180]};
function buildDice(){const c=$('diceCube');if(!c||c.children.length)return;
 [1,6,3,4,2,5].forEach(n=>{const f=document.createElement('div');f.className='face f'+n;
  for(let i=0;i<9;i++){const d=document.createElement('div');d.className='pip'+(PIPS[n].includes(i)?' on':'');f.appendChild(d)}
  c.appendChild(f)})}
function spinDice(n){buildDice();if(!n||(n===lastDice&&diceSpins))return;lastDice=n;diceSpins++;
 const r=DICE_ROT[n];$('diceCube').style.transform='rotateX('+(r[0]+360*diceSpins)+'deg) rotateY('+(r[1]+360*diceSpins)+'deg)'}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function show(id){['join','who','lobby','wait','play','finish'].forEach(x=>$(x).classList.toggle('hidden',x!==id));document.body.classList.toggle('playing',id==='play')}
async function joinGame(){const code=$('code').value.trim().toUpperCase();if(!code)return;$('msg').textContent='Đang tải câu hỏi...';
 try{const cd=await db.collection('gameCodes').doc(code).get();
  if(!cd.exists){$('msg').innerHTML='<span class="err">Mã game không đúng.</span>';return}
  const username=cd.data().username;
  const t=(await db.collection('teachers').doc(username).get()).data();
  const data=(await db.collection('teacherData').doc(username).get()).data();
  if(!data||!data.published){$('msg').innerHTML='<span class="err">Giáo viên chưa mở game.</span>';return}
  const qp=new URLSearchParams(location.search);
  const wantIds=(qp.get('sets')||qp.get('set')||'').split(',').map(Number).filter(Boolean);
  const useIds=wantIds.length?wantIds:((data.activeSetIds&&data.activeSetIds.length)?data.activeSetIds.map(Number):(data.activeSetId?[Number(data.activeSetId)]:[]));
  const useSets=(data.sets||[]).filter(x=>useIds.includes(x.id));
  const set=useSets.length?{name:useSets.map(x=>x.name).join(' + '),questions:useSets.flatMap(x=>x.questions||[])}:null;
  if(!set||!set.questions.length){$('msg').innerHTML='<span class="err">Bộ câu hỏi chưa có câu nào.</span>';return}
  game={username,teacherName:t.displayName,data,set,code};
  localStorage.setItem('gameCode',code);
  $('whoTitle').textContent='⭐ Mê Cung Sao Vàng · '+set.name+' — '+t.displayName;
  const allowed=data.settings.allowedClasses||[];
  const classes=data.classes.filter(c=>!allowed.length||allowed.includes(c.name));
  $('stClass').innerHTML=classes.map(c=>'<option>'+c.name+'</option>').join('')+(allowed.length?'':'<option value="">Chơi tự do</option>');
  $('freeBox').classList.toggle('hidden',allowed.length>0);
  show('who');fillStudents();
 }catch(e){$('msg').innerHTML='<span class="err">Không tải được dữ liệu, kiểm tra mạng rồi thử lại.</span>'}}
function fillStudents(){const freeOnly=$('stClass').options.length===1&&!$('stClass').value;$('stClass').style.display=freeOnly?'none':'';$('stClass').previousElementSibling.style.display=freeOnly?'none':'';const isFree=!$('stClass').value;$('freeBox').classList.toggle('hidden',!isFree);$('stName').style.display=isFree?'none':'';$('stName').previousElementSibling.style.display=isFree?'none':'';const c=game.data.classes.find(x=>x.name===$('stClass').value);
 $('stName').innerHTML=c?c.students.map(n=>'<option>'+n+'</option>').join(''):'<option value="">(nhập tên ở ô dưới)</option>'}
function toLobby(){const className=$('stClass').value;let name=$('stName').value;
 if(!className){name=$('freeName').value.trim();
  if(name.length<2){$('stmsg').innerHTML='<span class="err">Hãy nhập tên của em.</span>';return}
  if(BAD.some(w=>name.toLowerCase().includes(w))){$('stmsg').innerHTML='<span class="err">Tên không phù hợp.</span>';return}}
 if(!name){$('stmsg').innerHTML='<span class="err">Hãy chọn tên của em.</span>';return}
 const idKey='mazeId_'+(className||'free')+'_'+name;
 let savedId=localStorage.getItem(idKey);
 if(!savedId){savedId=Date.now().toString(36)+Math.random().toString(36).slice(2,7);localStorage.setItem(idKey,savedId)}
 me={id:savedId,name,className:className||'Chơi tự do'};
 $('hello').textContent=name;
 const qp=new URLSearchParams(location.search);const r=qp.get('room');
 if(r)$('roomIn').value=r;
 show('lobby')}
function roomRef(){return db.collection('mazeRooms').doc(roomCode)}
async function createRoom(){$('lmsg').textContent='Đang tạo phòng...';
 for(let k=0;k<8;k++){roomCode=String(Math.floor(100000+Math.random()*900000));
  const ref=roomRef();if((await ref.get()).exists)continue;
  await ref.set({code:roomCode,gameCode:game.code,username:game.username,setName:game.set.name,
   capacity:Number($('capacity').value),hostId:me.id,status:'waiting',turn:0,dice:0,qIndex:0,phase:'roll',level:1,pendingQ:0,
   players:[{...me,pos:0,correct:0,wrong:0,lastSeen:Date.now()}],winner:'',createdAt:Date.now()});
  listen();return}
 $('lmsg').innerHTML='<span class="err">Chưa tạo được phòng, thử lại nhé.</span>'}
async function joinRoom(){roomCode=$('roomIn').value.trim();
 if(!/^\d{6}$/.test(roomCode)){$('lmsg').innerHTML='<span class="err">Mã phòng gồm 6 số.</span>';return}
 try{await db.runTransaction(async tx=>{const ref=roomRef(),snap=await tx.get(ref);
   if(!snap.exists)throw 'Không thấy phòng này.';
   const r=snap.data();
   if(r.username&&game.username&&r.username!==game.username)throw 'Phòng này của giáo viên khác, vào bằng mã phòng của giáo viên mình trước nhé.';
   if(r.players.some(p=>p.id===me.id)){
    tx.update(ref,{players:r.players.map(p=>p.id===me.id?{...p,left:false,lastSeen:Date.now()}:p)});return}
   if(r.status!=='waiting')throw 'Ván đã bắt đầu rồi.';
   if(r.players.length>=r.capacity)throw 'Phòng đã đủ người.';
   if(r.players.some(p=>p.name===me.name&&p.className===me.className))throw 'Tên này đã có trong phòng.';
   tx.update(ref,{players:[...r.players,{...me,pos:0,correct:0,wrong:0,lastSeen:Date.now()}]})});
  listen();
 }catch(e){$('lmsg').innerHTML='<span class="err">'+(e&&e.code?e.code+': '+e.message:e)+'</span>'}}
function saveSession(){try{localStorage.setItem('mazeSession',JSON.stringify(
 {roomCode,me,game,teacherRoomCode:window.teacherRoomCode||'',at:Date.now()}))}catch(e){}}
function listen(){saveSession();if(unsub)unsub();
 unsub=roomRef().onSnapshot(s=>{if(s.exists){room=s.data();
  if(room.status==='finished')localStorage.removeItem('mazeSession');
  render()}})}
async function restoreSession(){let s=null;
 try{s=JSON.parse(localStorage.getItem('mazeSession')||'null')}catch(e){}
 if(!s||!s.roomCode||!s.me||!s.game)return false;
 if(Date.now()-(s.at||0)>6*3600*1000){localStorage.removeItem('mazeSession');return false}
 try{roomCode=s.roomCode;me=s.me;game=s.game;
  if(s.teacherRoomCode)window.teacherRoomCode=s.teacherRoomCode;
  const snap=await roomRef().get();if(!snap.exists)return false;
  const r=snap.data();
  if(!r.players.some(p=>p.id===me.id))return false;
  if(r.status==='finished'){localStorage.removeItem('mazeSession');return false}
  await roomRef().update({players:r.players.map(p=>
   p.id===me.id?{...p,left:false,lastSeen:Date.now()}:p)});
  $('hello').textContent=me.name;listen();return true;
 }catch(e){console.warn(e);return false}}
function inviteLink(){const qp=new URLSearchParams(location.search);
 const p=new URLSearchParams();
 const trc=window.teacherRoomCode||qp.get('roomcode');
 if(trc)p.set('roomcode',trc);
 else if(qp.get('gvuid')){p.set('gvuid',qp.get('gvuid'));
  if(qp.get('sets'))p.set('sets',qp.get('sets'));
  if(qp.get('classes'))p.set('classes',qp.get('classes'));
  if(qp.get('free'))p.set('free',qp.get('free'))}
 p.set('room',roomCode);
 return location.origin+location.pathname+'?'+p.toString()}
async function copyInvite(){try{await navigator.clipboard.writeText(inviteLink());alert('Đã sao chép link mời!\n'+inviteLink())}
 catch(e){prompt('Sao chép link mời:',inviteLink())}}

let wheelDeg=0,lastSpinAt=0;
function drawWheel(n){const w=$('wheel');if(!w)return;
 const cols=['#dc2626','#2563eb','#16a34a','#f59e0b'];
 const seg=360/Math.max(n,1);
 w.style.background='conic-gradient('+Array.from({length:n},(_,i)=>
  cols[i%4]+' '+(i*seg)+'deg '+((i+1)*seg)+'deg').join(',')+')';
 w.innerHTML=Array.from({length:n},(_,i)=>{
  const a=(i+.5)*seg;
  return '<span style="transform:rotate('+a+'deg) translate(0,-88px) rotate('+(-a)+'deg) translate(-50%,-50%)">'+(i+1)+'</span>'}).join('')}
async function spinWheel(){if(!room||room.hostId!==me.id)return;
 const alive=room.players.map((p,i)=>i).filter(i=>!room.players[i].left);
 if(alive.length<2)return;
 const win=alive[Math.floor(Math.random()*alive.length)];
 await roomRef().update({spinWin:win,spinAt:Date.now(),turn:win})}
function renderWheel(){const n=room.players.length;drawWheel(n);
 const host=room.hostId===me.id;
 $('spinBtn').classList.toggle('hidden',!(host&&n>=2&&!room.spinAt));
 $('startBtn').classList.toggle('hidden',!(host&&n>=2&&room.spinAt));
 if(room.spinAt&&room.spinAt!==lastSpinAt){lastSpinAt=room.spinAt;
  const seg=360/n,win=room.spinWin||0;
  wheelDeg+=360*6+((360-(win+.5)*seg)%360)-(wheelDeg%360);
  $('wheel').style.transform='rotate('+wheelDeg+'deg)';
  $('wheelMsg').textContent='🎡 Đang quay...';
  setTimeout(()=>{$('wheelMsg').textContent='🎉 Số '+(win+1)+': '+room.players[win].name+' đi trước!';
   try{sWin()}catch(e){}},4300)}
 else if(!room.spinAt)$('wheelMsg').textContent=host?
  'Chủ phòng bấm quay để chọn người may mắn đi trước (số theo thứ tự người chơi)':
  'Chờ chủ phòng quay vòng quay chọn người đi trước...'}
function recalcAfterLeave(r,players){let upd={players};
 const alive=players.map((p,i)=>i).filter(i=>!players[i].left);
 if(r.status==='playing'&&alive.length===1){upd.status='finished';upd.phase='done';
  upd.winner=players[alive[0]].name+' (người còn lại duy nhất ⭐'+(players[alive[0]].points||0)+' điểm, 🏆'+(players[alive[0]].cups||0)+' cúp)'}
 else if(alive.length===0){upd.status='finished';upd.phase='done';upd.winner='Tất cả đã thoát game'}
 else if(players[r.turn].left||players[r.turn].finished){
  upd.turn=nextActive(players,r.turn);upd.phase='roll';upd.pendingQ=0}
 return upd}
async function leaveGame(){if(!confirm('Thoát game? Em sẽ bị loại khỏi ván này ngay.'))return;
 try{await db.runTransaction(async tx=>{const ref=roomRef(),r=(await tx.get(ref)).data();
  const players=r.players.map(p=>({...p}));
  players.forEach(p=>{if(p.id===me.id)p.left=true});
  tx.update(ref,recalcAfterLeave(r,players))})}catch(e){}
 localStorage.removeItem('mazeSession');location.href='index.html?home=1'}
async function startRoom(){try{if(innerWidth<820){
 await document.documentElement.requestFullscreen().catch(()=>{});
 if(screen.orientation&&screen.orientation.lock)
  await screen.orientation.lock('landscape').catch(()=>{})}}catch(e){}if(!room.spinAt){alert('Quay vòng quay chọn người đi trước đã nhé!');return}
 await roomRef().update({status:'playing',startedAt:Date.now(),phase:'roll',pendingQ:0,players:room.players.map(p=>({...p,lastSeen:Date.now()}))})}



// ===== ÂM THANH (tự tạo bằng WebAudio, không cần file nhạc) =====
let AC=null,soundOn=true,musicTimer=null,noteI=0,lastStep=0,stepAlt=false,lastPhaseS='',lastQS=0,lastTurnS=-1;
function audio(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}
 if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f,t0,dur,type,vol,slide){if(!soundOn||!audio())return;
 const o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,AC.currentTime+t0);
 if(slide)o.frequency.exponentialRampToValueAtTime(slide,AC.currentTime+t0+dur);
 g.gain.setValueAtTime(vol||.15,AC.currentTime+t0);
 g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+t0+dur);
 o.connect(g).connect(AC.destination);o.start(AC.currentTime+t0);o.stop(AC.currentTime+t0+dur+.02)}
function noise(t0,dur,vol,freq){if(!soundOn||!audio())return;
 const len=AC.sampleRate*dur,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);
 for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
 const src=AC.createBufferSource();src.buffer=buf;
 const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=freq||800;
 const g=AC.createGain();g.gain.value=vol||.2;
 src.connect(f).connect(g).connect(AC.destination);src.start(AC.currentTime+t0)}
const sClick=()=>{tone(900,0,.07,'square',.06,500)};
const sStep=()=>{stepAlt=!stepAlt;noise(0,.09,.16,stepAlt?500:650);tone(stepAlt?95:85,0,.08,'sine',.10,55)};
const sDice=()=>{for(let i=0;i<9;i++)noise(i*.11,.05,.22,2500)};
const sQuestion=()=>{tone(660,0,.14,'sine',.16);tone(880,.13,.2,'sine',.16)};
const sRight=()=>{[523,659,784,1047].forEach((f,i)=>tone(f,i*.11,.24,'triangle',.18))};
const sWrong=()=>{tone(220,0,.3,'sawtooth',.10,150);tone(185,.16,.35,'sawtooth',.10,120)};
const sTurn=()=>{tone(784,0,.12,'triangle',.14);tone(1047,.11,.18,'triangle',.14)};
const sWin=()=>{[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,i*.16,.35,'triangle',.2));
 for(let i=0;i<5;i++)noise(.9+i*.12,.18,.08,4000)};
const MELODY=[523,587,659,784,659,587,523,587,659,659,587,587,523,587,659,784,880,784,659,587,523,0,587,0];
const BASS=[131,0,196,0,147,0,196,0,131,0,196,0,147,0,165,0];
function startMusic(){if(musicTimer||!soundOn)return;audio();
 musicTimer=setInterval(()=>{if(!soundOn)return;
  const n=MELODY[noteI%MELODY.length],b=BASS[noteI%BASS.length];
  if(n)tone(n,0,.26,'triangle',.055);if(b)tone(b,0,.3,'sine',.07);noteI++},300)}
function toggleSound(){soundOn=!soundOn;
 $('soundBtn').textContent=soundOn?'🔊 Âm thanh: Bật':'🔇 Âm thanh: Tắt';
 if(soundOn){audio();startMusic();sClick()}else{clearInterval(musicTimer);musicTimer=null}}
document.addEventListener('click',e=>{audio();startMusic();
 if(e.target.closest('button'))sClick()});

let scene,camera,renderer,pawns3d=[],camPos=null;
function W(p){return new THREE.Vector3((p[0]-50)/3.4,0,(p[1]-50)/3.4)}
function textSprite(txt,color,size){const c=document.createElement('canvas');c.width=256;c.height=96;
 const x=c.getContext('2d');x.font='900 52px Arial';x.textAlign='center';x.textBaseline='middle';
 x.shadowColor='#000';x.shadowBlur=7;x.fillStyle=color;x.fillText(txt,128,48);
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true}));
 sp.scale.set(size*2.4,size*.9,1);return sp}
function makeKid(color){const g=new THREE.Group();const mat=c=>new THREE.MeshPhongMaterial({color:c});
 const body=new THREE.Mesh(new THREE.CylinderGeometry(.30,.38,.75,14),mat(color));body.position.y=.95;body.castShadow=true;g.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.34,20,16),mat(0xffe0bd));head.position.y=1.62;g.add(head);
 const hat=new THREE.Mesh(new THREE.ConeGeometry(.42,.55,16),mat(color));hat.position.y=2.02;g.add(hat);
 const limb=(x,y,len,c)=>{const piv=new THREE.Group();piv.position.set(x,y,0);
  const m=new THREE.Mesh(new THREE.CylinderGeometry(.11,.10,len,10),mat(c));m.position.y=-len/2;piv.add(m);g.add(piv);return piv};
 g.userData.armL=limb(-.42,1.22,.62,0xffe0bd);g.userData.armR=limb(.42,1.22,.62,0xffe0bd);
 g.userData.legL=limb(-.17,.60,.60,0x334155);g.userData.legR=limb(.17,.60,.60,0x334155);
 const pack=new THREE.Mesh(new THREE.BoxGeometry(.45,.55,.22),mat(0xf59e0b));pack.position.set(0,1.02,-.36);g.add(pack);return g}
function init3D(){if(renderer)return;const b=$('board');
 const cfg=levelCfg(curLevel);scene=new THREE.Scene();scene.background=new THREE.Color(cfg.sky);scene.fog=new THREE.Fog(cfg.sky,26,55);
 camera=new THREE.PerspectiveCamera(55,16/10,.1,120);camPos=new THREE.Vector3(0,9,16);
 renderer=new THREE.WebGLRenderer({antialias:true});renderer.shadowMap.enabled=true;b.appendChild(renderer.domElement);
 const resize=()=>{const w=b.clientWidth,h=b.clientHeight;if(w&&h){renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()}};
 resize();addEventListener('resize',resize);setTimeout(resize,300);
 scene.add(new THREE.AmbientLight(0xffffff,.8));
 const sun=new THREE.DirectionalLight(0xfff2cc,.95);sun.position.set(10,18,7);sun.castShadow=true;scene.add(sun);
 const ground=new THREE.Mesh(new THREE.BoxGeometry(34,.5,34),new THREE.MeshLambertMaterial({color:cfg.ground}));
 ground.position.y=-.28;ground.receiveShadow=true;scene.add(ground);
 const colors=[0x2563eb,0xdb2777,0xf97316,0x7c3aed];
 ROUTES.forEach((r,ri)=>{
  for(let i=0;i<r.length-1;i++){const a=W(r[i]),c=W(r[i+1]),len=a.distanceTo(c),ang=Math.atan2(c.x-a.x,c.z-a.z);
   const seg=new THREE.Mesh(new THREE.BoxGeometry(1.7,.14,len+.4),new THREE.MeshLambertMaterial({color:cfg.path}));
   seg.position.copy(a).add(c).multiplyScalar(.5);seg.position.y=.03;seg.rotation.y=ang;scene.add(seg);
   [-1,1].forEach(side=>{const hedge=new THREE.Mesh(new THREE.BoxGeometry(.45,1.25,len+.3),new THREE.MeshLambertMaterial({color:cfg.hedge}));
    hedge.position.copy(seg.position).add(new THREE.Vector3(Math.cos(ang)*side*1.05,.6,-Math.sin(ang)*side*1.15));
    hedge.rotation.y=ang;hedge.castShadow=true;scene.add(hedge)})}
  r.forEach((pt,i)=>{if(i===r.length-1)return;const a=W(pt),isQ=QTILES.has(i);
   const cell=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.2,22),new THREE.MeshLambertMaterial({color:isQ?0xe11d48:i===0?colors[ri]:0xffffff}));
   cell.position.set(a.x,.16,a.z);scene.add(cell);
   const label=textSprite(isQ?'?':String(i),isQ?'#ffffff':'#1e3a8a',.55);
   label.position.set(a.x,isQ?1.5:.85,a.z);scene.add(label)})});
 [[50,10],[50,90],[6,50],[94,50],[50,28],[50,72]].forEach(t=>{const a=W(t);
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16,.22,1,8),new THREE.MeshLambertMaterial({color:0x713f12}));
  trunk.position.set(a.x,.5,a.z);scene.add(trunk);
  const top=new THREE.Mesh(new THREE.ConeGeometry(1,2.4,10),new THREE.MeshLambertMaterial({color:cfg.tree}));
  top.position.set(a.x,2.1,a.z);scene.add(top)});
 const shape=new THREE.Shape();
 for(let i=0;i<10;i++){const ang=i*Math.PI/5-Math.PI/2,rad=i%2?1.1:2.4,x=Math.cos(ang)*rad,y=Math.sin(ang)*rad;
  i?shape.lineTo(x,y):shape.moveTo(x,y)}
 shape.closePath();
 const star=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.5,bevelEnabled:true,bevelSize:.1,bevelThickness:.1}),
  new THREE.MeshPhongMaterial({color:0xfacc15,emissive:0x664d00}));
 star.position.set(0,2.4,-.25);star.name='star';scene.add(star);
 let last=performance.now();
 (function animate(t){requestAnimationFrame(animate);const dt=Math.min(.05,(t-last)/1000);last=t;
  const st=scene.getObjectByName('star');if(st){st.rotation.y=t*.001;st.position.y=2.4+Math.sin(t*.002)*.25}
  pawns3d.forEach(pw=>{const u=pw.userData;let walking=false;
   if(u.queue.length){const target=u.queue[0],dir=target.clone().sub(pw.position);dir.y=0;const dist=dir.length();
    if(dist<.12)u.queue.shift();else{walking=true;dir.normalize();
     pw.position.add(dir.multiplyScalar(Math.min(dist,dt*4.6)));
     const ta=Math.atan2(dir.x,dir.z);let d=ta-pw.rotation.y;
     while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;pw.rotation.y+=d*Math.min(1,dt*8)}}
   const sw=walking?Math.sin(t*.014+u.phase)*.85:0;
   u.armL.rotation.x=sw;u.armR.rotation.x=-sw;u.legL.rotation.x=-sw;u.legR.rotation.x=sw;
   pw.position.y=walking?Math.abs(Math.sin(t*.014+u.phase))*.14:0;
   if(walking&&room&&pawns3d[room.turn]===pw&&t-lastStep>300){lastStep=t;sStep()}});
  if(room&&pawns3d[room.turn]){const pw=pawns3d[room.turn];
   const fwd=new THREE.Vector3(Math.sin(pw.rotation.y),0,Math.cos(pw.rotation.y));
   camPos.lerp(pw.position.clone().add(fwd.clone().multiplyScalar(-6.5)).add(new THREE.Vector3(0,4.6,0)),Math.min(1,dt*2.4));
   camera.position.copy(camPos);
   camera.lookAt(pw.position.clone().add(fwd.multiplyScalar(3)).add(new THREE.Vector3(0,1.2,0)))}
  renderer.render(scene,camera)})(last)}
function buildBoard(){const lv=room.level||1;
 if(lv!==curLevel){setLevelRoutes(lv);$('board').innerHTML='';renderer=null;pawns3d=[]}
 init3D();const colors=[0x2563eb,0xdb2777,0xf97316,0x7c3aed];
 while(pawns3d.length<room.players.length){const i=pawns3d.length,kid=makeKid(colors[i]);
  kid.userData.queue=[];kid.userData.phase=i*1.7;kid.userData.pos=-1;scene.add(kid);pawns3d.push(kid)}
 room.players.forEach((p,i)=>{const pw=pawns3d[i];
  if(pw.userData.pos===-1){pw.position.copy(W(ROUTES[i][p.pos]));pw.userData.pos=p.pos;
   const short=p.name.trim().split(/\s+/).pop();
   const nm=textSprite(short,'#ffffff',.42);nm.position.y=2.5;pw.add(nm)}
  else if(p.pos!==pw.userData.pos){const from=pw.userData.pos,step=p.pos>from?1:-1;
   for(let k=from+step;step>0?k<=p.pos:k>=p.pos;k+=step)pw.userData.queue.push(W(ROUTES[i][k]));
   pw.userData.pos=p.pos}})}

function playersHtml(){return '<div style="font-weight:900;margin:4px 0">🌀 Mê cung Level '+(room.level||1)+' · '+QTILES.size+' chướng ngại vật ?</div>'+
 room.players.map((p,i)=>`<div class="player ${room.status==='playing'&&room.turn===i?'turn':''}">${AVATARS[i]} <b>${p.name}</b> · Ô ${p.pos}/${PATH.length-1} · ⭐${p.points||0} điểm · ✅${p.correct} ❌${p.wrong}${p.cups?' · 🏆'+p.cups+' cúp':''}${p.left?' · 🚪Bỏ cuộc':''}</div>`).join('')}
function nextActive(players,from){for(let k=1;k<=players.length;k++){const i=(from+k)%players.length;
 if(!players[i].left&&!players[i].finished)return i}return from}
setInterval(async()=>{if(!room||!me||room.status==='finished')return;
 try{await db.runTransaction(async tx=>{const ref=roomRef(),snap=await tx.get(ref);if(!snap.exists)return;
  const r=snap.data();if(r.status==='finished')return;
  const players=r.players.map(p=>({...p}));let changed=false;
  players.forEach(p=>{if(p.id===me.id){p.lastSeen=Date.now();changed=true}
   else if(r.status==='playing'&&Date.now()-(r.startedAt||0)>30000&&p.lastSeen&&Date.now()-p.lastSeen>25000&&!p.left){p.left=true;changed=true}});
  if(!changed)return;
  tx.update(ref,recalcAfterLeave(r,players))})}catch(e){}},5000);
setInterval(()=>{const b=$('unstickBtn');if(!b)return;
 b.classList.toggle('hidden',!(room&&room.status==='playing'&&(room.phase==='dice'||room.phase==='moving')&&Date.now()-(room.moveAt||0)>10000))},1000);
function myTurn(){return room.players[room.turn]&&room.players[room.turn].id===me.id}
function render(){if(!room)return;
 if(room.status==='waiting'){show('wait');$('roomCode').textContent=roomCode;
  $('waitPlayers').innerHTML=playersHtml();
  $('waitMsg').textContent='Đã có '+room.players.length+'/'+room.capacity+' người';
  try{renderWheel()}catch(e){console.log(e)}
  if(room.hostId===me.id&&room.players.length<2)$('waitMsg').textContent+=' — chờ bạn vào rồi bấm Bắt đầu';
  return}
 if(room.status==='finished'){if(lastPhaseS!=='finished'){lastPhaseS='finished';sWin()}show('finish');
  $('finInfo').innerHTML='<p>Người thắng: <b>'+room.winner+'</b></p>'+playersHtml();
  saveMyResult();return}
 show('play');$('sideRoom').textContent=roomCode;$('players').innerHTML=playersHtml();
 try{buildBoard()}catch(e){console.log('board',e)}
 try{spinDice(room.dice||0)}catch(e){}
 scheduleAdvance();
 const cur=room.players[room.turn];
 $('turnTxt').textContent=room.phase==='levelDone'?'🏆 Đã có người đoạt cúp vòng '+(room.level||1)+'! Tất cả sang vòng '+((room.level||1)+1)+' đua tiếp với câu hỏi còn lại...':myTurn()?(room.phase==='question'?'❓ Trả lời câu hỏi nhé!':room.phase==='dice'?'🎲 Xúc xắc đang quay...':room.phase==='moving'?'🚶 Đang bước đi...':'👉 Đến lượt của em!')
 :'⏳ '+cur.name+(room.phase==='question'?' đang trả lời câu hỏi':room.phase==='dice'?' đang quay xúc xắc':room.phase==='moving'?' đang bước đi':' sắp tung xúc xắc');
 if(room.phase==='roll'&&myTurn()&&lastTurnS!==room.turn+room.level*10){lastTurnS=room.turn+room.level*10;sTurn()}
 if(room.phase!==lastPhaseS){if(room.phase==='levelDone')sWin();lastPhaseS=room.phase}
 $('rollBtn').disabled=!(myTurn()&&room.phase==='roll');
 $('rollBtn').textContent=myTurn()&&room.phase==='roll'?'🎲 Tung xúc xắc':'⏳ Chờ bạn...';
 if(room.phase==='question'){if(lastQS!==room.qIndex){lastQS=room.qIndex;try{sQuestion()}catch(e){}}try{showQuestion()}catch(e){$('question').classList.remove('hidden');$('qText').textContent='❓ Câu hỏi đang tải...'}}else{$('question').classList.add('hidden');lastQShown=''}}
async function roll(){if(!myTurn()||room.phase!=='roll')return;
 const d=1+Math.floor(Math.random()*6);lastDice=0;spinDice(d);sDice();
 await db.runTransaction(async tx=>{const ref=roomRef(),r=(await tx.get(ref)).data();
  if(r.status!=='playing'||r.phase!=='roll'||r.players[r.turn].id!==me.id)return;
  tx.update(ref,{dice:d,pendingDice:d,phase:'dice',moveAt:Date.now()})});
 setTimeout(advanceDice,950)}
async function advanceDice(){if(!room||room.phase!=='dice')return;
 try{await db.runTransaction(async tx=>{const ref=roomRef(),r=(await tx.get(ref)).data();
  if(r.status!=='playing'||r.phase!=='dice')return;
  if(!forceFlag&&r.players[r.turn].id!==me.id&&Date.now()-(r.moveAt||0)<5000)return;forceFlag=false;
  const players=r.players.map(p=>({...p}));const p=players[r.turn];const from=p.pos;
  p.pos=Math.min(PATH.length-1,p.pos+(r.pendingDice||0));
  let crossed=0;for(let k=from+1;k<=p.pos;k++)if(QTILES.has(k))crossed++;
  tx.update(ref,{players,phase:'moving',answeredMove:false,pendingQ:crossed?1:0,moveAt:Date.now()})});
 if(myTurn())setTimeout(advanceAfterMove,350+(room.pendingDice||3)*480)}catch(e){}}
function scheduleAdvance(){if(!room)return;
 const key=room.phase+'|'+(room.moveAt||0)+'|'+(room.levelDoneAt||0);
 if(key===scheduledKey)return;scheduledKey=key;clearTimeout(advanceTimer);
 if(room.phase==='dice')advanceTimer=setTimeout(advanceDice,myTurn()?950:3000);
 else if(room.phase==='moving')advanceTimer=setTimeout(advanceAfterMove,myTurn()?3200:6000);
 else if(room.phase==='levelDone')advanceTimer=setTimeout(nextLevel,4500)}
async function advanceAfterMove(){if(!room||room.phase!=='moving')return;
 try{await db.runTransaction(async tx=>{const ref=roomRef(),r=(await tx.get(ref)).data();
  if(r.status!=='playing'||r.phase!=='moving')return;
  if(!forceFlag&&r.players[r.turn].id!==me.id&&Date.now()-(r.moveAt||0)<5000)return;forceFlag=false;
  const players=r.players.map(p=>({...p}));const p=players[r.turn];let upd={players};
  if(p.pos>=PATH.length-1&&!p.finished){p.finished=true;
   p.rank=1;p.cups=(p.cups||0)+1}
  const ranked=players.filter(x=>x.rank).length;
  const active=players.filter(x=>!x.left&&!x.finished).length;
  const target=1; // 1 người đoạt cúp là khép vòng, còn lại sang vòng sau
  if(ranked>=target||active===0){upd.phase='levelDone';upd.levelDoneAt=Date.now();upd.pendingQ=0}
  else if((r.pendingQ||0)>0&&!p.finished){upd.phase='question';upd.qIndex=(r.qIndex||0)+1}
  else{upd.phase='roll';upd.turn=nextActive(players,r.turn);upd.pendingQ=0}
  tx.update(ref,upd)})}catch(e){}}
async function nextLevel(){if(!room||room.phase!=='levelDone')return;
 const totalQ=(game&&game.set&&game.set.questions)?game.set.questions.length:0;
 try{await db.runTransaction(async tx=>{const ref=roomRef(),r=(await tx.get(ref)).data();
  if(r.status!=='playing'||r.phase!=='levelDone')return;
  if(Date.now()-(r.levelDoneAt||0)<4000)return;
  const players=r.players.map(p=>({...p}));
  if(players.every(p=>p.left)||(totalQ&&(r.qIndex||0)>=totalQ)){
   const best=[...players].sort((a,b)=>((b.points||0)-(a.points||0))||((b.cups||0)-(a.cups||0)))[0];
   tx.update(ref,{players,status:'finished',phase:'done',
    winner:best?best.name+' (⭐'+(best.points||0)+' điểm, 🏆'+(best.cups||0)+' cúp, ✅'+best.correct+' câu đúng)':''});return}
  players.forEach(p=>{p.pos=0;p.finished=false;p.rank=0});
  const first=players.findIndex(p=>!p.left);
  tx.update(ref,{players,level:(r.level||1)+1,turn:first<0?0:first,phase:'roll',dice:0,pendingQ:0})})}catch(e){}}
function getQuestion(){const qs=game.set.questions;let q=qs[Math.max(0,Math.min(room.qIndex-1,qs.length-1))]||qs[0];
 q=normalizeQ(JSON.parse(JSON.stringify(q)));
 q.type=q.type||'single';
 if(!q.options)q.options=[q.a,q.b,q.c,q.d].filter(x=>x!=null);
 if(!(q.correctIndexes&&q.correctIndexes.length)&&q.correctIndex!=null)
  q.correctIndexes=[Number(q.correctIndex)];
 if(q.correctIndexes)q.correctIndexes=q.correctIndexes.map(Number);
 if(q.type==='single'&&(q.options||[]).length<4){
  const pool=[...new Set(qs.flatMap(x=>x.options||[]))];
  const extra=shuffle(pool.filter(o=>!q.options.includes(o)));
  while(q.options.length<4&&extra.length)q.options.push(extra.pop())}
 return q}
function showQuestion(){const key=room.qIndex+'|'+room.turn+'|'+room.level;
 if(key===lastQShown)return;lastQShown=key;
 curQ=getQuestion();picked=[];
 $('question').classList.remove('hidden');$('qFb').textContent='';
 const mine=myTurn();
 if(!mine){$('qText').innerHTML='⏳ '+room.players[room.turn].name+' đang trả lời câu hỏi...';
  $('qAns').innerHTML='<p style="text-align:center;font-size:22px;font-weight:800">Chờ bạn trả lời xong nhé!</p>';
  $('fillIn').classList.add('hidden');$('fillBtn').classList.add('hidden');$('multiBtn').classList.add('hidden');return}
 $('qText').innerHTML='❓ '+curQ.question;
 $('fillIn').classList.toggle('hidden',curQ.type!=='fill');
 $('fillBtn').classList.toggle('hidden',curQ.type!=='fill');
 $('multiBtn').classList.toggle('hidden',curQ.type!=='multiple');
 $('qAns').innerHTML=curQ.type==='fill'?'':(curQ.options||[]).map((o,i)=>
  `<button class="ans" onclick="pick(${i},this)"><b>${'ABCDEF'[i]}.</b> ${o}</button>`).join('');
 if(window.MathJax)MathJax.typesetPromise()}
function pick(i,btn){if(!myTurn())return;
 if(curQ.type==='multiple'){btn.classList.toggle('sel');
  picked=picked.includes(i)?picked.filter(x=>x!==i):[...picked,i];return}
 if(curQ.type==='order'){if(picked.includes(i))return;picked.push(i);btn.classList.add('sel');
  if(picked.length===curQ.options.length)
   judge(picked.map(x=>curQ.options[x]).join('|')===(curQ.correctOrder||curQ.options).join('|'));
  return}
 judge((curQ.correctIndexes||[]).includes(i))}
function answerMulti(){judge(picked.length===(curQ.correctIndexes||[]).length&&curQ.correctIndexes.every(x=>picked.includes(x)))}
function normA(t){return String(t==null?'':t).trim().toLowerCase().replace(/\s+/g,'').replace(',','.')}
function answerFill(){const v=$('fillIn').value;if(!v.trim())return;
 judge((curQ.options||[]).some(o=>normA(o)===normA(v)||parseFloat(normA(o))===parseFloat(normA(v))))}
async function judge(ok){if(!myTurn()||room.phase!=='question')return;
 if(ok)sRight();else sWrong();
 $('qFb').innerHTML=ok?'<span class="ok">🎉 Đúng! Đi thêm 2 ô</span>':'<span class="err">❌ Chưa đúng, lùi 1 ô</span>';
 document.querySelectorAll('.ans').forEach(b=>b.disabled=true);
 setTimeout(async()=>{await db.runTransaction(async tx=>{const ref=roomRef(),r=(await tx.get(ref)).data();
   if(r.phase!=='question'||r.players[r.turn].id!==me.id)return;
   const players=r.players.map(p=>({...p}));const p=players[r.turn];
   const fromPos=p.pos;
   if(ok){p.correct++;p.points=(p.points||0)+10;p.pos=Math.min(PATH.length-1,p.pos+2)}else{p.wrong++;p.pos=Math.max(0,p.pos-1)}
   let bonusQ=0; // đi thêm nhờ đúng không hỏi tiếp, hết lượt là chuyển người
   const leftQ=Math.max(0,(r.pendingQ||1)-1)+bonusQ;
   let upd={players,pendingQ:leftQ,moveAt:Date.now()};
   // Tra loi xong la het luot: chuyen ngay nguoi ke tiep theo vong tron
   upd.pendingQ=0;
   if(p.pos>=PATH.length-1){upd.phase='moving'}
   else{upd.phase='roll';upd.turn=nextActive(players,r.turn)}
   tx.update(ref,upd)});setTimeout(advanceAfterMove,2200)},1400)}
async function saveMyResult(){if(saved)return;saved=true;
 const p=room.players.find(x=>x.id===me.id);if(!p)return;
 const seconds=room.startedAt?Math.round((Date.now()-room.startedAt)/1000):0;
 const result={name:p.name,className:p.className,game:'Mê Cung Sao Vàng',setName:game.set.name,
  score:p.correct*10-p.wrong*2+(room.winner===p.name?50:0),correct:p.correct,total:p.correct+p.wrong,seconds,at:Date.now()};
 try{const ref=db.collection('teacherData').doc(game.username);
  const cur=(await ref.get()).data();cur.results=cur.results||[];cur.results.push(result);await ref.set(cur)}catch(e){}}
(function(){const q=new URLSearchParams(location.search);
 if(q.get('home')){localStorage.removeItem('gameCode');show('join');return}
 const c=(q.get('code')||'').toUpperCase();
 if(c){$('code').value=c;joinGame()}})();

setInterval(()=>{if(!room||room.status!=='playing')return;
 if(['dice','moving'].includes(room.phase)&&Date.now()-(room.moveAt||0)>12000){
  forceFlag=true;scheduledKey='';
  if(room.phase==='dice')advanceDice();else advanceAfterMove()}
 if(room.phase==='levelDone'&&Date.now()-(room.levelDoneAt||0)>9000)nextLevel()},4000);
