import {gameNames,openGame} from './games.mjs';
import {room} from './adapter.mjs';
const $=s=>document.querySelector(s),say=$('#say'),mat=$('#mat'),menu=$('#menu'),actions=$('#actions'),picture=$('#pet');
const names=['松团的小窝','睡觉','吃东西','洗澡整理','自主玩耍','布置房间','窗边观察','玩具角','储物角'];
const labels=[[],['铺好小被'],['放梨片','放烤栗'],['轻轻梳毛'],['摆好玩具'],['垫子移到左边','垫子移到右边'],['合上窗帘','掀开窗帘'],['递布兔','递线球'],['整理抽屉','合成布球']];
const cues=['','松团把鼻尖埋进垫子，梦里轻轻动了动爪。','松团挑了窗边，伸长身子入睡。','松团捧起梨片，小口尝了尝。','松团抱住栗子，仔细啃了一圈。','松团闻了闻，把这一份留在碗里。','松团把下巴靠过来，让你梳顺耳边的毛。','松团往后缩了缩，想歇一会。','松团追着线球，绕了半圈。','松团自己挑了布兔，把它拢到胸前。','松团贴近窗，望着树梢的阳光。','松团贴近窗，看雨珠滑下来。','松团留在帘后，安静地听。','松团停了停，伸爪试探玩具。','松团接过玩具，推回来邀你一起玩。','松团转过身去，想先自己待会儿。','松团托起新布球，放进收藏格。','松团把带回家的松果轻轻推来。','松团跟着你，把收藏重新排好。'];
const poses=[[32,9,0],[10,8,-14],[62,10,12],[42,13,-6],[53,13,9],[18,12,-9],[34,14,-7],[9,16,5],[61,20,-12],[22,11,8],[57,32,-8],[61,29,8],[8,8,-5],[29,15,-10],[54,18,12],[13,12,-12],[62,16,0],[46,12,9],[50,13,0]];
const icons=['','','','🍐','🌰','🥣','🪮','','🧶','🐇','☀','☂','','','🧶','','🧶','🌲','🧺'];
const trips=[
 {name:'花园',choices:['在花丛旁观察','轻轻靠近蝴蝶'],hint:'花间有一对白蝶。你想在哪里停下？',pre:['松团伏在草叶旁，安静看着翅膀。','松团踮起脚，沿着花影靠近。'],finish:'陪它看一会儿'},
 {name:'林间小路',choices:['走热闹的近路','走安静的长路'],hint:'两条路都通向落着松果的老松树。',pre:['松团小跑着穿过沙沙响的松枝。','松团贴着树影慢慢走，停下来嗅嗅松针。'],finish:'带松果回小窝'},
 {name:'小溪',choices:['去芦苇岸','去浅石滩'],hint:'芦苇在水上投下影子，浅滩边有几块圆石。',pre:['松团在芦苇后坐下，望着水纹。','松团蹲在浅水旁，凑近看水底。'],finish:'看清脚边'},
 {name:'雨天街道',choices:['先在屋檐避雨','沿小路慢慢回家'],hint:'雨点落下来，屋檐和回家的小路都在前面。',pre:['松团抖抖耳尖，钻进屋檐下。','松团绕开水洼，慢慢踏过湿漉漉的路。'],finish:'回小窝歇歇'}
];
names.push(...trips.map(t=>t.name),...gameNames);
let closeGame=null;
cues.push('松团停在花丛外，目送蝴蝶。','松团认出了花间的白蝶，又向前挪了一步。','松团抱紧松果，小跑回家。','松团把松果夹在爪间，慢慢走回家。','水草轻晃，松团看了一会儿水纹。','松团摸到一颗圆石，记进了收藏。','松团跟着滚动的松果，小跑着把它推向你。','松团钻进安静的角落，抖干淋湿的绒毛。','松团爬上窗台，侧耳听屋外的雨声。');
poses.push([20,9,-4],[53,17,-9],[61,14,7],[37,9,-4],[20,8,0],[61,6,-12],[52,9,10],[7,7,-13],[59,30,8]);
icons.push('🦋','🦋','','','〰','🪨','','','☂');
let route=null,observed=false;
function routeView(){
 const trip=trips[scene-9];say.textContent=observed?cues[model.field(5)]:(route===null?trip.hint:trip.pre[route]);
 if(route===null){trip.choices.forEach((label,i)=>button(actions,label,()=>{route=i;render();},i===0));}
 else if(!observed)button(actions,trip.finish,()=>completeTrip(),true);
 button(actions,'回小窝',()=>enter(0));
 if(route!==null && !observed){
   const near=route===1;picture.style.setProperty('--x',near?'55%':'17%');picture.style.setProperty('--y',scene===12&&!near?'16%':'9%');gesture(near?8:6);
 }
}
async function completeTrip(){
 if(busy||route===null)return;
 busy=true;
 try{
   const result=await model.act(scene,route);
   if(!result)throw Error('invalid');
   if(scene===10||scene===12){enter(5);show(model.idle());}
   else{observed=true;render();show(result);}
 }catch{say.textContent='这一步未保存，可以重试或回小窝。';}finally{busy=false;}
}

let model,scene=0,draft=null,busy=false,timer,mode='home';
function gesture(reply){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 for(const a of picture.getAnimations())if(a.id==='pet-gesture')a.cancel();
 const mid=reply===1||reply===2?{scale:'1.04 .92',translate:'0 3px'}:
   reply===8||reply===14?{rotate:'-9deg',translate:'-19px -9px'}:
   [5,7,12,15].includes(reply)?{translate:'-10px 3px',rotate:'-4deg'}:
   [10,11].includes(reply)?{translate:'4px -7px',rotate:'6deg'}:{translate:'0 -4px',rotate:'4deg'};
 picture.animate([{translate:'0 0',rotate:'0deg',scale:'1'},mid,{translate:'0 0',rotate:'0deg',scale:'1'}],
  {id:'pet-gesture',duration:[1,2].includes(reply)?1200:630,iterations:2,easing:'ease-in-out'});
}
function show(reply,phrase){gesture(reply);const [x,y,r]=poses[reply];picture.style.setProperty('--x',x+'%');picture.style.setProperty('--y',y+'%');picture.style.setProperty('--r',r+'deg');picture.dataset.pose=reply;const prop=$('#prop');prop.replaceChildren();prop.classList.toggle('pushing',reply===17||reply===25);
 if(reply===17||reply===25){const cone=new Image();cone.src='/cone.svg';cone.alt='松果';prop.append(cone);
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)prop.animate([{translate:'-30px 0',rotate:'-22deg'},{translate:'10px 0',rotate:'20deg'},{translate:'0 0',rotate:'0deg'}],{duration:1000});}
 else prop.textContent=icons[reply];say.textContent=phrase||cues[reply];}
function button(parent,label,fn,primary=false){const b=document.createElement('button');b.textContent=label;if(primary)b.className='primary';b.onclick=()=>{if(!busy)fn();};parent.append(b);}
function schedule(){clearTimeout(timer);if(mode==='home'||scene===4)timer=setTimeout(()=>{if(document.hidden||busy)return;say.dataset.autonomous='1';show(scene===4?(model.idle()===8||model.idle()===14?8:9):model.idle());},3500);}
function position(){mat.classList.toggle('right',Boolean(draft??model.field(0)));}
let generations=0;
function render(){
 const book=$('#book');book.hidden=mode!=='home'||!generations;if(!book.hidden)book.querySelector('p').textContent='已保存 '+generations+' 只成年松团的经历。';
 $('#room').dataset.scene=String(scene);$('#room').dataset.route=route===null?'':String(route);
 actions.replaceChildren();menu.replaceChildren();menu.hidden=mode!=='menu';position();$('#room h1').textContent=mode==='menu'?'小窝里的角落':names[scene];delete say.dataset.autonomous;
 if(!scene && mode==='home' && model.life(0))$('#room h1').textContent=names[0]+' · '+['蛋','幼年','童年','少年','成年'][model.life(0)];
 const floorLink=!scene && mode==='home' && model.life(0) && !model.life(1);mat.tabIndex=floorLink?0:-1;if(floorLink){mat.setAttribute('role','button');mat.setAttribute('aria-label','去游戏地垫');}else{mat.removeAttribute('role');mat.removeAttribute('aria-label');}
 if(mode==='menu'){say.textContent='想和松团去哪儿？';const groups=[['小窝物件',1,8],['门外小路',9,12],['游戏地垫',13,18]];
 for(const [label,lo,hi] of groups){const d=document.createElement('details');d.name='places';const s=document.createElement('summary');s.textContent=label;d.append(s);for(let id=lo;id<=hi;id++)button(d,names[id],()=>enter(id));menu.append(d);}
button(actions,'回小窝',()=>enter(0));}
 else if(!scene && (!model.life(0)||model.life(1))){say.textContent=model.life(1)?'这只松团的经历已收入成长册。':'蛋壳里有什么在轻轻动。';button(actions,model.life(1)?'迎接下一枚蛋':'轻触蛋壳',()=>lifeChange(model.life(1)?model.next:model.hatch),true);}
 else if(!scene){show(model.idle());button(actions,'陪陪松团',()=>enter(3),true);button(actions,'看看小窝',()=>{mode='menu';render();});}
 else if(scene>=13){closeGame=openGame(scene,model,$('#room'),actions,say,()=>enter(0));}
 else if(scene>=9){routeView();}
 else{if(scene===5 && draft===null && model.field(4)){show(model.idle());}
 say.textContent=scene===5?'拖动软垫，或点选位置，再保存。':scene===8?inventory():'松团等着看你会做什么。';
 labels[scene].forEach((label,i)=>button(actions,label,()=>scene===5?preview(i):perform(i),i===0));
 if(scene===5 && draft!==null)button(actions,'保存摆放',()=>perform(draft),true);
 button(actions,scene===5&&draft!==null?'取消摆放':'回小窝',()=>enter(0));}
 if(!scene && mode==='home' && model.life(0)===4 && !model.life(1))button(actions,'保存成长册',()=>{if(confirm('将这只松团的经历收入成长册？'))lifeChange(model.seal);});
 if(model.life(0)&&!model.life(1))schedule();
}
function inventory(){const finds=[model.field(9)?'橡果帽':'',model.field(4)&1?'松果':'',model.field(7)?'圆石':''].filter(Boolean);return (finds.length?'野外收藏：'+finds.join('、')+'。 ':'')+(model.field(10)?'一起搭过的小屋。 ':'')+(model.field(3)?'右格 · ':'左格 · ')+(model.field(2)?'图鉴：布片、棉絮、布球。材料已用完。':'图鉴：布片、棉絮。可合成一个布球。');}
async function lifeChange(fn){if(busy)return;busy=true;try{await fn();generations=await model.archiveCount();enter(0);}catch{say.textContent='没有保存，原记录已保留。';}finally{busy=false;}}
function enter(n){clearTimeout(timer);if(closeGame){closeGame();closeGame=null;}route=null;observed=false;$('#prop').replaceChildren();scene=n;draft=null;mode=n?'scene':'home';render();}
function preview(i){draft=i;render();}
async function perform(i){if(busy)return;busy=true;clearTimeout(timer);try{const reply=await model.act(scene,i);
 if(!reply){say.textContent='布球已经收好，材料没有变化。';return;}
 if(scene===5){draft=null;render();}show(reply,scene===8?cues[reply]+' '+inventory():undefined);schedule();
 }catch{say.textContent='这一步未保存，请重新打开小窝。';}finally{busy=false;}}
function floorGames(){if(mat.tabIndex===0){mode='menu';render();menu.lastElementChild.open=true;menu.lastElementChild.querySelector('summary').focus();}}
 mat.onclick=floorGames;mat.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();floorGames();}};
let drag=null;
mat.onpointerdown=e=>{if(scene===5&&!busy){drag=e.pointerId;mat.setPointerCapture(drag);}};
mat.onpointermove=e=>{if(e.pointerId===drag){draft=Number(e.clientX>$('#room').getBoundingClientRect().left+$('#room').clientWidth/2);position();}};
mat.onpointerup=e=>{if(e.pointerId===drag){drag=null;preview(Number(e.clientX>$('#room').getBoundingClientRect().left+$('#room').clientWidth/2));}};
mat.onpointercancel=()=>{drag=null;draft=null;render();};
$('#room').onpointerup=e=>{if(scene===3 && e.target!==mat)perform(0);};
document.onvisibilitychange=()=>{if(document.hidden)clearTimeout(timer);else if(model)schedule();};
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
try{model=await room();generations=await model.archiveCount();render();}catch(e){say.textContent='无法打开小窝：'+e.message;}