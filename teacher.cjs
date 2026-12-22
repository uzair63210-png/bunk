const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const port=37845,host='127.0.0.1:'+port,base='http://'+host
const model='gemini-3.1-flash-lite'
const strategies=['warn','intercept','watch']
async function decide(event,key,send=fetch){
 const rules='You direct a college instructor in a stealth game. Choose the response to the observed action. warn gives a short chance to sit, intercept pursues immediately on clear evidence, watch increases vigilance for a hidden phone or quiet movement. Distinguish a first arrival from a repeated escape. Return JSON only with strategy (warn, intercept, watch) and line (natural English instruction to this student, max 10 words, no labels). Never assume actions you cannot see.'
 const r=await send('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json','x-goog-api-key':key},signal:AbortSignal.timeout(6500),body:JSON.stringify({contents:[{parts:[{text:rules+'\n'+JSON.stringify(event)}]}],generationConfig:{responseMimeType:'application/json',maxOutputTokens:512}})})
 if(!r.ok)throw Error('Service '+r.status)
 const data=await r.json()
 const parts=data?.candidates?.[0]?.content?.parts
 if(!Array.isArray(parts))throw Error('Bad decision')
 const a=JSON.parse(parts.filter(p=>!p.thought).map(p=>p.text).join(''))
 if(!strategies.includes(a?.strategy)||typeof a.line!=='string'||!a.line.trim())throw Error('Bad decision')
 const line=a.line.trim().replace(/\s+/g,' ').slice(0,95)
 if(!line)throw Error('Bad decision')
 return {strategy:a.strategy,line}
}
function server(key,send){
 let next=0
 return http.createServer(async(req,res)=>{
 const end=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
 if(req.headers.host!==host)return end(403,{})
 if(req.method==='GET'&&req.url==='/'){
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','X-Frame-Options':'DENY','Cache-Control':'no-store'})
 return fs.createReadStream(path.join(__dirname,'BUNK.html')).pipe(res)
 }
 if(req.url!='/teacher'||req.method!=='POST'||req.headers.origin!==base||req.headers['content-type']!=='application/json')return end(403,{})
 if(Date.now()<next)return end(429,{})
 try{
 let body='';for await(let c of req){body+=c;if(body.length>512)return end(413,{})}
 let event
 try{
  event=JSON.parse(body)
 }catch{
  return end(400,{error:'Invalid JSON'})
 }
 let {teacher,action,prior,minutes,repeat}=event
 if(!['class begins','walking','leaving','whispering','phone','running','jumping','sneaking'].includes(action)||![teacher,prior,minutes,repeat].every(n=>Number.isInteger(n)&&n>=0&&n<=9999)||teacher>4)return end(400,{})
 next=Date.now()+4000
 let name=['Prof. Rao','Mr. Sen','Dr. Nair','Prof. Das','Ms. Iyer'][teacher]
 const result=await decide({name,action,priorCatches:prior,minutesLeft:minutes,observedIncidents:repeat},key,send)
 end(200,result)
 }catch(e){console.log(/^Service \d+$/.test(e.message)?e.message:'Teacher unavailable. Local decisions active.');end(503,{})}
 })
}
module.exports={server,decide}
if(require.main===module){
 const key=process.env.GEMINI_API_KEY?.trim()
 if(!key)throw Error('Missing GEMINI_API_KEY')
 delete process.env.GEMINI_API_KEY
 let app=server(key)
 app.on('error',()=>{console.error('Port unavailable. Close any other BUNK server.');process.exitCode=1})
 app.listen(port,'127.0.0.1',()=>{
 console.log('BUNK! running on '+base+'  Close this window to stop.')
 if(process.platform==='win32')require('node:child_process').spawn('rundll32.exe',['url.dll,FileProtocolHandler',base],{windowsHide:true})
 })
}
