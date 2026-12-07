import {openStore,access,archives} from './storage.mjs';
export async function room(){
 const {instance:{exports:c}}=await WebAssembly.instantiateStreaming(fetch('/room.wasm'));
 c.__wasm_call_ctors();
 const db=await openStore(), random=()=>crypto.getRandomValues(new Uint32Array(1))[0]||1;
 const session=random(),now=()=>Math.floor(Date.now()/1000);
 const snapshot=()=>new Uint8Array(c.memory.buffer,c.roomSave(),c.roomSize()).slice();
 function restore(payload){
   new Uint8Array(c.memory.buffer,c.roomSave(),c.roomSize()).set(payload);
   if(!c.roomLoad())throw Error('存档需要检查，已保留原件');
 }
 let saved=await access(db);
 const history=await archives(db);
 if(history.some(s=>s.kind!=='ok'))throw Error('成长册需要检查');
 if(saved.kind==='ok')restore(saved.payload);
 else if(saved.kind==='empty' && !history.length){
   c.createPet(random(),1);
   saved=await access(db,{expected:0,payload:snapshot()});
 }else throw Error('小窝存档需要检查，原件已保留');
 const last=history.at(-1);
 if(last){
   const gen=new DataView(last.payload.buffer,last.payload.byteOffset).getUint32(8,true);
   if(c.lifeField(2)===gen){restore(last.payload);if(!c.lifeField(1))throw Error('封存记录异常');}
   else if(c.lifeField(2)!==gen+1 || c.lifeField(1))throw Error('代次不符');
 }else if(c.lifeField(1)||c.lifeField(2)!==1)throw Error('缺少封存记录');
 async function change(fn,extra={}){
   const before=snapshot(),reply=fn();if(!reply)return 0;
   try{saved=await access(db,{expected:saved.seq,payload:snapshot(),...extra});}
   catch(e){restore(before);throw e;}return reply;
 }
 if(c.lifeField(0)&&!c.lifeField(1) && now()>new DataView(saved.payload.buffer,saved.payload.byteOffset).getUint32(20,true))
   await change(()=>c.act(0,now(),session));
 return {archiveCount:()=>archives(db).then(a=>a.length),field:c.roomField,idle:c.idleChoice,life:c.lifeField,
  hatch:()=>change(()=>c.act(1,now(),session)),seal:()=>change(()=>c.act(6,now(),session),{seal:true}),
  next:()=>change(()=>c.newLife(random())),act:(scene,option)=>change(()=>c.roomAction(scene,option,now(),session)),
  begin:c.gameBegin,leave:c.gameLeave,round:c.gameField,input:c.gameInput,
  finish:()=>change(()=>c.gameCommit(now(),session))};
}
