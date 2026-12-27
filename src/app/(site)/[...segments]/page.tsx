import { getPayload } from 'payload'
import config from '@payload-config'
import { notFound } from 'next/navigation'
import { spawnSync } from 'node:child_process'
import Link from 'next/link'

export const dynamic = 'force-dynamic'
export default async function Page({params}: {params:Promise<{segments?:string[]}>}) {
  const {segments:s=[]} = await params
  if(s.length>2 || (s.length===2 && s[0]!=='blog')) notFound()
  const isPost=s.length===2
  const cms=await getPayload({config})
  const {docs:[doc]}=await cms.find({collection:isPost?'posts':'pages',where:{slug:{equals:s.at(-1)||'landing-page'}},limit:1,depth:1,draft:false,overrideAccess:false})
  if(!doc) notFound()
  const result=spawnSync('python3',['scripts/sanitize.py'],{input:String(doc.bodyHtml||''),encoding:'utf8',timeout:3000,maxBuffer:2_000_000})
  if(result.status!==0) throw new Error('Cannot sanitize editorial HTML')
  const posts=s.length===1&&s[0]==='blog' ? (await cms.find({collection:'posts',limit:100,sort:'-publishedAt',draft:false,overrideAccess:false})).docs : []
  const media=doc.featuredImage
  return <main id="main-content" className="wrap editorial"><h1>{doc.title}</h1>{media&&typeof media==='object'&&typeof media.url==='string'&&media.url.startsWith('/api/media/file/')&&<img src={media.url} alt={media.alt||''}/>}<div dangerouslySetInnerHTML={{__html:result.stdout}}/>{posts.length>0&&<ul>{posts.map(post=><li key={post.id}><Link href={`/blog/${post.slug}/`}>{post.title}</Link></li>)}</ul>}</main>
}
