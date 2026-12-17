const fs=require('fs'),k=require('katex')
const math=(source,displayMode=false)=>k.renderToString(source,{displayMode,output:'mathml'})
const lessons=fs.readFileSync('notes.txt','utf8').trim().split('#').slice(1).map(ch=>{
 const [head,...rows]=ch.trim().split('\n'),[title,en,intro]=head.split('|'),parts=[]
 let quiz
 for(const line of rows){
  if(line.startsWith('@')){
   const [page,...words]=line.slice(1).split(' ')
   const [name,terms]=words.join(' ').split('|')
   parts.push({page:+page,name,terms,body:[]})
  }else if(line.startsWith('?'))quiz=line.slice(1).split('|')
  else if(line.startsWith('= ')){
   parts.at(-1).body.push({formula:math(line.slice(2),true)})
  }else if(line.startsWith('! ')){
   const item=parts.at(-1).body.at(-1)
   const label=line.slice(2,line.indexOf('|')),why=line.slice(line.indexOf('|')+1)
   if(!item.formula||item.why||!label||!why||why.split('$').length%2===0)throw Error(line)
   item.label=label
   item.why=why.replace(/\$([^$]+)\$/g,(_,tex)=>math(tex))
  }else parts.at(-1).body.push(line)
 }
 for(const part of parts)for(const item of part.body){
  if(item.formula&&!item.why)throw Error('Missing explanation in '+part.name)
 }
 return {title,en,intro,parts,quiz}
})

const refs=[
 ['2 4','3 4 5','2 5 6','4 6 7','4 5','3 4'],
 ['4 8 10','2 7 8','4 10','3 10','8 9 10','11'],
 ['9 11','3 4','7 9','11','3 7 11','7 8'],
 ['4 6 8','6 13 14','1 12 13','1 12','2 8','2 8'],
 ['13','1 13','13','1 13','1 12','1'],
 ['3 7 12','1 14','13 14','12 14','1 14','11 14','6 8 14'],
 ['12 16','3 15 16','1 12 16','3 16','12 16','16'],
 ['7 11 14','13 14','1 13','13 16','5 12','13 16']
]
const topics={}
for(const block of fs.readFileSync('appendix.txt','utf8').trim().split('@').slice(1)){
 const [head,...lines]=block.trim().split('\n'),id=head.slice(0,3)
 if(topics[id])throw Error(id)
 topics[id]={id,title:head.slice(4),steps:lines.map(line=>line.startsWith('= ')?math(line.slice(2),true):line.replace(/\$([^$]+)\$/g,(_,tex)=>math(tex)))}
}
let count=0
lessons.forEach((l,i)=>l.parts.forEach((s,j)=>{
 s.refs=refs[i][j].split(' ').map(num=>'B'+num.padStart(2,'0'))
 if(s.refs.some(id=>!topics[id]))throw Error(s.name)
 for(const x of s.body)if(x.formula){
  x.id='F'+String(++count).padStart(2,'0')
  Object.assign(topics[x.id],{lecture:i+1,part:j,label:x.label})
 }
}))
if(count!==42||Object.keys(topics).length!==58)throw Error('Appendix mismatch')
const worked={}
for(const block of fs.readFileSync('walkthroughs.txt','utf8').trim().split('@').slice(1)){
 const [head,...lines]=block.trim().split('\n'),id=head.slice(0,3)
 if(worked[id]||!topics[id]?.lecture||lines.length<3)throw Error(head)
 const steps=lines.map(line=>{
  if(line.startsWith('= '))return {display:math(line.slice(2),true)}
  if(line.split('$').length%2===0)throw Error(line)
  return {text:line.replace(/\$([^$]+)\$/g,(_,tex)=>math(tex))}
 })
 worked[id]={title:head.slice(4),steps,search:block}
}
if(Object.keys(worked).length!==count)throw Error('Missing worked examples')
fs.writeFileSync('course.js','const lessons='+JSON.stringify(lessons)+'\nconst topics='+JSON.stringify(topics)+'\nconst worked='+JSON.stringify(worked))
