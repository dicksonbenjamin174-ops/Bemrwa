import {createServer} from 'node:http'
import {createHmac,randomUUID,timingSafeEqual} from 'node:crypto'
import {mkdir,readFile,readdir,writeFile,rename} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve,join} from 'node:path'

const publicDir = fileURLToPath(new URL('./public/',import.meta.url))
const dataDir = resolve(process.env.BEMRWA_DATA_DIR || fileURLToPath(new URL('./data/',import.meta.url)))
const quotesDir = join(dataDir,'quotes')
const applicationsDir = join(dataDir,'applications')
const photosDir = join(dataDir,'photos')
const contentFile = join(dataDir,'content.json')
await Promise.all([quotesDir,photosDir,applicationsDir].map(directory=>mkdir(directory,{recursive:true})))
const key = process.env.BEMRWA_STAFF_KEY || ''
const secure = process.env.BEMRWA_SECURE_COOKIE === '1'
const quoteFields = ['company','email','phone','cargo','destination']
const jobFields = ['name','email','phone','position','experience']
const routes = new Set(['/','/about','/services','/fleet','/safety','/corporate','/contact','/quotation','/careers','/staff-portal'])
const types = {'index.html':'text/html; charset=utf-8','style.css':'text/css; charset=utf-8','app.js':'text/javascript; charset=utf-8','logo.png':'image/png','hero.jpg':'image/jpeg'}
types['favicon.png'] = 'image/png'
types['founder.jpg'] = types['team.jpg'] = types['dickson.jpg'] = 'image/jpeg'
types['road.jpg'] = types['port.jpg'] = 'image/jpeg'
types['sitemap.xml'] = 'application/xml; charset=utf-8'
const initial = {services:[
  ['Road freight transportation','Road transport planned around collection, delivery and route requirements.'],
  ['Commercial cargo transportation','Cargo transport scoped to load characteristics and handling requirements.'],
  ['Corporate transportation contracts','Transport arrangements for recurring business requirements.'],
  ['Distribution and delivery','Delivery planning around customer locations and receiving windows.'],
  ['Fleet solutions','Vehicle selection and planning based on load and route.'],
  ['Logistics support','Coordination of collection, transit and delivery details.']
].map(([title,description])=>({title,description,published:false})),fleet:[]}
const failures = new Map()
const quoteAttempts = new Map()

function fail(status,message) { throw Object.assign(Error(message),{status}) }
function ok(res,value,status=200) {
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'})
  res.end(JSON.stringify(value))
}
function send(res,body,type,status=200,extra={}) {
  res.writeHead(status,{'Content-Type':type,...extra})
  res.end(body)
}
async function body(req,limit) {
  const chunks = []
  let size = 0
  for await (const chunk of req.iterator({destroyOnReturn:false})) {
    size += chunk.length
    if (size > limit) { req.resume(); fail(413,'The upload is too large.') }
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}
async function json(req) {
  const bytes = await body(req,100_000)
  try { return JSON.parse(bytes.toString('utf8')) } catch { fail(400,'Invalid JSON.') }
}
async function multipart(req) {
  const type = req.headers['content-type'] || ''
  if (!type.startsWith('multipart/form-data;')) fail(415,'Submit the form as multipart data.')
  const bytes = await body(req,5_300_000)
  try { return await new Response(bytes,{headers:{'Content-Type':type}}).formData() }
  catch { fail(400,'The form could not be read.') }
}
function same(a,b) {
  const left = Buffer.from(a), right = Buffer.from(b)
  return left.length === right.length && timingSafeEqual(left,right)
}
const signature = timestamp => createHmac('sha256',key).update(timestamp).digest('hex')
function signedIn(req) {
  if (key.length < 24) return false
  const session = req.headers.cookie?.split(';').map(item=>item.trim()).find(item=>item.startsWith('bemrwa_session='))?.split('=')[1]
  const [expires,digest] = session?.split('.') ?? []
  return Number(expires) > Date.now() && typeof digest === 'string' && same(signature(expires),digest)
}
const cookie = (value,maxAge) => 'bemrwa_session='+value+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+maxAge+(secure?'; Secure':'')
function throttle(req,buckets,limit) {
  const now = Date.now()
  for (const [ip,value] of buckets) if (value.until <= now) buckets.delete(ip)
  const ip = req.socket.remoteAddress
  const value = buckets.get(ip) ?? {count:0,until:now+60_000}
  if (value.count >= limit) fail(429,'Too many attempts. Please try again in a minute.')
  value.count++
  buckets.set(ip,value)
}
async function readContent() {
  try { return JSON.parse(await readFile(contentFile,'utf8')) }
  catch (error) { if (error.code === 'ENOENT') return initial; throw error }
}
async function saveJson(file,value) {
  const temp = file+'.'+randomUUID()+'.tmp'
  await writeFile(temp,JSON.stringify(value,null,2),{flag:'wx',mode:0o600})
  await rename(temp,file)
}
async function upload(file,allowPdf=false) {
  if (!file || typeof file === 'string' || !file.size) return null
  if (file.size > 5_000_000) fail(413,'Files must be 5 MB or smaller.')
  const bytes = Buffer.from(await file.arrayBuffer())
  if (bytes.subarray(0,3).equals(Buffer.from([255,216,255]))) return {ext:'jpg',type:'image/jpeg',bytes}
  if (bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return {ext:'png',type:'image/png',bytes}
  if (allowPdf && bytes.subarray(0,5).toString()==='%PDF-') return {ext:'pdf',type:'application/pdf',bytes}
  fail(400,allowPdf?'Choose a PDF, JPEG or PNG file.':'Choose a JPEG or PNG photograph.')
}
const photoPattern = /^\/media\/([\da-f-]{36}\.(?:jpg|png))$/
const refPattern = /^BEM-(?:JOB-)?[\da-f-]{36}$/
function clean(value,max=250) { return typeof value === 'string' ? value.trim().slice(0,max) : '' }

export async function handleRequest(req,res) {
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','same-origin')
  res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; style-src 'self'")
  try {
    const path = new URL(req.url,'http://local').pathname.replace(/\/$/,'') || '/'
    const get = req.method === 'GET'
    const post = req.method === 'POST'
    if (post && req.headers['sec-fetch-site'] === 'cross-site') fail(403,'Cross-site submission is unavailable.')
    if (get && path === '/api/content') {
      const {services,fleet} = await readContent()
      return ok(res,{services:services.filter(item=>item.published),fleet})
    }
    if (post && ['/api/quotes','/api/applications'].includes(path)) {
      throttle(req,quoteAttempts,8)
      const form = await multipart(req)
      const application = path === '/api/applications'
      const fields = application ? jobFields : quoteFields
      const directory = application ? applicationsDir : quotesDir
      const record = Object.fromEntries(fields.map(name=>[name,clean(form.get(name),['cargo','experience'].includes(name)?3000:250)]))
      if (fields.some(name=>name!=='experience'&&!record[name])) fail(400,'Complete all required fields.')
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email)) fail(400,'Enter a valid email address.')
      const attachment = application ? await upload(form.get('attachment'),true) : null
      if (application && !attachment) fail(400,'Attach your CV.')
      const reference = (application ? 'BEM-JOB-' : 'BEM-')+randomUUID()
      const filename = attachment && reference+'.'+attachment.ext
      if (attachment) await writeFile(join(directory,filename),attachment.bytes,{flag:'wx',mode:0o600})
      await saveJson(join(directory,reference+'.json'),{...record,reference,receivedAt:new Date().toISOString(),attachment:filename || null})
      return ok(res,{reference},201)
    }
    if (post && path === '/api/staff/login') {
      if (key.length < 24) fail(503,'Staff access is awaiting setup.')
      throttle(req,failures,8)
      const payload = await json(req)
      if (typeof payload?.key !== 'string' || !same(payload.key,key)) fail(401,'The access key is incorrect.')
      const expiry = String(Date.now()+8*60*60*1000)
      res.setHeader('Set-Cookie',cookie(expiry+'.'+signature(expiry),28800))
      return ok(res,{signedIn:true})
    }
    if (path.startsWith('/api/staff/')) {
      if (!signedIn(req)) fail(401,'Sign in to continue.')
      if (post && path === '/api/staff/logout') {
        res.setHeader('Set-Cookie',cookie('',0))
        return ok(res,{signedIn:false})
      }
      if (get && ['/api/staff/quotes','/api/staff/applications'].includes(path)) {
        const directory = path === '/api/staff/applications' ? applicationsDir : quotesDir
        const files = (await readdir(directory)).filter(name=>name.endsWith('.json'))
        const records = await Promise.all(files.map(async name=>JSON.parse(await readFile(join(directory,name),'utf8'))))
        return ok(res,records.sort((a,b)=>b.receivedAt.localeCompare(a.receivedAt)))
      }
      if (get && path.startsWith('/api/staff/attachment/')) {
        const reference = path.split('/').pop()
        if (!refPattern.test(reference)) fail(404,'Attachment unavailable.')
        const directory = reference.startsWith('BEM-JOB-') ? applicationsDir : quotesDir
        const record = JSON.parse(await readFile(join(directory,reference+'.json'),'utf8'))
        if (!record.attachment) fail(404,'Attachment unavailable.')
        return send(res,await readFile(join(directory,record.attachment)),'application/octet-stream',200,{'Content-Disposition':'attachment; filename="'+record.attachment+'"','Cache-Control':'no-store'})
      }
      if (get && path === '/api/staff/content') return ok(res,await readContent())
      if (post && path === '/api/staff/content') {
        const payload = await json(req)
        if (!Array.isArray(payload?.services) || !Array.isArray(payload?.fleet) || payload.services.length>100 || payload.fleet.length>100) fail(400,'Provide services and fleet arrays with up to 100 entries each.')
        const services = payload.services.map(item=>({title:clean(item?.title),description:clean(item?.description,1500),published:item?.published===true}))
        const fleet = payload.fleet.map(item=>({
          title:clean(item?.title),capacity:clean(item?.capacity),specifications:clean(item?.specifications,1500),
          description:clean(item?.description,1500),image:clean(item?.image)
        }))
        if ([...services,...fleet].some(item=>!item.title) || fleet.some(item=>item.image&&!photoPattern.test(item.image))) fail(400,'Each record needs a title. Use an uploaded photo path for fleet images.')
        await saveJson(contentFile,{services,fleet})
        return ok(res,{saved:true})
      }
      if (post && path === '/api/staff/photo') {
        const form = await multipart(req)
        const photo = await upload(form.get('photo'))
        if (!photo) fail(400,'Select a photograph.')
        const name = randomUUID()+'.'+photo.ext
        await writeFile(join(photosDir,name),photo.bytes,{flag:'wx'})
        return ok(res,{image:'/media/'+name},201)
      }
    }
    const photo = path.match(photoPattern)
    if (get && photo) {
      const {fleet} = await readContent()
      if (!signedIn(req) && !fleet.some(item=>item.image===path)) fail(404,'Photo unavailable.')
      return send(res,await readFile(join(photosDir,photo[1])),photo[1].endsWith('.png')?'image/png':'image/jpeg',200,{'Cache-Control':'no-store'})
    }
    const asset = path.slice(1)
    if (get && Object.hasOwn(types,asset)) return send(res,await readFile(join(publicDir,asset)),types[asset])
    if (get && !path.startsWith('/api/') && !path.startsWith('/media/')) {
      return send(res,await readFile(join(publicDir,'index.html')),types['index.html'],routes.has(path)?200:404)
    }
    fail(404,'Page unavailable.')
  } catch (error) {
    if (!error.status && error.code!=='ENOENT') console.error(error)
    ok(res,{error:error.status?error.message:error.code==='ENOENT'?'File unavailable.':'The server could not complete the request.'},error.status ?? (error.code==='ENOENT'?404:500))
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createServer(handleRequest)
  server.requestTimeout = 30_000
  server.listen(Number(process.env.PORT || 8080),process.env.BEMRWA_HOST || '127.0.0.1',()=>console.log('BEMRWA website is listening on port '+server.address().port))
}
