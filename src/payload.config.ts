import { buildConfig, type Access, type CollectionConfig, type Field } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import path from 'node:path'

const state = path.resolve('.local')
const secret = process.env.PAYLOAD_SECRET
const database = process.env.PGDATABASE
if (!secret || !/^wpsafemode(?:_verify)?$/.test(database || '')) throw new Error('Configure PAYLOAD_SECRET and the isolated PGDATABASE')
const editor: Access = ({req}) => Boolean(req.user)
const published: Access = ({req}) => req.user ? true : { _status: { equals: 'published' } }
const wpId: Field = {name:'wpId', type:'number', unique:true, admin:{readOnly:true}}
const editorial = (slug:'pages'|'posts'): CollectionConfig => ({
  slug, admin:{useAsTitle:'title'}, versions:{drafts:true},
  access:{read:published, create:editor, update:editor, delete:editor, readVersions:editor},
  fields:[
    {name:'title',type:'text',required:true},
    {name:'slug',type:'text',required:true,unique:true,validate:(v:unknown)=>typeof v==='string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) && (slug==='posts'||!['admin','api'].includes(v)) || 'Use a URL-safe slug'},
    {name:'bodyHtml',type:'textarea',maxLength:2000000,admin:{description:'HTML prikaz se sanitizuje. Obrasci i skripte nisu aktivni.'}},
    {name:'featuredImage',type:'upload',relationTo:'media'},
    {name:'publishedAt',type:'date'}, wpId,
    {name:'sourceURL',type:'text',admin:{readOnly:true}},
  ],
})
export default buildConfig({
  secret, admin:{user:'users',importMap:{baseDir:path.resolve('src')}},
  db:postgresAdapter({pool:process.env.NODE_ENV==='production' ? {host:'db',database,user:'wpsafe',password:process.env.PGPASSWORD} : {host:state,port:55437,database,user:process.env.USER},push:process.env.NODE_ENV!=='production'}),
  collections:[
    {slug:'users',auth:true,access:{read:editor,create:editor,update:editor,delete:editor},fields:[]},
    {slug:'media',upload:{staticDir:path.join(state,database!,'media'),mimeTypes:['image/jpeg','image/png','image/webp','image/gif']},
      access:{read:()=>true,create:editor,update:editor,delete:editor},
      fields:[{name:'alt',type:'text'},wpId,{name:'sourceURL',type:'text',admin:{readOnly:true}}]},
    editorial('pages'),editorial('posts'),
  ],
})
