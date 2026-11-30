import http from 'node:http';
import {readFile} from 'node:fs/promises';
const knowledge=await readFile(new URL('../academy/system-prompt.md',import.meta.url),'utf8');
const providers={ollama:{url:'http://127.0.0.1:11434/api/chat',model:process.env.OLLAMA_MODEL||'qwen3:1.7b'},groq:{url:'https://api.groq.com/openai/v1/chat/completions',model:process.env.GROQ_MODEL||'openai/gpt-oss-20b'}};
const agents={geometry:'Especialista em primitivas e encaixes.',aircraft:'Especialista em aeronaves simplificadas.',vehicle:'Especialista em veículos simplificados.'};
const page=`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>WMK AI Studio</title><style>body{background:#101923;color:#dcebf5;font:16px system-ui;max-width:950px;margin:30px auto;padding:16px}textarea,select,button{background:#203445;color:white;border:1px solid #54718a;padding:10px;margin:5px}textarea{width:95%;box-sizing:border-box}button{cursor:pointer}h1{color:#62caff}</style><h1>WMK AI Studio 0.1</h1><p>Academia de geometria — geração de receitas</p><select id="provider"><option>ollama</option><option>groq</option></select><select id="agent"><option>geometry</option><option>aircraft</option><option>vehicle</option></select><textarea id="prompt" rows="4">Crie uma mesa com quatro pés.</textarea><button id="run">Gerar receita</button><button id="copy">Copiar JSON</button><p id="status"></p><textarea id="out" rows="20"></textarea><script>const $=id=>document.getElementById(id);$('run').onclick=async()=>{ $('run').disabled=true;$('status').textContent='Gerando...';try{const r=await fetch('/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({provider:$('provider').value,agent:$('agent').value,prompt:$('prompt').value})});const d=await r.json();if(!r.ok)throw Error(d.error);$('out').value=JSON.stringify(d.recipe,null,2);$('status').textContent='Receita recebida. Revise e teste no Code Studio.';}catch(e){$('status').textContent=e.message;}finally{$('run').disabled=false;}};$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('out').value);$('status').textContent='Copiado';}catch{$('out').select();}};</script></html>`;
const server=http.createServer(async(req,res)=>{
const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
try{
if(req.headers.host!=='127.0.0.1:8765'&&req.headers.host!=='localhost:8765')return send(403,{error:'Host inválido'});
if(req.method==='GET'&&req.url==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(page);}
if(req.method!=='POST'||req.url!=='/generate')return send(404,{error:'Rota inexistente'});
if(!['http://127.0.0.1:8765','http://localhost:8765'].includes(req.headers.origin))return send(403,{error:'Origem inválida'});
if(!req.headers['content-type']?.startsWith('application/json'))return send(415,{error:'Use JSON'});
let body='';for await(const chunk of req){body+=chunk;if(body.length>16000)return send(413,{error:'Pedido grande demais'});}
const d=JSON.parse(body);if(!Object.hasOwn(providers,d.provider)||!Object.hasOwn(agents,d.agent)||typeof d.prompt!=='string'||!d.prompt.trim()||d.prompt.length>4000)return send(400,{error:'Parâmetros inválidos'});
const p=providers[d.provider],groq=d.provider==='groq';if(groq&&!process.env.GROQ_API_KEY)return send(400,{error:'Configure GROQ_API_KEY no terminal'});
const messages=[{role:'system',content:knowledge+'\n'+agents[d.agent]},{role:'user',content:d.prompt}];
const upstream=await fetch(p.url,{method:'POST',headers:{'Content-Type':'application/json',...(groq?{Authorization:'Bearer '+process.env.GROQ_API_KEY}:{})},body:JSON.stringify({model:p.model,messages,stream:false,...(groq?{temperature:.2}:{format:'json',options:{temperature:.2}})}),signal:AbortSignal.timeout(120000)});
if(!upstream.ok)return send(502,{error:'Provedor retornou HTTP '+upstream.status});
const result=await upstream.json(),raw=groq?result.choices?.[0]?.message?.content:result.message?.content;
if(typeof raw!=='string')throw Error('Resposta vazia');
const recipe=JSON.parse(raw.trim().replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,''));
if(!Array.isArray(recipe)||!recipe.length||recipe.length>100||recipe.some(o=>!o||!['box','sphere','cylinder'].includes(o.type)))return send(422,{error:'IA não retornou uma receita compatível'});
send(200,{recipe});
}catch(e){send(400,{error:e.name==='TimeoutError'?'Tempo limite do provedor': 'Falha na geração ou JSON inválido: '+e.message.slice(0,200)});}
});
server.listen(8765,'127.0.0.1',()=>console.log('WMK AI Studio: http://127.0.0.1:8765'));
