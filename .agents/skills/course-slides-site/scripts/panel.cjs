// node panel.cjs manifest.json [lecture-key ...]   (playwright-core + Chrome)
const {chromium}=require('playwright-core'),fs=require('node:fs')
const manifest=JSON.parse(fs.readFileSync(process.argv[2]))
const keys=process.argv.length>3?process.argv.slice(3):Object.keys(manifest)
async function read(browser,key){
 const {id}=manifest[key]
 if(!/^[a-zA-Z0-9_-]{11}$/.test(id)||!/^[-\w]+$/.test(key))throw Error(key)
 const out=key+'.panel.json'
 if(fs.existsSync(out))return
 const p=await browser.newPage({locale:'en-US'})
 try{
  await p.goto('https://www.youtube.com/watch?v='+id,{waitUntil:'domcontentloaded',timeout:45000})
  await p.locator('#expand').first().click({timeout:20000})
  await p.getByText('Show transcript',{exact:true}).first().click({timeout:12000})
  await p.getByText('Search transcript',{exact:true}).first().waitFor({timeout:5000}).catch(()=>{})
  await p.waitForTimeout(6500)
  const text=await p.locator('body').innerText()
  const lines=text.split('Search transcript').at(-1).split('\n')
  const stamps=lines.map((v,i)=>/^(?:\d+:)?\d+:\d\d$/.test(v)&&/^\d+ (hour|minute|second)/.test(lines[i+1])?i:-1).filter(i=>i>=0)
  const cues=[]
  for(const [k,i] of stamps.entries()){
   const t=lines[i].split(':').reduce((t,x)=>60*t+Number(x),0)
   const s=lines.slice(i+2,stamps[k+1]??i+3).filter(s=>!/^Chapter \d+:|^(?:\d+:)?\d+:\d\d$/.test(s)).join(' ').trim()
   if(s)cues.push([t,s])
  }
  if(cues.length<30||cues.some(([t],i)=>t<cues[i-1]?.[0]))throw Error('Panel empty or not chronological')
  console.log(key,cues.length,cues.at(-1)[0])
  fs.writeFileSync(out,JSON.stringify({id,title:await p.title(),cues}))
 }catch(e){console.error(key,e.message.slice(0,125));process.exitCode=1}
 finally{await p.close()}
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,...(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{})})
 try{for(let i=0;i<keys.length;i+=2)await Promise.all(keys.slice(i,i+2).map(k=>read(b,k)))}finally{await b.close()}
})()
