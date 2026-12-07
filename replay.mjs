import assert from 'node:assert/strict';
import fs from 'node:fs';
const bytes=fs.readFileSync('room.wasm');
const {instance:{exports:c},module}=await WebAssembly.instantiate(bytes);
assert.deepEqual(WebAssembly.Module.imports(module),[]);
c.__wasm_call_ctors();const t=1600000000;c.createPet(77,1);c.act(1,t,1);
for(let s=13;s<=18;s++){
 assert.equal(c.gameBegin(s),1);const target=c.gameField(1),dir=c.gameField(3)>3?0:1;
 const events={13:[[dir,1],[dir,2]],14:[[1-target,10],[target,20]],15:[[target,400],[target,1200]],
 16:[[2,0],[0,100],[1,200],[2,300]],17:[[1-target,10],[target,20]],18:[[0,400],[0,800],[0,840],[0,1600],[0,2400]]};
 let result=0;for(const [choice,ms] of events[s]){result=c.gameInput(choice,ms);if(result===2)break;}
 assert.equal(result,2);assert.equal(c.gameCommit(t+s,1),1);
}
let h=2166136261;
for(const b of new Uint8Array(c.memory.buffer,c.roomSave(),c.roomSize()))h=Math.imul(h^b,16777619);
const expected='c254f3d3';
assert.equal((h>>>0).toString(16).padStart(8,'0'),expected);
console.log('PASS native/Wasm six-game save digest '+expected+'; Wasm has zero imports.');
