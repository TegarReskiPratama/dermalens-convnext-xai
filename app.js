export default function({parentElement, data}){
const {tables:D}=data
const root=parentElement.querySelector('#dl')
const icons={
home:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
chart:'M4 19V9m5 10V4m6 15V8m5 11v-5',matrix:'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18',
layers:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
scan:'M8 3H4v5m12-5h4v5M4 16v5h4m12-5v5h-4M2 12h20M8 9q4-6 8 0M8 15q4 6 8 0',
book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0zm-2 6 6 6',
arrow:'M4 12h16m-6-6 6 6-6 6',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.2',
target:'M20 11a8.5 8.5 0 1 1-7-7m2 8a3.5 3.5 0 1 1-3.5-3.5M12 12l9-9m0 0v4m0-4h-4',
spark:'M10 3q-1 8-8 9 7 1 8 9 1-8 8-9-7-1-8-9zM19 2v6m-3-3h6',
pulse:'M2 12h5l3-8 4 16 3-8h5',close:'M5 5l14 14M19 5 5 19',menu:'M3 5h18M3 12h18M3 19h18',
check:'m4 12 5 5L20 6',external:'M13 3h8v8M21 3 11 13M9 5H4v15h15v-5',
chev:'m9 6 6 6-6 6',folder:'M3 5h7l2 2h9v13H3z',globe:'M2 12h20M12 2q-8 10 0 20 8-10 0-20M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0'}
const ic=(k,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`
const logo=`<svg class="mark" width="38" height="38" viewBox="0 0 40 40" fill="none" aria-hidden="true">${[0,60,120].map((a,i)=>`<ellipse cx="20" cy="20" rx="9" ry="17" transform="rotate(${a} 20 20)" stroke="${['#cdbdff','#99a6ff','#67e6cf'][i]}" stroke-width="2.3"/>`).join('')}<circle cx="20" cy="20" r="3" fill="#eef1ff"/></svg>`
const keys=['A1','A2','B1','B2'], cls=D.class_counts, short=['Dermatitis atopik','Karsinoma sel basal','Lesi mirip keratosis','Eksema','Nevus melanositik','Melanoma','Psoriasis dkk.','Keratosis seboroik dkk.','Tinea dkk.','Kutil dkk.']
const amount=n=>Number(n).toLocaleString('id-ID'), dec=(n,p=4)=>n==null?'—':Number(n).toFixed(p).replace('.',','),pct=(n,p=2)=>dec(100*n,p)+'%'
const m=id=>D.comparison_models.find(d=>d.model===id), by=(key,id=model)=>D[key].filter(d=>d.model===id)
const opts=(entries,current)=>Object.entries(entries).map(([k,v])=>`<option value="${k}" ${String(current)===k?'selected':''}>${v}</option>`).join('')
const btn=(act,txt,style='',tip='')=>`<button type="button" data-do="${act}" class="${style}" ${tip?'aria-label="'+tip+'" title="'+tip+'"':''}>${txt}</button>`
const chip=(s,c='')=>`<span class="chip ${c}">${s}</span>`
const table=(headers,rows)=>`<div class="overflow" tabindex="0" role="region" aria-label="Tabel data"><table><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(rr=>`<tr>${rr.map(cell=>`<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
const title=(name,sub='',right='')=>`<div class="section"><div><h2>${name}</h2>${sub?`<p>${sub}</p>`:''}</div>${right}</div>`
const notice=(txt,extra='')=>`<div class="notice ${extra}">${ic('info',18)}<div>${txt}</div></div>`
const segment=(list,key,active,labels=list)=>`<div class="segment">${list.map((k,i)=>btn(key+':'+k,labels[i],active===k?'selected':'')).join('')}</div>`

Object.assign(icons,{
  flow:'M8 5h9a4 4 0 0 1 0 8H7a3 3 0 0 0 0 6h9M8 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M16 16h6v6h-6z',
  db:'M3 6a9 4 0 1 0 18 0 9 4 0 1 0-18 0M3 6v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0',
  shield:'M12 2l9 4v6q0 6-9 10-9-4-9-10V6zM8 12l3 3 5-6',
  tune:'M4 6h6m4 0h6M4 12h10m4 0h2M4 18h2m4 0h10M10 4v4m6 2v4M8 16v4',
  compare:'M3 4h18v16H3zM12 4v16M6 14V9m12 1v5',
  dot:'M6 5h14M6 12h14M6 19h14M2 5h.5M2 12h.5M2 19h.5',
  curve:'M3 3v18h18M6 17q0-11 14-12M9 16l1-1m3-3 1-1m3-3 1-1',
  eye:'M2 12q10-17 20 0-10 17-20 0zM9 12a3 3 0 1 1 6 0 3 3 0 1 1-6 0',
  user:'M4 21a8 7 0 0 1 16 0M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
  theme:'M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0M12 2v20M16 6v12M19 9v6',
  panel:'M3 4h18v16H3zM9 4v16M17 9l-3 3 3 3',
  expand:'M8 3H3v5m13-5h5v5M8 21H3v-5m13 5h5v-5',
  git:'M9 21v-4l1-2c-4 0-7-2-7-6 0-1 0-3 2-4L5 2l4 2q3-1 6 0l4-2v3q2 2 2 4c0 4-3 6-7 6l1 2v4M9 19H6c-3 0-2-3-5-3'
})
const groups=['Ikhtisar riset','Pengembangan model','Evaluasi model','Explainable AI','Dokumentasi']
const pages={
 home:[0,'home','Beranda','Ringkasan penelitian'],
 pipeline:[0,'flow','Alur penelitian','Dari citra ke penjelasan'],
 dataset:[0,'db','Eksplorasi dataset','Eksplorasi dataset'],
 architecture:[1,'layers','Arsitektur','Arsitektur ConvNeXt-Tiny'],
 guard:[1,'shield','Watermark Guard','Analisis Watermark Guard'],
 config:[1,'tune','Konfigurasi','Konfigurasi pelatihan'],
 history:[1,'pulse','Riwayat pelatihan','Riwayat pelatihan'],
 comparison:[2,'chart','Perbandingan','Perbandingan model'],
 classes:[2,'dot','Kinerja per kelas','Kinerja per kelas'],
 matrix:[2,'matrix','Matriks konfusi','Confusion Matrix — Matriks Konfusi'],
 curves:[2,'curve','ROC dan kalibrasi','ROC, presisi–recall, dan kalibrasi'],
 external:[2,'globe','Uji eksternal','Validasi eksternal ISIC'],
 explorer:[3,'scan','Eksplorasi XAI','Di balik prediksi model'],
 xai:[3,'target','Evaluasi XAI','Evaluasi kuantitatif XAI'],
 tradeoff:[3,'compare','Perbandingan XAI','Perbandingan metode XAI'],
 findings:[4,'spark','Temuan','Temuan penelitian'],
 limitations:[4,'info','Keterbatasan','Keterbatasan dan arah riset'],
 methodology:[4,'book','Metode dan referensi','Metodologi dan referensi'],
 artifacts:[4,'folder','Artefak riset','Artefak dan reproduksibilitas'],
 about:[4,'user','Tentang penelitian','Tentang penelitian']
}
const urls={git:'https://github.com/TegarReskiPratama/dermalens-convnext-xai',co:'https://codeocean.com/capsule/3446858/tree/v1',doi:'https://doi.org/10.24433/CO.5886613.v1',data:'https://www.kaggle.com/datasets/ismailpromus/skin-diseases-image-dataset/data',isic:'https://www.isic-archive.com/',cc:'https://creativecommons.org/licenses/by/4.0/'}
const disclaimer='DermaLens merupakan platform visualisasi hasil penelitian klasifikasi penyakit kulit berbasis Artificial Intelligence dan Explainable AI. Platform ini dikembangkan untuk tujuan akademik dan penelitian, bukan sebagai alat diagnosis medis atau pengganti pemeriksaan tenaga kesehatan.'
const study='Klasifikasi Penyakit Kulit Menggunakan Arsitektur ConvNeXt dan Explainable Artificial Intelligence'
const classes=['Atopic Dermatitis','Basal Cell Carcinoma','Benign Keratosis-like Lesions','Eczema','Melanocytic Nevi','Melanoma','Psoriasis and Related Diseases','Seborrheic Keratoses and Other Benign Tumors','Tinea and Other Fungal Infections','Warts and Other Viral Infections']
const colors=Object.fromEntries(keys.map(k=>[k,'var(--'+k.toLowerCase()+')']))
const full=id=>(id[0]==='A'?'Original':'Watermark Guard')+' – '+(id[1]==='1'?'Head-Only':'Partial Fine-Tuning')+' ('+id+')'
const best=D.comparison_models.find(x=>x.rank_validation===1).model
const ordered=[...D.comparison_models].sort((a,b)=>a.rank_validation-b.rank_validation)
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const png=file=>'app/static/'+encodeURIComponent(file)
const link=(url,label,style='',ico='external')=>`<a class="${style}" href="${url}" target="_blank" rel="noopener noreferrer">${label}${ico?ic(ico,15):''}</a>`
const modelName=k=>`<span class="model-key"><i style="background:${colors[k]}"></i>${full(k)}</span>`
const sets={all_metrics:'Seluruh metrik uji',resolutions:'Resolusi citra',probes:'Uji perturbasi',contrasts:'Kontras eksperimen',xai_fit:'Kecocokan lokal',
 comparison_models:'Perbandingan internal',metrics:'Metrik tambahan',per_class:'Metrik per kelas',confusion_matrices:'Matriks internal',curves:'Titik ROC dan presisi–recall',calibration:'Kalibrasi',class_counts:'Pembagian citra',external_comparison:'Hasil eksternal',external_predictions:'Prediksi eksternal',external_classification_report:'Metrik eksternal',external_confusion_matrices:'Matriks eksternal',manifest:'Sumber citra ISIC',xai_macro:'XAI internal',xai_per_class:'XAI per kelas',external_xai_examples:'XAI eksternal',history:'Riwayat pelatihan',config:'Konfigurasi',dataset:'Audit kelas',guard:'Ringkasan Guard',audit:'Audit citra',environment:'Lingkungan eksperimen',xai_fraction:'XAI per fraksi',xai_seed:'XAI per seed'
}
function preference(k,fallback){try{return localStorage.getItem('dl2_'+k)||fallback}catch{return fallback}}
function persist(k,v){try{localStorage.setItem('dl2_'+k,v)}catch{}}
const osLight=matchMedia('(prefers-color-scheme:light)'),lowMotion=matchMedia('(prefers-reduced-motion:reduce)'),small=matchMedia('(max-width:1050px)')
let theme=preference('theme','dark'),reduce=preference('motion','system'),compact=preference('compact','0')==='1'
let page='home',model=best,observer=null,dispose=[],drawer=false,seen=new Set(),previous=''
const modelPages='architecture guard config history comparison classes matrix curves external xai tradeoff'.split(' ')
function appearance(){
 root.dataset.theme=theme==='system'?(osLight.matches?'light':'dark'):theme
 root.dataset.motion=reduce==='off'||lowMotion.matches?'off':'on'
}
function save(file,url){
 const a=document.createElement('a');a.download=file;a.href=url;root.append(a);a.click();a.remove()
}
function blobFile(file,blob){const u=URL.createObjectURL(blob);save(file,u);setTimeout(()=>URL.revokeObjectURL(u),5000)}
function exportRows(k){
 const rows=k==='all_metrics'?D.comparison_models.map(r=>({...r,...by('metrics',r.model)[0]})):(D[k]||[])
 return rows.map(r=>({...r,...(keys.includes(r.model)?{model_name:full(r.model)}:{}),
  ...(k==='external_xai_examples'?{model:'A2',model_name:full('A2')}:{}),
  ...(k==='curves'?evCoordinates(r):{}),
  ...(classes[r.class_id]?{class_label:classes[r.class_id]}:{})}))
}
function csv(k){
 const rows=exportRows(k)
 if(!rows.length)return openModal('Data tidak tersedia',notice('Tabel ini tidak tersedia dalam rilis penelitian.'))
 const cols=[...new Set(rows.flatMap(Object.keys))], quote=v=>'"'+String(typeof v==='object'&&v!==null?JSON.stringify(v):v??'').replaceAll('"','""')+'"'
 const txt=[cols,...rows.map(o=>cols.map(h=>o[h]))].map(r=>r.map(quote).join(',')).join('\r\n')
 blobFile('DermaLens_'+k+'.csv',new Blob(['\ufeff'+txt],{type:'text/csv;charset=utf-8'}))
}
function saveChart(svg,name,format='svg'){
 if(!svg)return
 const copy=svg.cloneNode(true)
 const nodes=[svg,...svg.querySelectorAll('*')]
 ;[copy,...copy.querySelectorAll('*')].forEach((n,i)=>{
  const st=getComputedStyle(nodes[i])
  n.removeAttribute('style')
  for(const prop of ['color','fill','stroke','stroke-width','stroke-linejoin','stroke-linecap','font-size','font-weight','text-anchor','dominant-baseline','fill-opacity','stroke-opacity','opacity','stop-color','stop-opacity'])n.style.setProperty(prop,st.getPropertyValue(prop))
  n.style.fontFamily='Arial, sans-serif'
  if(n.hasAttribute('stroke-dasharray')&&n.hasAttribute('pathLength'))n.removeAttribute('stroke-dasharray')
 })
 let {width:w,height:h}=svg.viewBox.baseVal
 if(!w||!h){w=svg.clientWidth||960;h=svg.clientHeight||520}
 copy.setAttribute('width',w);copy.setAttribute('height',h)
 const rect=document.createElementNS('http://www.w3.org/2000/svg','rect')
 rect.setAttribute('width','100%');rect.setAttribute('height','100%');rect.setAttribute('fill',getComputedStyle(root).getPropertyValue('--box').trim())
 copy.prepend(rect)
 const xml=new XMLSerializer().serializeToString(copy)
 const blob=new Blob([xml],{type:'image/svg+xml;charset=utf-8'})
 if(format==='svg')return blobFile(name+'.svg',blob)
 const u=URL.createObjectURL(blob),image=new Image()
 image.onload=()=>{
  const c=document.createElement('canvas');c.width=w*2;c.height=h*2
  c.getContext('2d').drawImage(image,0,0,c.width,c.height);URL.revokeObjectURL(u)
  c.toBlob(b=>{if(b)blobFile(name+'.png',b)})
 }
 image.onerror=()=>{URL.revokeObjectURL(u);openModal('Ekspor PNG gagal',notice('Gunakan pilihan SVG untuk menyimpan grafik.'))}
 image.src=u
}
function openModal(text,html){
 const d=root.querySelector('dialog')
 d.innerHTML=title(text,'',btn('close',ic('close'),'icon','Tutup'))+html
 d.setAttribute('aria-label',text); if(!d.open)d.showModal()
 d.scrollTop=0
}
function downloads(){
 openModal('Unduh artefak',`<div class="actions"><a class="primary" href="app/static/DermaLens.pdf" download>${ic('download',16)} Ringkasan PDF</a>${btn('json','Semua tabel · JSON','outline')}</div><h3>Tabel CSV</h3><div class="downloads">${Object.entries(sets).filter(([k])=>D[k]?.length).map(([k,t])=>btn('csv:'+k,t+ic('download',15),'hit')).join('')}</div>`)
}
function settings(){
 openModal('Tampilan',`<h3>Tema warna</h3>${segment(['dark','light','system'],'theme',theme,['Gelap','Terang','Sistem'])}<h3>Animasi</h3>${segment(['system','off'],'motion',reduce,['Ikuti sistem','Kurangi gerak'])}<p>Pilihan ini disimpan di peramban. Preferensi pengurangan gerak perangkat selalu dihormati.</p>`)
}
function search(q=''){
 const all=[...Object.entries(pages).map(([id,[g,,s,h]])=>[s,groups[g]+' · '+h,'page:'+id]),
 ...keys.map(k=>[full(k),'Akurasi '+pct(m(k).accuracy)+' · F1 validasi '+dec(m(k).val_macro_f1),'compare:'+k]),
 ...classes.map((s,i)=>[s,short[i]+' · '+amount(cls[i].test)+' citra uji','class:'+i]),
 ['Bagaimana akurasi model A2?',full(best)+' · '+amount(m(best).correct)+' dari '+amount(m(best).n_test)+' citra internal benar','compare:'+best],
 ['Melanoma eksternal','0 dari 10 melanoma dikenali oleh setiap model pada sampel ISIC.','page:external'],
 ['Grad-CAM++, LIME, Partition SHAP','Penjelasan visual pada citra eksternal ISIC','page:explorer'],
 ['Fidelity, stabilitas dan waktu XAI','Evaluasi lima seed dan variasi fraksi piksel','page:xai'],
 ['ROC AUC, precision recall, ECE, Brier Score, log loss','Probabilitas dan kalibrasi model','page:curves'],
 ['Precision, recall dan F1-score','Metrik per kelas','page:classes'],
 ['Watermark, duplikasi dan pHash','Pemeriksaan kualitas data','page:dataset'],
 ['DOI 10.24433/CO.5886613.v1','Code Ocean dan cara mereproduksi hasil','page:artifacts'],
 ['Learning rate, epoch, optimizer, batch size','Pengaturan eksperimen','page:config']]
 const words=q.toLowerCase().trim().split(/\s+/)
 const results=all.filter(t=>words.every(w=>t.slice(0,2).join(' ').toLowerCase().includes(w)))
 root.querySelector('#hits').innerHTML=results.map(([s,v,a])=>btn(a,`<div><b>${s}</b><p>${v}</p></div>${ic('chev')}`,'hit')).join('')||'<p>Tidak ada hasil. Coba “melanoma”, “A2”, atau “SHAP”.</p>'
}
function selector(){
 return `<label class="selector"><span style="background:${colors[model]}"></span><select id="model" aria-label="Pilih konfigurasi model">${keys.map(k=>`<option value="${k}" ${k===model?'selected':''}>${full(k)}</option>`).join('')}</select>${ic('chev',15)}</label>`
}
function navigation(){
 return `<aside aria-label="Navigasi riset" id="sidebar">
 <div class="brandline">${btn('page:home',logo+'<span>Derma<b>Lens</b></span>','brand','Beranda DermaLens')}${btn('menu',ic('panel'),'icon collapse','Ubah lebar menu')}${btn('menu',ic('close'),'icon mobile','Tutup menu')}</div>
 <nav>${groups.map((group,i)=>`<div class="navgroup"><div class="navtitle">${group}</div>${Object.entries(pages).filter(([,v])=>v[0]===i).map(([id,[,icon,label]])=>btn('page:'+id,ic(icon,18)+'<span>'+label+'</span>',page===id?'selected':'',label)).join('')}</div>`).join('')}</nav>
 ${btn('page:about','<span class="avatar">TR</span><span>Tegar Reski Pratama<small>Informatika · UMM</small></span>','profile','Profil peneliti')}</aside>`
}
function toolbar(){
 return `<header>${btn('menu',ic('menu'),'icon mobile','Buka menu')}${btn('menu',ic('panel'),'icon expand','Perluas menu')}
 <div class="crumb">${btn('page:home',ic('home',16),'','Beranda')}${ic('chev',13)}<span>${groups[pages[page][0]]}</span>${ic('chev',13)}<b>${pages[page][2]}</b></div>
 ${btn('search',ic('search',17)+'<span>Cari di DermaLens</span><kbd>/</kbd>','find','Cari di DermaLens')}
 ${btn('settings',ic('theme',19),'icon','Tema dan animasi')}
 ${btn('download',ic('download',17)+'<span>Unduh data</span>','download','Unduh data')}</header>`
}
function footer(){
 return `<footer><div><b>DermaLens 2.0</b> · Diperbarui 19 Desember 2026<br>Tegar Reski Pratama · Teknik Informatika · Universitas Muhammadiyah Malang</div>
 <div class="actions">${link(urls.git,'GitHub')+link(urls.co,'Code Ocean')+link(urls.data,'Dataset')+btn('page:methodology','Referensi','link')}</div><p>${disclaimer}</p></footer>`
}
// @pages

function content(){
 switch(page){
  case 'home':return homePage()
  case 'pipeline':return pipelinePage()
  case 'dataset':case 'architecture':case 'guard':case 'config':case 'history':return development(page)
  case 'comparison':case 'classes':case 'matrix':case 'curves':return evaluations(page)
  case 'external':case 'explorer':case 'xai':case 'tradeoff':return explainPage(page)
  default:return library(page)
 }
}
function effects(){
 observer?.disconnect()
 observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  target.classList.toggle('visible',isIntersecting)
  if(isIntersecting)target.classList.add('entered')
 }),{threshold:0.04})
 root.querySelectorAll('.reveal,.ambient').forEach(e=>observer.observe(e))
}
function render(top=false){
 const active=document.activeElement
 const focus=active&&root.contains(active)?[active.id,active.dataset.do]:[]
 const navScroll=root.querySelector('nav')?.scrollTop||0
 const moved=page!==previous
 dispose.splice(0).forEach(f=>f())
 appearance()
 const heading=page==='home'?'':`<div class="heading"><div><div class="eyebrow">${groups[pages[page][0]]}</div><h1>${pages[page][3]}</h1></div>${modelPages.includes(page)?selector():''}</div>`
 root.innerHTML=`<div id="surface" class="${compact?'compact':''}">${navigation()}<div class="body">${toolbar()}<main tabindex="-1" class="${moved&&!seen.has(page)?'arrival':''}">${heading}${content()}${footer()}</main></div></div><dialog></dialog>`
 root.dataset.page=page
 root.classList.toggle('first-visit',!previous)
 const nav=root.querySelector('nav'),sel=nav.querySelector('.selected')
 nav.scrollTop=navScroll
 sel?.setAttribute('aria-current','page')
 if(sel&&(sel.offsetTop<nav.scrollTop||sel.offsetTop+sel.clientHeight>nav.scrollTop+nav.clientHeight))nav.scrollTop=sel.offsetTop-nav.clientHeight/2
 const main=root.querySelector('main')
 if(top||previous&&moved){root.scrollIntoView({block:'start',behavior:'instant'});main.focus({preventScroll:true})}
 else if(!moved&&focus.some(Boolean)){
  const dest=focus[0]?root.querySelector('#'+CSS.escape(focus[0])):root.querySelector('[data-do="'+CSS.escape(focus[1])+'"]')
  dest?.focus({preventScroll:true})
 }
 if(page==='pipeline')mountPipeline()
 if(pages[page][0]===1||page==='dataset')mountDevelopment(page)
 if(['external','explorer','xai','tradeoff'].includes(page))mountExplain(page)
 if(page==='curves')mountCurves()
 if(page==='matrix')mountMatrix()
 drawer=false;previous=page;seen.add(page);effects()
}
function menu(force){
 const surf=root.querySelector('#surface')
 if(!small.matches&&force===undefined){
  compact=!compact;persist('compact',compact?'1':'0');surf.classList.toggle('compact',compact)
  root.querySelector(compact?'.expand':'.collapse')?.focus()
  return
 }
 drawer=force??!drawer
 surf.classList.toggle('panel-open',drawer)
 surf.querySelector('.body').inert=drawer
 if(drawer)root.querySelector('.selected')?.focus()
 else if(small.matches)root.querySelector('header .mobile')?.focus()
}
function showSearch(){
 openModal('Cari di DermaLens','<input id="query" type="search" placeholder="Cari model, kelas, metrik, atau temuan…" aria-label="Kata kunci pencarian"><div id="hits"></div>')
 search();root.querySelector('#query').focus()
}
root.onclick=e=>{
 const button=e.target.closest('[data-do]')
 if(!button){
  if(e.target.tagName==='DIALOG'&&e.target===root.querySelector('dialog'))e.target.close()
  if(drawer&&!e.target.closest('aside'))menu(false)
  return
 }
 const [action,v,arg]=button.dataset.do.split(':')
 let top=false
 switch(action){
 case 'page':if(!Object.hasOwn(pages,v))return;page=v;top=true;break
 case 'compare':model=v;page='comparison';top=true;break
 case 'menu':return menu()
 case 'settings':return settings()
 case 'theme':case 'motion':{
  if(action==='theme')theme=v;else reduce=v
  persist(action,v);appearance();settings()
  return root.querySelector('[data-do="'+action+':'+v+'"]')?.focus()
 }
 case 'search':return showSearch()
 case 'download':return downloads()
 case 'csv':return csv(v)
 case 'json':return blobFile('DermaLens.json',new Blob([JSON.stringify(Object.fromEntries(Object.keys(D).map(k=>[k,exportRows(k)])))],{type:'application/json'}))
 case 'close':return root.querySelector('dialog').close()
 case 'scene':return jumpToScene(+v)
 case 'stage':return detailStage(+v)
 case 'class':evRow=evCol=+v;top=page!=='matrix';page='matrix';break
 case 'unit':evUnit=v;break
 case 'cell':evRow=+v;evCol=+arg;break
 case 'metric':evMetric=v;render();root.querySelector('#evComparison').scrollIntoView({block:'start'});return
 case 'chart':{
  const name=v==='curveSVG'?evKind+(evKind==='cal'?'':'-kelas-'+evCurve):v==='compareSVG'?'perbandingan-'+evMetric:v
  return saveChart(root.querySelector('#'+v),name,arg)
 }
 case 'expand':return expandPlot(v)
 case 'matrixChart':return downloadMatrix(v)
 case 'spot':homeStep=+v;return updateSpot()
 default:return
 }
 render(top)
}
root.onchange=e=>{
 const field=e.target
 switch(field.id){
 case 'model':model=field.value;break
 case 'classMetric':evClassMetric=field.value;break
 case 'classOrder':evOrder=field.value;break
 case 'metricKey':evMetric=field.value;break
 case 'curveClass':evCurve=+field.value;break
 case 'curveKind':evKind=field.value;break
 default:return
 }
 render()
}
root.oninput=e=>{if(e.target.id==='query')search(e.target.value)}
const onKey=e=>{
 if(!root.isConnected)return
 if(e.key==='Escape'&&drawer){menu(false);return}
 if(e.key==='Enter'&&e.target.id==='query'){root.querySelector('.hit')?.click();return}
 if(e.target.closest?.('input,textarea,select,[contenteditable]')||root.querySelector('dialog')?.open)return
 if(e.key==='/'||(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();showSearch()}
}
const closeDrawer=()=>{if(drawer)menu(false)}
osLight.addEventListener('change',appearance);lowMotion.addEventListener('change',appearance);small.addEventListener('change',closeDrawer)
document.addEventListener('keydown',onKey)
render()
return ()=>{
 observer?.disconnect();dispose.splice(0).forEach(f=>f());document.removeEventListener('keydown',onKey)
 osLight.removeEventListener('change',appearance);lowMotion.removeEventListener('change',appearance);small.removeEventListener('change',closeDrawer)
}
}
