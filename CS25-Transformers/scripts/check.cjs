process.chdir(process.argv[2])
const fs=require('fs'),assert=require('assert')
let innerWidth=1400,innerHeight=800,scrollY=0
const matchMedia=()=>({matches:innerWidth<=760}),scrollTo=()=>{},localStorage=new Map()
localStorage.getItem=key=>localStorage.get(key)
localStorage.setItem=(key,val)=>localStorage.set(key,val)
const nodes={},location={hash:''}
function fake(){
return {hidden:true,isConnected:true,style:{setProperty(k,v){this[k]=v}},classList:{add(){},remove(){},toggle(){},contains(){return false}},children:[],clientWidth:600,clientHeight:650,scrollTop:0,value:'',setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},scrollIntoView(){},focus(){},showModal(){},querySelector(){return {}},getContext(){return new Proxy({},{get:()=>()=>{}})},
set innerHTML(s){this.html=s;this.children=[...s.matchAll(/class="paper"/g)].map((_,i)=>({isConnected:true,offsetHeight:342,offsetTop:i*342,querySelector:()=>({})}))},get innerHTML(){return this.html}}
}
const document={querySelector:s=>nodes[s]??=fake(),body:fake(),querySelectorAll:()=>[],addEventListener(){}}
document.querySelector('input[type=range]').value=36
eval(fs.readFileSync('paired.js','utf8')+'\n'+fs.readFileSync('course.js','utf8')+'\n'+fs.readFileSync('app.js','utf8')+`
location.hash='#'+appendix;render()
const html=$('main').innerHTML
assert(!html.includes('undefined'))
for(const t of Object.values(topics)){
 assert(html.includes('id="'+t.id+'"'))
 if(t.lecture){
  assert(html.includes('href="#'+t.lecture+'-'+t.id+'"'))
  assert(html.includes(worked[t.id].title))
 }
}
for(let i=1;i<=last;i++){
 location.hash='#'+i;render()
 const body=$('main').innerHTML
 assert(body.includes(lessons[i-1].title))
 assert(!body.includes('class="worked"')&&!body.includes('<summary>'))
 assert(html.includes(lessons[i-1].quiz[0]))
 for(const s of lessons[i-1].parts){
  for(const id of s.refs)assert(body.includes('href="#'+appendix+'-'+id+'"'))
  for(const f of s.body.filter(v=>v.formula)){
   assert(body.includes('id="formula'+f.id+'"'))
   assert(body.includes('href="#'+appendix+'-'+f.id+'"'))
   assert(html.includes('id="'+f.id+'"'))
  }
 }
 mode='连续';view(1)
 const list=$('.sheet')
 assert.equal(list.children.length,counts[i-1])
 for(const [,path] of list.innerHTML.matchAll(/src="([^"]+)/g))assert(fs.existsSync(path))
 view(counts[i-1]);assert.equal(list.scrollTop,(counts[i-1]-1)*342)
 setZoom(1.25);splitSize(52)
 mode='单页';view(1);assert(list.innerHTML.includes('pages/'+i+'-1.jpg'))
 mode='原 PDF';view(1);assert(fs.existsSync($('#reader iframe').src.split('#')[0]))
 closeReader()
}
lookup(true)
assert.equal($('#results').innerHTML.split('class="why"').length-1,Object.keys(worked).length)
lookup();$('dialog input').value=lessons[0].title;$('dialog input').oninput()
assert($('#results').innerHTML.includes('#1-0'))
console.log('Simulated navigation, references, search and reader OK')
`)
