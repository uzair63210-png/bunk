const test=require('node:test')
const assert=require('node:assert/strict')
const {server,decide}=require('./teacher.cjs')

test('decide accepts a valid Gemini response',async()=>{
 const response={
  ok:true,
  async json(){return {candidates:[{content:{parts:[{text:JSON.stringify({strategy:'watch',line:'  Stay quiet   and seated.  '})}]}}]}}
 }
 const result=await decide({action:'whispering'},'test-key',async()=>response)
 assert.deepEqual(result,{strategy:'watch',line:'Stay quiet and seated.'})
})

test('decide rejects a malformed Gemini response',async()=>{
 const response={
  ok:true,
  async json(){return {candidates:[{content:{parts:[{text:'{"strategy":"jump","line":"Run"}'}]}}]}}
 }
 await assert.rejects(()=>decide({action:'running'},'test-key',async()=>response),/Bad decision/)
})

test('server returns 400 for malformed JSON',async()=>{
 const app=server('test-key')
 await new Promise(resolve=>app.listen(37845,'127.0.0.1',resolve))
 try{
  const response=await fetch('http://127.0.0.1:37845/teacher',{
   method:'POST',
   headers:{Host:'127.0.0.1:37845','Content-Type':'application/json',Origin:'http://127.0.0.1:37845'},
   body:'{bad json'
  })
  assert.equal(response.status,400)
 }finally{
  await new Promise(resolve=>app.close(resolve))
 }
})
