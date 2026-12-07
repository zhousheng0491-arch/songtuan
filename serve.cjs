const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const files={'/sw.js':['sw.js','text/javascript'],'/games.mjs':['games.mjs','text/javascript'],'/games.css':['games.css','text/css'],'/garden.svg':['garden.svg','image/svg+xml'],'/trail.svg':['trail.svg','image/svg+xml'],'/creek.svg':['creek.svg','image/svg+xml'],'/rain.svg':['rain.svg','image/svg+xml'],'/cone.svg':['cone.svg','image/svg+xml'],'/':['page.html','text/html; charset=utf-8'],'/ui.mjs':['ui.mjs','text/javascript'],'/adapter.mjs':['adapter.mjs','text/javascript'],'/storage.mjs':['storage.mjs','text/javascript'],'/room.wasm':['room.wasm','application/wasm'],'/room.svg':['room.svg','image/svg+xml'],'/pet.svg':['pet.svg','image/svg+xml']};
http.createServer((req,res)=>{
 if(req.method!=='GET'||req.headers.host!=='127.0.0.1:31961'||!Object.hasOwn(files,req.url)){res.writeHead(404).end();return;}
 const [f,type]=files[req.url];fs.readFile(path.join(__dirname,f),(err,data)=>{
 if(err){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'}).end(data);});
}).listen(31961,'127.0.0.1',()=>console.log('http://127.0.0.1:31961/'));