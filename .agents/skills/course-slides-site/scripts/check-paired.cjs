const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
for(const dir of process.argv.slice(2)){
 const read=name=>fs.readFileSync(path.join(dir,name),'utf8')
 // Run the trusted local course data in the same order as the offline reader.
 const {bilingual,lectureIds,lessons}=Function(read('course.js')+'\n'+read('bilingual.js')+'\nreturn {bilingual,lectureIds,lessons}')()
 assert.equal(bilingual.length,lessons.length)
 assert.equal(new Set(lectureIds).size,lessons.length)
 const pages=fs.readdirSync(path.join(dir,'pages'))
 let total=0,segments=0
 bilingual.forEach((lecture,i)=>{
  assert.match(lectureIds[i],/^[\w-]{11}$/)
  assert.equal(lecture.length,pages.filter(f=>f.startsWith((i+1)+'-')&&f.endsWith('.jpg')).length)
  let last=-1
  for(const group of lecture){
   assert(group.length)
   total++
   for(const [t,en,zh] of group){
    assert(Number.isFinite(t)&&t>=last&&t>=0)
    assert(en.trim()&&zh.trim()&&!/[\ue000-\uf8ff]|待翻译|\ufffd/.test(zh),JSON.stringify([i,t,en,zh]))
    last=t
    segments++
   }
  }
  for(const s of lessons[i].parts)for(const x of s.body){
   if(typeof x!=='string'||!x.startsWith('〔回放 '))continue
   const time=Number(x.match(/^〔回放 (\d+)〕/)[1])
   assert(time<=last+20,'Playback timestamp outside transcript')
  }
 })
 console.log(dir,lessons.length,'lectures',total,'pages',segments,'pairs')
}
