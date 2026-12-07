// Each record is a little-endian header, ten C++ state words and an integrity tag.
const MAGIC = 0x31475453, SCHEMA = 5, CONTENT = 5, LENGTH = 1072;
function tag(bytes) {
  let h = 2166136261;
  for (const b of bytes) h = Math.imul(h ^ b, 16777619);
  return h >>> 0;
}
export function encode(sequence, payload) {
  if (!(payload instanceof Uint8Array) || payload.length !== LENGTH) throw Error('payload length');
  const bytes = new Uint8Array(24 + LENGTH);
  const view = new DataView(bytes.buffer);
  [MAGIC,SCHEMA,CONTENT,sequence,LENGTH].forEach((n,i)=>view.setUint32(i*4,n,true));
  bytes.set(payload,20);
  view.setUint32(bytes.length-4, tag(bytes.subarray(0,-4)),true);
  return bytes;
}
function inspect(value) {
  if (value === undefined) return {kind:'empty'};
  if (!(value instanceof Uint8Array) || value.length<12) return {kind:'damaged'};
  const v = new DataView(value.buffer,value.byteOffset,value.byteLength);
  const word = i=>v.getUint32(i*4,true);
  if (word(0)!==MAGIC) return {kind:'damaged'};
  if (word(1)>SCHEMA || word(2)>CONTENT) return {kind:'future'};
  if (word(1)!==SCHEMA || word(2)!==CONTENT) return {kind:'migration-required'};
  if (value.length!==24+LENGTH || word(4)!==LENGTH || !word(3) ||
      word(5+LENGTH/4)!==tag(value.subarray(0,-4))) return {kind:'damaged'};
  return {kind:'ok',seq:word(3),payload:value.slice(20,-4)};
}
function choose(values) {
  const slots = values.map(inspect);
  const protectedSlot=slots.find(s=>s.kind==='future'||s.kind==='migration-required');
  if (protectedSlot) return protectedSlot;
  const valid=slots.map((s,index)=>({...s,index})).filter(s=>s.kind==='ok').sort((a,b)=>b.seq-a.seq);
  if (valid.length===2 && valid[0].seq===valid[1].seq) return {kind:'ambiguous'};
  return valid[0] || {kind:slots.every(s=>s.kind==='empty')?'empty':'damaged'};
}
export function openStore(name='songtuan-v1-g5') {
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open(name,1);
    request.onupgradeneeded=()=>{for(const store of ['slots','archives','originals'])request.result.createObjectStore(store);};
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}
// Read both slots and compare-and-swap under the same IDB transaction.
// Aborting after put rolls back the new generation. No separately updated pointer.
export function access(db,write=null) {
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(['slots','archives','originals'],write?'readwrite':'readonly');
    const store=tx.objectStore('slots'), values=[];
    let result, failure;
    tx.oncomplete=()=>resolve(result);
    tx.onabort=()=>reject(failure || tx.error || Error('aborted'));
    for (const i of [0,1]) {
      const read=store.get(i);
      read.onsuccess=()=>{
        values[i]=read.result;
        if(i!==1) return;
        try {
          result=choose(values);
          if (!write) return;
          if (!['empty','ok'].includes(result.kind)) throw Error(result.kind);
          const old=result.seq || 0;
          if(old!==write.expected || old===0xffffffff) throw Error('sequence conflict');
          const bytes=encode(old+1,write.payload);
          const slot=result.kind==='empty'?0:1-result.index;
          if(write.seal){
            if(!result.payload || !sameLife(result.payload,write.payload))throw Error('invalid archive transition');
            const generation=new DataView(write.payload.buffer,write.payload.byteOffset).getUint32(8,true);
            tx.objectStore('archives').add(bytes,generation);
          }
          if(write.original){
            if(old!==0)throw Error('migration requires empty profile');
            tx.objectStore('originals').add(write.original,'G1');
          }
          store.put(bytes,slot);
          const verify=store.get(slot);
          verify.onsuccess=()=>{
            const saved=inspect(verify.result);
            if(saved.kind!=='ok'||saved.seq!==old+1||write.abortBeforeCommit){
              failure=Error('uncommitted snapshot');tx.abort();
            } else result={...saved,index:slot};
          };
        } catch(e) {
          failure=e;
          try { tx.abort(); } catch(abortError) {
            // A failed storage write may already have aborted this transaction.
            if(abortError.name!=='InvalidStateError')throw abortError;
          }
        }
      };
    }
  });
}
function sameLife(old,current){
  const a=new DataView(old.buffer,old.byteOffset), b=new DataView(current.buffer,current.byteOffset);
  return a.getUint32(8,true)===b.getUint32(8,true) && a.getUint32(24,true)===4 && a.getUint32(28,true)===0 && b.getUint32(28,true)===1;
}
export function archives(db){
  return new Promise((resolve,reject)=>{
    const r=db.transaction("archives").objectStore("archives").getAll();
    r.onsuccess=()=>resolve(r.result.map(inspect));r.onerror=()=>reject(r.error);
  });
}