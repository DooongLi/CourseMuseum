const fs=require('fs'),path=require('path'),assert=require('assert/strict')
const k=process.env.KATEX_PATH?require(process.env.KATEX_PATH):require('katex')
const katex=k.default||k, site=path.resolve(process.argv[2]),assets=path.join(__dirname,'../assets')
const read=name=>fs.readFileSync(path.join(site,'source',name),'utf8').trim()
const decks=JSON.parse(read('decks.json')),config=JSON.parse(read('meta.json'))
const esc=x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const str=x=>{assert(typeof x==='string'&&x.trim(),'Missing text');return esc(x.trim())}
const meta=Object.fromEntries(['code','title','id','credit'].map(key=>[key,str(config[key])]))
const math=(x,displayMode=false)=>katex.renderToString(x,{output:'mathml',displayMode,throwOnError:true,trust:false})
function inline(x){
 const a=x.split('$')
 assert(a.length%2===1,'Unpaired $ in '+x)
 return a.map((s,i)=>i%2?math(s):esc(s)).join('')
}
function blocks(name,prefix){
 const raw=read(name)
 if(!raw)return []
 assert(raw[0]===prefix,name)
 return raw.split(new RegExp('^'+prefix,'m')).slice(1).map(s=>s.trim().split(/\r?\n/).map(l=>l.trim()).filter(Boolean))
}
const topics={},worked={}
function steps(lines){
 assert(lines.length,'Empty entry')
 return lines.map(line=>line.startsWith('= ')?{display:math(line.slice(2),true)}:{text:inline(line)})
}
for(const [head,...lines] of blocks('appendix.txt','@')){
 const [id,...words]=head.split(' ')
 assert(/^[BF]\d{2,}$/.test(id)&&!topics[id],head)
 topics[id]={id,title:str(words.join(' ')),steps:steps(lines)}
}
for(const [head,...lines] of blocks('walkthroughs.txt','@')){
 const [id,...words]=head.split(' ')
 assert(/^F\d{2,}$/.test(id)&&!worked[id]&&topics[id]&&lines.length>=2,head)
 worked[id]={title:str(words.join(' ')),steps:steps(lines),search:lines.join(' ')}
}
let count=0
const used=new Set()
const lessons=blocks('notes.txt','#').map(([head,...lines],i)=>{
 const [title,en,intro,group='']=head.split('|')
 const parts=[]
 let s,quiz
 for(const line of lines){
  if(line.startsWith('@')){
   const [name,refs,terms='']=line.slice(1).split('|')
   const [p,...words]=name.split(' '),page=Number(p)
   assert(Number.isInteger(page)&&page>0&&page<=decks[i].heights.length,line)
   s={name:str(words.join(' ')),page,terms:esc(terms),refs:refs.trim().split(/\s+/),body:[]}
   for(const id of s.refs){assert(/^B/.test(id)&&topics[id],line);used.add(id)}
   parts.push(s)
  }else if(line.startsWith('?')){
   quiz=line.slice(1).split('|').map(inline)
   assert(quiz.length===2&&quiz.every(Boolean),line)
  }else if(line.startsWith('= ')){
   const id='F'+String(++count).padStart(2,'0')
   assert(topics[id]&&worked[id],'Missing derivation or example '+id)
   s.body.push({id,formula:math(line.slice(2),true)})
  }else if(line.startsWith('! ')){
   const item=s.body.at(-1),cut=line.indexOf('|')
   assert(item?.formula&&!item.label&&cut>2&&line.slice(cut+1).trim(),line)
   item.label=str(line.slice(2,cut));item.why=inline(line.slice(cut+1))
   Object.assign(topics[item.id],{lecture:i+1,part:parts.length-1,label:item.label})
   used.add(item.id)
  }else{
   assert(!line.includes('？'),'Move questions to appendix: '+line)
   s.body.push(inline(line))
  }
 }
 assert(parts.length&&quiz&&parts.every(p=>p.body.some(x=>typeof x==='string')&&p.body.every(x=>!x.formula||x.why)),head)
 return {title:str(title),en:str(en),intro:inline(intro),group:esc(group),parts,quiz}
})
assert(lessons.length&&lessons.length===decks.length,'Deck count mismatch')
for(const id in topics)assert(used.has(id),'Unlinked appendix '+id)
for(const t of Object.values(topics))for(const x of t.steps)for(const m of (x.text||'').matchAll(/\b[BF]\d{2,}\b/g))assert(topics[m[0]],m[0])
decks.forEach(({heights},i)=>{
 assert(heights.length)
 for(const file of ['slides/lecture'+(i+1)+'.pdf',...heights.map((_,j)=>'pages/'+(i+1)+'-'+(j+1)+'.jpg')])assert(fs.statSync(path.join(site,file)).size>0,file)
})
const template=name=>fs.readFileSync(path.join(assets,name),'utf8')
const write=(name,data)=>fs.writeFileSync(path.join(site,name),data)
write('index.html',template('index.html').replace(/\{\{(\w+)\}\}/g,(_,key)=>meta[key]))
write('style.css',template('style.css'))
write('app.js',template('app.js'))
for(const name of ['paired.css','paired.js'])write(name,template(name))
if(!fs.existsSync(path.join(site,'bilingual.js')))write('bilingual.js','// No verified captions yet.\n')
write('course.js',Object.entries({meta,decks:decks.map(({heights})=>({heights})),lessons,topics,worked}).map(([key,data])=>'const '+key+'='+JSON.stringify(data)).join('\n'))
console.log(lessons.length,'lectures,',lessons.flatMap(x=>x.parts).length,'sections,',count,'formulas,',used.size-count,'background topics')
