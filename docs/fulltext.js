self.window=self;const pending=new Map()
async function get(start){
 if(start<0){importScripts('search.js?v=full1');return self.full}
 const url='text-v1/'+start+'.bin'
 const cache=await self.caches?.open('kongxue-text-v1').catch(()=>null)
 let r=await cache?.match(url)
 if(!r){
  r=await fetch(url)
  if(!r.ok)throw Error(r.status)
  if(cache)cache.put(url,r.clone()).catch(()=>{})
 }
 const bytes=await r.arrayBuffer()
 const stream=new Blob([bytes]).stream()
 return new Response(new Uint8Array(bytes)[0]===31?stream.pipeThrough(new DecompressionStream('gzip')):stream).json()
}
let current
onmessage=({data:{id,k,notes,total}})=>{
 current=id
 let next=-61
 async function run(){
  while(current===id&&next<total){
   const start=next;next+=61
   try{
    if(!pending.has(start))pending.set(start,get(start))
    const rows=await pending.get(start)
    if(current!==id)return
    const results=[]
    rows.forEach((s,j)=>{
     const pos=s.toLowerCase().indexOf(k)
     if(pos<0)return
     const end=pos+k.length
     results.push([(start<0?0:notes+start)+j,s.slice(Math.max(0,pos-25),pos),s.slice(pos,end),s.slice(end,end+40)])
    })
    postMessage({id,results,count:rows.length,failed:0})
   }catch(e){pending.delete(start);postMessage({id,results:[],count:0,failed:1})}
  }
 }
 run();run();run()
}

