
// Isometric space maze hero
const cv=document.getElementById('mazeHero'),x=cv.getContext('2d');let t=0;
let seed=7;const rnd=()=>{seed=(seed*9301+49297)%233280;return seed/233280};
const H=[];for(let i=0;i<12;i++){H.push([]);for(let j=0;j<12;j++)H[i].push(rnd()<.42?1+Math.floor(rnd()*3):0)}
const stars=Array.from({length:140},()=>[rnd()*920,rnd()*560,rnd()*2+0.5]);
function iso(i,j,h){return[460+(i-j)*30,120+(i+j)*15-h*22]}
function block(i,j,h){const[a,b]=iso(i,j,h),w=30,d=15,hh=h*22;
 const top=[[a,b-d],[a+w,b],[a,b+d],[a-w,b]];
 const poly=(pts,c)=>{x.beginPath();pts.forEach((p,k)=>k?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fillStyle=c;x.fill();x.strokeStyle='#0006';x.stroke()};
 poly([[a-w,b],[a,b+d],[a,b+d+hh],[a-w,b+hh]],'#4b5563');
 poly([[a+w,b],[a,b+d],[a,b+d+hh],[a+w,b+hh]],'#374151');
 poly(top,'#9ca3af');
 if((i*7+j*13)%17===0){x.fillStyle='#f59e0b';x.beginPath();x.ellipse(a,b,12,6,0,0,7);x.fill()}}
function robot(i,j,c,name,bob){const[a,b]=iso(i,j,1);const y=b-26+Math.sin(t*.06+bob)*4;
 x.fillStyle='#0008';x.beginPath();x.ellipse(a,b,16,6,0,0,7);x.fill();
 x.fillStyle=c;x.beginPath();x.arc(a,y,17,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=2;x.stroke();
 x.fillStyle='#111827';x.beginPath();x.arc(a-6,y-2,3,0,7);x.arc(a+6,y-2,3,0,7);x.fill();
 x.strokeStyle='#111827';x.beginPath();x.arc(a,y+3,7,.2,Math.PI-.2);x.stroke();
 x.fillStyle='rgba(0,0,0,.55)';const w=x.measureText(name).width+22;
 x.beginPath();x.roundRect(a-w/2,y-46,w,22,8);x.fill();
 x.fillStyle='#fff';x.font='700 13px Arial';x.textAlign='center';x.fillText(name,a,y-31)}
function draw(){t++;const g=x.createRadialGradient(760,120,40,460,280,700);
 g.addColorStop(0,'#991b1b');g.addColorStop(1,'#2a0505');x.fillStyle=g;x.fillRect(0,0,920,560);
 stars.forEach(s=>{x.fillStyle='rgba(250,204,21,'+(.4+.6*Math.abs(Math.sin(t*.03+s[0])))+')';x.beginPath();x.arc(s[0],s[1],s[2],0,7);x.fill()});
 // planet
 x.fillStyle='#fb923c';x.beginPath();x.arc(790,150,52,0,7);x.fill();
 x.strokeStyle='#fdba74';x.lineWidth=7;x.beginPath();x.ellipse(790,158,92,20,-.25,0,7);x.stroke();
 for(let s=0;s<23;s++)for(let i=0;i<12;i++){const j=s-i;if(j>=0&&j<12&&H[i][j])block(i,j,H[i][j])}
 // golden star center
 const[a,b]=iso(5.5,5.5,1);const pulse=1+Math.sin(t*.08)*.12;
 x.save();x.translate(a,b-34);x.scale(pulse,pulse);x.fillStyle='#facc15';x.shadowColor='#facc15';x.shadowBlur=34;
 x.beginPath();for(let k=0;k<10;k++){const ang=k*Math.PI/5-Math.PI/2,r=k%2?16:38;
  k?x.lineTo(Math.cos(ang)*r,Math.sin(ang)*r):x.moveTo(Math.cos(ang)*r,Math.sin(ang)*r)}x.closePath();x.fill();x.restore();
 robot(8,3,'#f9a8d4','Robot Hồng',0);robot(4,7,'#c4b5fd','Robot Tím',2);robot(7,8,'#93c5fd','Robot Xanh',4);
 requestAnimationFrame(draw)}
draw();
