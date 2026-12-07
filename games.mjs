export const gameNames=['平衡木','寻宝','接球','搭积木','躲猫猫','节奏游戏'];
const instructions=['点左右两端，帮松团站稳。也可以拨动倾斜条。','跟着脚印，找找橡果帽藏在哪里。','球落到虚线圈时，把篮子滑过去。','从左边拿起积木，放进右边同形的轮廓。','哪片叶幕后面露出了耳尖？','圆环亮起时轻拍三下，松团会和你一起打拍子。'];
const endings=['站稳啦！松团把小木珠推回梁中央。','松团把橡果帽登记进收藏。','接住啦！球稳稳落进了篮子。','你们一起搭起一座小屋。','松团探出头来，下次想换个地方。','三个拍子落在一起，松团点了点头。'];
export function openGame(scene,m,room,actions,say,onLeave){
 if(!m.begin(scene))throw Error('这一轮未能开始');
 const c=document.createElement('canvas');c.id='playfield';c.width=640;c.height=320;c.tabIndex=0;
 c.setAttribute('aria-label',gameNames[scene-13]+'游戏区');room.append(c);
 const g=c.getContext('2d'),start=performance.now(),pet=room.querySelector('#pet'),endText=endings[scene-13];
 let active=true,saving=false,done=false,drag=null,frame=0,ctx=null,tone=false,lastBeat=-1,basket=0;
 let selected=false;
 const elapsed=()=>Math.max(0,Math.floor(performance.now()-start));
 const target=m.round(1),willing=!!m.round(5);
 const clue={13:'木珠偏',14:'脚印朝',15:'球落在',17:'耳尖露在'}[scene];
 if(clue)c.setAttribute('aria-label',gameNames[scene-13]+'，'+clue+(target?'右':'左')+'边');
 const controls=[];
 function btn(text,fn,parent=actions){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;parent.append(b);return b;}
 function colorFill(color){g.fillStyle=color;}
 function disc(x,y,r,color){colorFill(color);g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();}
 function tile(x,y,w,h,color){colorFill(color);g.fillRect(x,y,w,h);}
 function line(x,y,X,Y,w=4,col='#705946'){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();}
 function label(s,x,y,size=24){g.fillStyle='#403c32';g.font=size+'px system-ui';g.textAlign='center';g.fillText(s,x,y);}
 function face(x,y,w){if(pet.complete&&pet.naturalWidth)g.drawImage(pet,x-w/2,y-w*.85,w,w*.9);}
 function block(x,y,i,solid){g.fillStyle=solid?['#9bad81','#e3a96c','#a8bacb'][i]:'#fffaf0';g.strokeStyle='#795f4e';g.lineWidth=3;g.beginPath();
   if(i===2){g.moveTo(x-32,y+16);g.lineTo(x,y-23);g.lineTo(x+32,y+16);g.closePath();}else g.rect(x-28,y-15,56,30);
   g.fill();g.stroke();}
 function draw(){
   const ms=elapsed(),phase=ms%800,progress=done?3:m.round(2);
   g.clearRect(0,0,640,320);
   if(scene===13){
    const lean=done?0:m.round(3)-3;line(90,185-lean*12,550,185+lean*12,16,'#a77853');
    line(320,193,320,245,15,'#735c4b');disc(320+lean*64,168+lean*lean*3,16,'#d7a34f');
    face(320,176,98);label('◀',85,260);label('▶',550,260);
   }else if(scene===14||scene===17){
    for(let i=0;i<2;i++){const x=i?470:170;
     if(i===target && scene===17)face(x,done?168:205,130);
     if(scene===14 && i===target){for(let j=0;j<3;j++)disc(325+(x-325)*(j+1)/4,262-j*14,8+j,'#b48a65');}
     if(!(done&&i===target)){disc(x,191,62,i?'#8d9c70':'#bab085');disc(x+43,207,43,'#a5ac80');line(x-36,218,x+32,164,3,'#62754e');}
     else if(scene===14){disc(x,197,28,'#b3844e');line(x-28,186,x+28,186,10,'#755534');}
    }
    if(scene===14)face(willing&&m.round(2)?(target?440:210):320,268,80);
   }else if(scene===15){
    const x=target?475:165,y=done?230:48+(ms%1800)/1800*226;
    g.setLineDash([9,8]);g.strokeStyle='#789278';g.lineWidth=4;g.beginPath();g.arc(x,213,40,0,7);g.stroke();g.setLineDash([]);
    disc(x,y,22,'#d38368');line(basket-40,257,basket+40,257,19,'#97754c');
    face(willing?(done?x+58:320):60,250,willing?88:68);
   }else if(scene===16){
    if(done){
      line(96,238,528,238,3,'#a7ac85');
      g.save();g.translate(397,235);g.scale(1.65,1.65);
      block(0,-15,0,true);block(0,-45,1,true);block(0,-76,2,true);
      tile(-7,-22,14,22,'#8c6b4f');tile(-13,-48,9,9,'#fff2c4');g.restore();
      face(willing?301:240,238,140);
    }else{
      for(let i=0;i<3;i++){const y=248-i*70;block(174,y,i,progress<=i);block(460,y,i,progress>i);}
      if(drag)block(drag.x,drag.y,drag.piece,true);
      face(314,190,85);
    }
   }else{
    const lit=phase<=280&&!done;disc(320,153,lit?89:72,lit?'#e3b75a':'#b9c9ac');disc(320,153,54,'#fff4d3');
    face(320,lit?162:174,94);
    for(let i=0;i<3;i++)disc(280+i*40,281,11,i<progress?'#3d7150':'#d8cebb');
    const beat=Math.floor(ms/800);
    if(tone&&!done&&beat!==lastBeat&&lit&&ctx?.state==='running'){lastBeat=beat;const osc=ctx.createOscillator(),v=ctx.createGain();
      osc.frequency.value=395;v.gain.setValueAtTime(.045,ctx.currentTime);v.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.09);
      osc.connect(v).connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.1);}
   }
 }
 async function input(value){
   if(!active||saving||done)return;
   const result=m.input(value,elapsed());
   if(result!==2){say.textContent=scene===13?(willing?'松团也伸开爪子找平衡。':'松团停一下，等木珠稳住。'):scene===14?'松团望向有脚印的一边。':scene===15?'球轻轻弹起，还可以再接。':scene===16?'把下一块放在同形的轮廓里。':scene===17?'叶幕后，还有一对小耳尖。':'跟着下一次亮起的圆环。';draw();return;}
   saving=true;draw();
   try{if(!await m.finish())throw Error('未提交');done=true;say.textContent=scene===16&&willing?'松团补上屋顶，你们一起搭起一座小屋。':endText;for(const b of controls)b.disabled=true;draw();}
   catch{m.begin(scene);draw();say.textContent='这次没有保存，松团在这里等你再试。';}
   finally{saving=false;}
 }
 function point(e){const r=c.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*640,y:(e.clientY-r.top)/r.height*320};}
 function pieceAt(y){return Math.max(0,Math.min(2,Math.round((248-y)/70)));}
 let suppress=false;
 function cancelDrag(){drag=null;draw();}
 window.addEventListener('blur',cancelDrag);
 c.onpointerdown=e=>{if(done||saving)return;if(!e.isPrimary||drag){suppress=true;cancelDrag();return;}suppress=false;const p=point(e);drag={...p,piece:pieceAt(p.y),from:p.x,pointer:e.pointerId};c.setPointerCapture(e.pointerId);};
 c.onpointermove=e=>{if(!drag||drag.pointer!==e.pointerId)return;Object.assign(drag,point(e));if(scene===15)basket=drag.x;draw();};
 c.onpointercancel=()=>{drag=null;draw();};
 c.onpointerup=e=>{if(suppress||!drag||drag.pointer!==e.pointerId)return;const p=point(e),d=drag;drag=null;
   if(scene===16){if(d.from<260 && p.x>355 && pieceAt(p.y)===d.piece)input(d.piece);else say.textContent='这块积木滑回了原位。';}
   else if(scene===15 && Math.abs(p.x-d.from)<48){say.textContent='轻轻滑动，把篮子送到球的下方。';}
   else{basket=p.x;input(scene===18?0:Number(p.x>=320));}draw();};
 c.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return;e.preventDefault();
   input(scene===16?m.round(2):Number(e.key==='ArrowRight'));};
 say.textContent=instructions[scene-13]+(scene===15?(willing?' 松团跑来陪你接。':' 松团在旁边歇一会儿。'):'');
 if(scene===13){for(const [i,s] of ['向左轻压','向右轻压'].entries())controls.push(btn(s,()=>input(i)));
   const l=document.createElement('label');l.textContent='模拟倾斜 ';const r=document.createElement('input');r.type='range';r.min=-1;r.max=1;r.value=0;r.step=1;r.oninput=()=>{if(+r.value)input(Number(+r.value>0));};r.onchange=()=>r.value=0;l.append(r);actions.append(l);controls.push(r);
 }else if(scene===16){controls.push(btn('拿起下一块',()=>{selected=true;say.textContent='选好积木，再把它放到轮廓里。';}),btn('放到轮廓',()=>{if(selected){selected=false;input(m.round(2));}}));}
 else if(scene===18){controls.push(btn('轻拍',()=>input(0)));const b=btn('开启拍音',async()=>{try{ctx??=new AudioContext();if(!tone)await ctx.resume();if(!active)return;tone=!tone;b.textContent=tone?'关闭拍音':'开启拍音';}catch{say.textContent='看着圆环也能一起拍。';}});controls.push(b);}
 else for(const [i,s] of (scene===15?['篮子向左','篮子向右']:['看看左边','看看右边']).entries())controls.push(btn(s,()=>{basket=i?475:165;input(i);}));
 btn('回小窝',()=>{if(!saving)onLeave();});basket=320;
 function tick(){if(!active)return;draw();if(!done && (scene===15||scene===18))frame=requestAnimationFrame(tick);}
 tick();if(!pet.complete)pet.decode().then(()=>{if(active)draw();}).catch(()=>{});
 return ()=>{active=false;cancelAnimationFrame(frame);if(ctx)ctx.close().catch(()=>{});window.removeEventListener('blur',cancelDrag);c.remove();m.leave();};
}
