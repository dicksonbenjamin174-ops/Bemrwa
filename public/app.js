const main = document.querySelector('#main')
const menu = document.querySelector('#menu')
const path = location.pathname.replace(/\/$/, '') || '/'
document.querySelector('#year').textContent = new Date().getFullYear()
document.querySelectorAll('a[href]').forEach(link => {
  if (link.getAttribute('href') === path) link.setAttribute('aria-current', 'page')
})
let heroTimer
function setupHero() {
  const banner = document.querySelector('.hero')
  const toggle = banner.querySelector('[data-toggle]')
  const controls = banner.querySelectorAll('[data-slide]')
  let active = 0
  function show(index) {
    active = index
    banner.dataset.photo = String(index)
    controls.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)))
  }
  function play(enabled) {
    clearInterval(heroTimer)
    heroTimer = enabled ? setInterval(()=>show((active+1)%controls.length),6000) : undefined
    toggle.textContent = enabled ? 'Pause' : 'Play'
  }
  controls.forEach((button,i)=>button.onclick=()=>{show(i);play(false)})
  toggle.onclick=()=>play(!heroTimer)
  play(!matchMedia('(prefers-reduced-motion: reduce)').matches)
}

const email = 'benjaminrwaitama@bemrwa.co.tz'
const salesEmail = 'dicksonbenjamin@bemrwa.com'
const sales = '<div class="sales-list"><h2>Sales Team</h2><ul><li><div><strong>Dickson Benjamin</strong><br>Head of Sales</div><div><a href="tel:+225768277951">+225 768 277 951</a><br><a href="mailto:'+salesEmail+'">'+salesEmail+'</a></div></li><li><strong>Benjamin Rwaitama</strong><a href="tel:+225754367365">+225 754 367 365</a></li><li><strong>Marius Simon</strong><a href="tel:+225655843181">+225 655 843 181</a></li></ul></div>'
const coverage = '<div><span class="kicker">Cargo coverage</span><h2>Cargo transport within Tanzania and from across Africa</h2><p class="lead">Our primary business is moving cargo between regions across Tanzania. We also collect cargo from other African countries for delivery throughout Tanzania. Port pickups are available from Dar es Salaam and Mombasa.</p></div>'
const quote = '<a class="button" href="/quotation">Request a Quotation</a>'
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))
const section = (html, light = false) => '<section class="section '+(light?'light':'')+'"><div class="wrap">'+html+'</div></section>'
const head = (title, summary) => '<section class="pagehead compact"><div class="wrap"><h1>'+title+'</h1><p>'+summary+'</p></div></section>'
const grid = items => '<div class="grid">'+items.map(item => '<article class="card">'+(item.image ? '<img loading="lazy" src="'+esc(item.image)+'" alt="'+esc(item.title)+'">' : '')+'<h3>'+esc(item.title)+'</h3><p>'+esc(item.description)+'</p></article>').join('')+'</div>'
const invitation = '<section class="strip compact"><div class="wrap split"><div><h2>Plan your next shipment</h2><p>Share your cargo, route and timing so we can review your requirements.</p></div><div class="actions">'+quote+'</div></div></section>'
const commitments = [
  {title:'Road safety',description:'Plan journeys with attention to road conditions, cargo characteristics and safe driving.'},
  {title:'Vehicle maintenance',description:'Prioritise vehicle readiness through inspections and maintenance planning.'},
  {title:'Driver professionalism',description:'Emphasise responsible driving, clear communication and professional conduct.'},
  {title:'Cargo protection',description:'Consider how cargo should be loaded, secured and handled from collection to delivery.'},
  {title:'Regulatory compliance',description:'Review applicable transport and documentation requirements for each assignment.'},
  {title:'Environmental responsibility',description:'Consider efficient routes and sound maintenance when planning transport.'}
]
const fields = [
  ['company','Name or company name'],['email','Email address','email'],
  ['phone','Phone number','tel'],['cargo','Cargo description','textarea'],['destination','Delivery destination']
]
const jobFields = [
  ['name','Full name'],['email','Email address','email'],['phone','Phone number','tel'],
  ['position','Position of interest'],['experience','Tell us about your experience','textarea',true],
  ['attachment','CV (PDF, JPEG or PNG, up to 5 MB)','file']
]
const field = ([name, label, type='text', optional]) => {
  const required = optional ? '' : ' required'
  const full = ['textarea','file'].includes(type) ? ' class="full"' : ''
  const input = type === 'textarea' ? '<textarea name="'+name+'" maxlength="3000"'+required+'></textarea>' :
    '<input name="'+name+'" type="'+type+'" '+(type === 'file' ? 'accept=".pdf,.jpg,.jpeg,.png"' : 'maxlength="250"')+required+'>'
  return '<label'+full+'>'+label+input+'</label>'
}
const fleetPhoto = '<img class="fleet-photo" src="/hero.jpg" alt="Illustrative freight truck on a Tanzanian road" loading="lazy"><p class="subtle">Illustrative transport image</p>'

async function render() {
  const response = await fetch('/api/content')
  if (!response.ok) throw Error('Website content could not be loaded.')
  const {services, fleet} = await response.json()
  const serviceList = services.length ? grid(services) : '<p class="lead">Tell us what you need moved, where it needs to go and when. We’ll review your transport requirements with you.</p>'
  const pages = {
    '/': '<section class="hero" data-photo="0"><div class="hero-images" aria-hidden="true"><span></span><span></span><span></span></div><div class="wrap"><span class="kicker">Transport &amp; logistics in Tanzania</span><h1>Delivering Reliability.<br>Connecting Businesses.</h1><p>Region-to-region cargo transport across Tanzania and cross-border freight from across Africa into Tanzania. We also collect cargo from the ports of Dar es Salaam and Mombasa.</p><div class="actions">'+quote+'<a class="button outline" href="/services">Our Services</a></div><div class="hero-controls" role="group" aria-label="Homepage photos"><button type="button" data-slide aria-label="Freight trucks" aria-pressed="true">1</button><button type="button" data-slide aria-label="Regional road transport" aria-pressed="false">2</button><button type="button" data-slide aria-label="Port cargo transport" aria-pressed="false">3</button><button type="button" data-toggle>Pause</button></div></div></section>'+
      section('<div class="split"><div><span class="kicker">Company overview</span><h2>Transport for business since 2008</h2><p class="lead">Benjamin Rwaitama founded BEMRWA Company Limited, which began operating in 2008.</p><a class="link" href="/about">About BEMRWA</a></div>'+coverage+'</div>')+
      section('<span class="kicker">Our services</span><h2>Start with your transport requirements</h2>'+serviceList+'<div class="actions"><a class="button dark" href="/services">Explore Our Services</a></div>',true)+
      section('<h2>Why choose BEMRWA</h2>'+grid([{title:'Clear scope',description:'Align on cargo, pickup and delivery requirements before a job is agreed.'},{title:'Safety and reliability',description:'Put vehicle readiness, responsible driving and cargo protection at the centre of planning.'},{title:'Accountability',description:'Set clear communication expectations from the initial enquiry through delivery.'}]))+
      section('<div class="split"><div><span class="kicker">Our fleet</span><h2>Match the vehicle to the load</h2><p class="lead">Share cargo dimensions, weight and loading requirements to discuss vehicle suitability.</p><a class="link" href="/fleet">Explore Our Fleet</a></div><div>'+fleetPhoto+'</div></div>',true)+
      section('<div class="split"><div><h2>Safety and reliability</h2><p class="lead">Explore our commitments to road safety, vehicle readiness and responsible cargo handling.</p><a class="link" href="/safety">Safety &amp; Compliance</a></div><div><h2>Corporate partnerships</h2><p class="lead">Discuss recurring transport needs, procurement requirements and tender opportunities.</p><a class="link" href="/corporate">Corporate Clients</a></div></div>')+invitation+
      section('<div class="split"><div><h2>Contact BEMRWA</h2><p><a href="mailto:'+email+'">'+email+'</a></p><p>P.O. Box 16201, Tanzania</p></div>'+sales+'</div>'),
    '/about': head('About Us','BEMRWA Company Limited is a transport and logistics company in Tanzania.')+
      section('<div class="split profile"><div><span class="kicker">Our story</span><h2>Founded by Benjamin Rwaitama</h2><p class="lead">BEMRWA Company Limited began operating in 2008 under founder Benjamin Rwaitama. Today, the company focuses on moving cargo between Tanzania’s regions as well as bringing cargo into Tanzania from across Africa. BEMRWA also collects cargo from the ports of Dar es Salaam and Mombasa.</p></div><figure><img src="/founder.jpg" alt="Portrait of founder Benjamin Rwaitama"><figcaption>Benjamin Rwaitama · Founder &amp; CEO</figcaption></figure></div>')+
      section('<div class="split"><div><h2>Vision</h2><p>To be a trusted, competitive transport and logistics partner for businesses in Tanzania.</p></div><div><h2>Mission</h2><p>To support businesses with safe, efficient transport and clear communication throughout each assignment.</p></div></div>')+
      section('<h2>Core values</h2>'+grid(['Integrity','Reliability','Professionalism','Safety','Accountability','Efficiency'].map(title=>({title}))),true)+
      section('<div class="split"><div><h2>Management philosophy</h2><p>Define responsibilities, review requirements before committing and communicate changes promptly.</p></div><div><h2>Customer satisfaction</h2><p>Listen to each customer’s requirements, agree on expectations and use feedback to improve future assignments.</p></div></div>')+invitation,
    '/services': head('Our Services','Discuss your cargo, route, schedule and delivery requirements with BEMRWA.')+section(coverage)+section(serviceList,true)+invitation,
    '/fleet': head('Our Fleet','Vehicle suitability starts with cargo size, weight, loading requirements and route conditions.')+
      section(fleet.length ? grid(fleet.map(vehicle=>({title:vehicle.title,image:vehicle.image,description:[vehicle.capacity,vehicle.specifications,vehicle.description].filter(Boolean).join(' · ')}))) : '<div class="split"><div><h2>Vehicle requirements</h2><p class="lead">Contact us to discuss vehicle types, carrying capacity and loading arrangements for your assignment.</p></div><div>'+fleetPhoto+'</div></div>')+invitation,
    '/safety': head('Safety &amp; Compliance','Our commitments when planning transport and handling commercial cargo.')+section(grid(commitments),true)+invitation,
    '/corporate': head('Corporate Clients &amp; Tenders','Discuss transport requirements for corporate procurement, recurring assignments and tender opportunities.')+
      section('<div class="split"><div><h2>Corporate transport enquiries</h2><p>Share your expected volumes, routes, frequency, delivery windows and reporting requirements.</p></div><div><h2>Tenders and prequalification</h2><p>Send your scope of work, submission deadline and documentation requirements to <a href="mailto:'+email+'">'+email+'</a>.</p></div></div>')+invitation,
    '/contact': head('Contact Us','Speak with BEMRWA Company Limited about corporate transport and logistics.')+
      section('<div class="split profile"><div>'+sales+'<h3>Company enquiries</h3><p><a href="mailto:'+email+'">'+email+'</a></p><p>P.O. Box 16201, Tanzania</p>'+quote+'</div><figure><img src="/dickson.jpg" alt="Portrait of Dickson Benjamin, Head of Sales"><figcaption>Dickson Benjamin · Head of Sales</figcaption></figure></div>')+
      section('<div class="split profile"><div><h2>Plan your shipment with our team</h2><p class="lead">Share your collection point, destination and cargo details when you get in touch.</p></div><figure><img loading="lazy" src="/team.jpg" alt="Illustration of logistics staff planning a delivery route"><figcaption>Illustrative logistics team image</figcaption></figure></div>',true),
    '/quotation': head('Request a Quotation','Tell us what you need transported so we can review your enquiry.')+
      section('<form class="form" id="quotation">'+fields.map(field).join('')+'<button class="button" type="submit">Submit Enquiry</button><p id="quote-status" class="full status notice" role="status"></p></form>'),
    '/careers': head('Careers at BEMRWA','Submit a general application for future opportunities at BEMRWA Company Limited.')+
      section('<form class="form" id="application">'+jobFields.map(field).join('')+'<p class="full subtle">BEMRWA uses your application and CV to assess your suitability for employment opportunities.</p><button class="button" type="submit">Submit Application</button><p id="application-status" class="full status notice" role="status"></p></form>'),
    '/staff-portal': head('Staff Portal','Review quotation requests and manage website content.')+
      section('<form class="form" id="login"><label class="full">Staff access key<input type="password" name="key" autocomplete="current-password" required></label><button class="button">Sign In</button><p class="full status notice" id="staff-status" role="status"></p></form><div id="staff"></div>')
  }
  main.innerHTML = pages[path] ?? head('Page unavailable','Use the navigation to find the page you need.')
  clearInterval(heroTimer)
  if (path === '/') setupHero()
  if (path !== '/') document.title = (main.querySelector('h1')?.textContent ?? 'BEMRWA')+' | BEMRWA Company Limited'
  if (path === '/quotation') setupSubmission('#quotation','#quote-status','/api/quotes','Enquiry')
  if (path === '/careers') setupSubmission('#application','#application-status','/api/applications','Application')
  if (path === '/staff-portal') setupStaff()
}

async function api(url, options) {
  const response = await fetch(url, options)
  const result = await response.json()
  if (!response.ok) throw Error(result.error || 'The request could not be completed.')
  return result
}

function setupSubmission(formId,statusId,endpoint,label) {
  const form = document.querySelector(formId)
  const status = document.querySelector(statusId)
  form.onsubmit = async event => {
    event.preventDefault()
    const button = form.querySelector('button')
    button.disabled = true
    status.textContent = 'Submitting…'
    try {
      const result = await api(endpoint,{method:'POST',body:new FormData(form)})
      status.textContent = label+' received. Your reference is '+result.reference+'.'
      form.reset()
    } catch (error) {
      status.textContent = error.message+' You can also contact '+email+'.'
    } finally { button.disabled = false }
  }
}

function setupStaff() {
  const login = document.querySelector('#login')
  const status = document.querySelector('#staff-status')
  const staff = document.querySelector('#staff')
  async function dashboard() {
    const [quotes, applications, content] = await Promise.all([api('/api/staff/quotes'),api('/api/staff/applications'),api('/api/staff/content')])
    login.hidden = true
    staff.innerHTML = '<button class="button dark" id="logout">Sign Out</button><h2>Website content</h2>'+
      '<p>Set a service to published only after confirming the company provides it. Add verified fleet records and upload approved photographs.</p>'+
      '<form id="editor" class="stack"><h3>Services</h3><div id="services-editor"></div><button type="button" class="button dark" id="add-service">Add Service</button><h3>Fleet</h3><div id="fleet-editor"></div><button type="button" class="button dark" id="add-vehicle">Add Vehicle</button><div><button class="button">Save Content</button></div><p id="editor-status" class="status notice" role="status"></p></form>'+
      '<form id="photo" class="form"><label>Fleet photograph<input name="photo" type="file" accept=".jpg,.jpeg,.png" required></label><button class="button dark">Upload Photo</button><p id="photo-status" class="full status notice" role="status"></p></form>'+
      '<h2>Quotation enquiries</h2>'+staffRecords(quotes,'company',[...fields,['contact','Contact person'],['quantity','Cargo weight or quantity'],['collection','Collection location'],['date','Expected transportation date'],['instructions','Additional instructions']],'supporting document')+
      '<h2>Job applications</h2>'+staffRecords(applications,'name',jobFields,'CV')
    document.querySelector('#logout').onclick = async () => { await api('/api/staff/logout',{method:'POST'}); location.reload() }
    const editor = document.querySelector('#editor')
    const groups = {
      services: [['title','Service name'],['description','Description','textarea',true],['published','Publish this service','checkbox']],
      fleet: [['title','Vehicle type'],['capacity','Carrying capacity','text',true],['specifications','Specifications','textarea',true],['description','Capabilities','textarea',true],['image','Uploaded photo path','text',true]]
    }
    function addRecord(group, item={}) {
      const row = document.createElement('fieldset')
      row.className = 'admin-row form'
      row.innerHTML = '<legend>'+(group==='services'?'Service':'Vehicle')+'</legend>'+groups[group].map(spec=>spec[2]==='checkbox'?
        '<label><input type="checkbox" name="published"> Publish this service</label>':field(spec)).join('')+'<button type="button" class="button dark">Remove</button>'
      for (const [name] of groups[group]) {
        const input = row.querySelector('[name="'+name+'"]')
        if (input.type==='checkbox') input.checked = item[name] === true
        else input.value = item[name] ?? ''
      }
      row.querySelector('button').onclick = () => row.remove()
      document.querySelector('#'+group+'-editor').append(row)
    }
    for (const name of Object.keys(groups)) content[name].forEach(item=>addRecord(name,item))
    document.querySelector('#add-service').onclick = () => addRecord('services')
    document.querySelector('#add-vehicle').onclick = () => addRecord('fleet')
    editor.onsubmit = async event => {
      event.preventDefault()
      const feedback = document.querySelector('#editor-status')
      try {
        const body = JSON.stringify(Object.fromEntries(Object.keys(groups).map(group=>[
          group,Array.from(document.querySelector('#'+group+'-editor').children,row=>Object.fromEntries(
            Array.from(row.querySelectorAll('input,textarea'),input=>[input.name,input.type==='checkbox'?input.checked:input.value])
          ))
        ])))
        await api('/api/staff/content',{method:'POST',headers:{'Content-Type':'application/json'},body})
        feedback.textContent = 'Website content saved.'
      } catch (error) { feedback.textContent = error.message }
    }
    document.querySelector('#photo').onsubmit = async event => {
      event.preventDefault()
      const feedback = document.querySelector('#photo-status')
      try {
        const result = await api('/api/staff/photo',{method:'POST',body:new FormData(event.currentTarget)})
        const input = Array.from(document.querySelectorAll('#fleet-editor [name=image]')).reverse().find(field=>!field.value)
        if (input) input.value = result.image
        feedback.textContent = input ? 'Photo added to the vehicle. Save Content to publish it.' : 'Photo uploaded. Paste this path into a vehicle record: '+result.image
      } catch (error) { feedback.textContent = error.message }
    }
  }
  login.onsubmit = async event => {
    event.preventDefault()
    try {
      await api('/api/staff/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:login.elements.key.value})})
      login.reset()
      await dashboard()
    } catch (error) { status.textContent = error.message }
  }
  dashboard().catch(() => {})
}

function staffRecords(records,title,recordFields,attachmentLabel) {
  if (!records.length) return '<p>No submissions received.</p>'
  return records.map(item=>'<article class="admin-row"><h3>'+esc(item.reference)+' · '+esc(item[title])+'</h3><p>'+esc(item.receivedAt)+'</p><dl>'+
    recordFields.filter(([name])=>name!=='attachment' && item[name]).map(([name,label])=>'<dt>'+label+'</dt><dd>'+esc(item[name])+'</dd>').join('')+'</dl>'+
    (item.attachment ? '<a href="/api/staff/attachment/'+encodeURIComponent(item.reference)+'">Download '+attachmentLabel+'</a>' : '')+'</article>').join('')
}

render().catch(error => { main.textContent = error.message })
