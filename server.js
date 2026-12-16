import http from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
const root=path.dirname(fileURLToPath(import.meta.url));
const port=Number(process.env.PORT||3000);
const apiKey=process.env.OPENAI_API_KEY;
const server=http.createServer(async(req,res)=>{
 if(req.method==="GET"&&(req.url==="/"||req.url==="/flux.html")){
  try{const html=await readFile(path.join(root,"flux.html"));res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});res.end(html)}catch{res.writeHead(404);res.end("flux.html introuvable")}return;
 }
 if(req.method!=="POST"||req.url!=="/api/chat"){res.writeHead(404);res.end("Not found");return}
 if(!apiKey){res.writeHead(503,{"Content-Type":"application/json"});res.end(JSON.stringify({error:"Clé OPENAI_API_KEY absente. Configurez-la dans l'environnement du serveur."}));return}
 let raw="";for await(const chunk of req)raw+=chunk;
 let prompt;try{prompt=JSON.parse(raw).prompt?.trim()}catch{}
 if(!prompt||prompt.length>12000){res.writeHead(400,{"Content-Type":"application/json"});res.end(JSON.stringify({error:"Question absente ou trop longue (12 000 caractères maximum)."}));return}
 const upstream=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",headers:{Authorization:`Bearer ${apiKey}`,"Content-Type":"application/json"},body:JSON.stringify({model:process.env.OPENAI_MODEL||"gpt-4.1-mini",stream:true,messages:[{role:"user",content:prompt}]})}).catch(()=>null);
 if(!upstream?.ok){const detail=upstream?await upstream.text():"Service IA injoignable";res.writeHead(502,{"Content-Type":"application/json"});res.end(JSON.stringify({error:detail.slice(0,500)}));return}
 res.writeHead(200,{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-cache, no-transform","X-Accel-Buffering":"no"});
 const reader=upstream.body.getReader(),decoder=new TextDecoder();let buffer="";
 res.on("close",()=>{if(!res.writableEnded)reader.cancel().catch(()=>{});});
 try{while(true){const{value,done}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true});const events=buffer.split("\n\n");buffer=events.pop()||"";for(const event of events){for(const line of event.split("\n")){if(!line.startsWith("data: "))continue;const data=line.slice(6).trim();if(data==="[DONE]")continue;try{const content=JSON.parse(data).choices?.[0]?.delta?.content;if(typeof content==="string"&&content)res.write(content)}catch{}}}}}catch{}finally{if(!res.destroyed)res.end()}
});
server.listen(port,()=>console.log(`SLOW IA prêt sur http://localhost:${port}`));
