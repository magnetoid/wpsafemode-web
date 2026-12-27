import config from '../src/payload.config'
import { getPayload } from 'payload'
import { mkdir, open, rm, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import sharp from 'sharp'

const origin='https://wpsafemode.com'
const dir='.local/' + process.env.PGDATABASE
const mime: Record<string,[string,string]> = {'image/jpeg':['jpeg','jpg'],'image/png':['png','png'],'image/webp':['webp','webp'],'image/gif':['gif','gif']}
async function read(url:URL,max:number) {
  if(url.origin!==origin || url.username || url.password) throw Error('Unexpected source '+url)
  const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(35_000)})
  if(!r.ok || !r.body) throw Error(`${r.status} ${url}`)
  let n=0;const parts:Buffer[]=[]
  for await(const part of r.body as unknown as AsyncIterable<Uint8Array>){ n+=part.length;if(n>max) throw Error('Source exceeds size limit '+url);parts.push(Buffer.from(part)) }
  return {data:Buffer.concat(parts), headers:r.headers}
}
async function list(kind:string) {
  const rows:any[]=[]; let total=0
  for(let page=1;page<=20;page++) {
    const u=new URL(`/wp-json/wp/v2/${kind}?per_page=100&page=${page}&orderby=id&order=asc`,origin)
    const {data,headers}=await read(u,8_000_000)
    const batch=JSON.parse(data.toString())
    if(!Array.isArray(batch)) throw Error('Unexpected WP response '+kind)
    rows.push(...batch);total=Number(headers.get('x-wp-total'))
    const pages=Number(headers.get('x-wp-totalpages'))
    if(pages>20) throw Error('Too many source pages')
    if(page>=pages) break
  }
  if(new Set(rows.map(x=>x.id)).size!==rows.length) throw Error('Duplicate WP IDs '+kind)
  console.log(`${kind}: public response ${rows.length}; advertised ${total}`)
  if(kind!=='media' && total && total!==rows.length) throw Error('Editorial inventory count mismatch')
  return rows
}
const sha=(data:Buffer)=>createHash('sha256').update(data).digest('hex')
async function run() {
  await mkdir(dir,{recursive:true,mode:0o700})
  const lock=await open(dir+'/import.lock','wx',0o600)
  try {
    const [media,pages,posts]=await Promise.all(['media','pages','posts'].map(list))
    const cms=await getPayload({config})
    try {
      const local=new Map<number,number>(), paths=new Map<string,string>()
      const manifest: {wpId:number,url:string,source:string,hash:string}[]=[]
      for(const x of media) {
        const source=new URL(x.source_url)
        const spec=mime[x.mime_type];if(!spec||!source.pathname.startsWith('/wp-content/uploads/')) throw Error('Unsupported attachment '+x.id)
        const {readFile}=await import('node:fs/promises')
        const data=await readFile(`${dir}/media/wp-${x.id}.${spec[1]}`).catch(async()=> (await read(source,12_000_000)).data)
        if((await sharp(data,{limitInputPixels:40_000_000}).metadata()).format!==spec[0]) throw Error('Unexpected media format '+x.id)
        const {docs:[existing]}=await cms.find({collection:'media',where:{wpId:{equals:x.id}},limit:1})
        const doc=existing??await cms.create({collection:'media',data:{wpId:x.id,sourceURL:source.href,alt:x.alt_text||''},file:{data,mimetype:x.mime_type,name:`wp-${x.id}.${spec[1]}`,size:data.length}})
        const url=String(doc.url);if(!url.startsWith('/api/media/file/')) throw Error('Unexpected local media URL '+url)
        local.set(x.id,Number(doc.id))
        for(const raw of [source.href,...Object.values(x.media_details?.sizes||{}).map((s:any)=>s.source_url)]) if(typeof raw==='string') {
          const u=new URL(raw,origin);if(u.origin!==origin) continue
          paths.set(u.href,url);paths.set(u.pathname,url)
        }
        manifest.push({wpId:x.id,url,source:source.href,hash:sha(data)})
      }
      await writeFile(dir+'/media-manifest.json',JSON.stringify(manifest,null,2)+'\n')
      const rewrite=(html:string)=>html.replace(/(\bsrc\s*=\s*)(["'])(.*?)\2/gi,(_m,p,q,v)=>p+q+(paths.get(v)||v)+q)
      for(const [collection,rows] of [['pages',pages],['posts',posts]] as const) {
        let added=0
        for(const x of rows) {
          if(x.status!=='publish'||x.content?.protected) continue
          const u=new URL(x.link), expected=collection==='posts'?`/blog/${x.slug}/`:x.slug==='landing-page'?'/':`/${x.slug}/`
          if(u.origin!==origin||u.pathname!==expected) throw Error('Unexpected canonical path '+x.link)
          const {docs:[existing]}=await cms.find({collection,where:{wpId:{equals:x.id}},limit:1,depth:0,draft:true})
          if(existing) continue
          const image=x.featured_media ? local.get(x.featured_media) : undefined
          if(x.featured_media&&!image) throw Error('Missing featured image '+x.featured_media)
          await cms.create({collection,data:{wpId:x.id,slug:x.slug,sourceURL:x.link,title:x.title.rendered,bodyHtml:rewrite(x.content.rendered),featuredImage:image,publishedAt:x.date_gmt?x.date_gmt+'Z':undefined,_status:'published'}})
          added++
        }
        console.log(`${collection}: inserted ${added}; existing/skipped ${rows.length-added}`)
      }
      console.log(`media: ${manifest.length} mapped`)
    } finally {await cms.destroy()}
  } finally {await lock.close();await rm(dir+'/import.lock')}
}
run().catch(e=>{console.error(e);process.exitCode=1})
