import {spawnSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
mkdirSync('build',{recursive:true});
function run(cmd,args){
 const r=spawnSync(cmd,args,{stdio:'inherit'});
 if(r.error)throw r.error;
 if(r.status!==0)process.exit(r.status??1);
}
const which=process.argv[2], cpp=['life.cpp','room.cpp'];
if(which==='native'){
 const exe=process.platform==='win32'?'build/native-test.exe':'build/native-test';
 run(process.env.CXX||'g++',['-std=c++17','-Wall','-Wextra','-Werror','-O2',...cpp,'native.cpp','-o',exe]);
 run('./'+exe,[]);
}else if(which==='wasm'){
 const symbols='__wasm_call_ctors createPet act roomSize roomSave roomLoad roomField roomAction idleChoice rememberHome gameBegin gameLeave gameField gameInput gameCommit lifeField newLife'.split(' ');
 run(process.env.ZIG||'zig',['c++','-target','wasm32-freestanding','-std=c++17','-Oz','-mbulk-memory','-ffreestanding','-fno-exceptions','-fno-rtti','-nostdlib','-Wl,--no-entry','-Wl,--export-memory',...symbols.map(x=>'-Wl,--export='+x),...cpp,'-o','room.wasm']);
}else{console.error('Usage: node build.mjs native|wasm');process.exitCode=2;}

