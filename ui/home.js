
let homeStep=0
const phases=['Citra RGB','Ekstraksi fitur','Klasifikasi','Penjelasan']
const annotation=['Citra masukan · 224 × 224 piksel','Ekstraksi pola · ConvNeXt-Tiny','Klasifikasi · 10 skor keluaran','Penjelasan · Grad-CAM++, LIME, SHAP']
function lensArt(id='scope'){
 const rings=Array.from({length:72},(_,i)=>`<path d="M0-126v${i%6?4:11}" transform="rotate(${i*5})" stroke="${i%6?'#98a8e4':'#91edfa'}" stroke-width="${i%6?1:2}"/>`).join('')
 const specks=Array.from({length:86},(_,i)=>{
 const r=6+Math.sqrt(i/86)*72,u=i*2.39996
 return `<circle cx="${Math.cos(u)*r}" cy="${Math.sin(u)*r}" r="${1+i%6*.69}" fill="${['#eb917a','#f8cdab','#633856','#b4576e'][i%4]}" opacity=".72"/>`
 }).join('')
 const nodes=Array.from({length:38},(_,i)=>[17+i*29%513,26+i*97%231])
 const path=nodes.map(([x,y],i)=>nodes.slice(i+1).map(([a,b])=>Math.hypot(a-x,b-y)<98?`M${x} ${y}L${a} ${b}`:'').join('')).join('')
 const plate=`<path d="M-142 0 -5 -63 Q0 -65 5 -63 L142 0 Q149 4 142 8 L5 71 Q0 73 -5 71 L-142 8 Q-149 4 -142 0Z"/>`
 return `<svg class="lens" viewBox="0 0 556 308" role="img" aria-label="Ilustrasi konseptual lensa optik di atas kisi fitur dengan jaringan simpul">
 <defs>
 <linearGradient id="glass" x2="80%" y2="60%"><stop stop-color="#222c59"/><stop offset=".23" stop-color="#8a80fc"/><stop offset=".49" stop-color="#243572"/><stop offset=".81" stop-color="#243664"/><stop offset="1" stop-color="#56c7dc"/></linearGradient>
 <linearGradient id="rim" x2="1" y2=".7"><stop stop-color="#72e4ff"/><stop offset=".21" stop-color="#edebff"/><stop offset=".49" stop-color="#8b7bff"/><stop offset=".65" stop-color="#363481"/><stop offset="1" stop-color="#a0fff3"/></linearGradient>
 <radialGradient id="optic" cx=".43" cy=".4" r=".6"><stop stop-color="#192847"/><stop offset=".62" stop-color="#172747"/><stop offset=".84" stop-color="#5450a9"/><stop offset=".94" stop-color="#19234e"/><stop offset="1" stop-color="#818ec7"/></radialGradient>
 <radialGradient id="skin"><stop stop-color="#713449"/><stop offset=".28" stop-color="#bf5b60"/><stop offset=".6" stop-color="#dc8178"/><stop offset="1" stop-color="#ffcca6"/></radialGradient>
 <radialGradient id="heat"><stop stop-color="#ffd68e"/><stop offset=".26" stop-color="#fa696c"/><stop offset=".62" stop-color="#9254d6" stop-opacity=".81"/><stop offset="1" stop-color="#3f60ae" stop-opacity="0"/></radialGradient>
 <pattern id="mesh" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 14V0H14" stroke="#bffaff" stroke-width="1" fill="none"/></pattern>
 <clipPath id="sample"><circle r="76"/></clipPath>
 </defs>
 <path d="${path}" stroke="#94bfff" opacity=".19" fill="none"/>
 <g class="particles">${nodes.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%5===0?3:1.65}" fill="${i%2?'#71e9df':'#a998ff'}" opacity=".8"/>`).join('')}</g>
 <g transform="translate(275 225)" class="planes">
 ${[16,0,-16].map((y,i)=>`<g transform="translate(0 ${y})" fill="url(#glass)" fill-opacity="${.45+i*.16}" stroke="url(#rim)" stroke-width="1.5">${plate}</g>`).join('')}
 <g transform="translate(0 -12) scale(1 .47) rotate(45)"><rect x="-98" y="-98" width="196" height="196" fill="url(#mesh)"/></g>
 </g>
 <g class="instrument"><ellipse cx="274" cy="215" rx="87" ry="28" fill="#0d152d" opacity=".45"/>
 <g transform="translate(278 133) rotate(-16) scale(1 .87)">
 <circle cy="13" r="112" fill="url(#glass)" stroke="#859eda" stroke-width="2"/>
 <circle cy="7" r="112" fill="none" stroke="#c0def9" stroke-opacity=".43"/>
 <circle r="112" fill="url(#optic)" stroke="url(#rim)" stroke-width="5"/>
 <circle r="94" fill="#0b1936" stroke="#9baff0" stroke-width=".8"/>
 <circle r="82" fill="url(#glass)" stroke="#b8b2ff"/>
 <g clip-path="url(#sample)"><circle r="76" fill="url(#skin)"/>${specks}
 <path d="M-78 -8Q-23 -36 -14 -73L31 -76Q-8 -28 28 -9T62 62L-80 65Z" fill="#522b56" opacity=".37"/>
 <circle cx="20" cy="6" r="61" fill="url(#heat)" class="hotspot"/>
 <circle r="76" fill="url(#mesh)" opacity=".28"/>
 <path d="M-89 0H89" stroke="#fff" stroke-width="2" class="scanline"/>
 <path d="M-70 -20Q-36 -104 45 -67Q-33 -47 -50 12Z" fill="white" opacity=".17"/></g>
 <g class="dial">${rings}</g>
 <g fill="none" stroke="#edfff8" stroke-width="2.7"><path d="M-35 -19v-14h15M20 -33h15v14M35 19v14H20M-20 33h-15V19"/><path d="M-7 0H7M0 -7V7" opacity=".8"/></g>
 </g></g>
 <g class="lensLink"><path d="M147 115H94l-15 15H25M387 101h60l20-20h65M389 211h79l15 15h50" fill="none" stroke="#90d4fc" stroke-width="1.3" stroke-dasharray="4 4"/>
 <g fill="#121e3a" stroke="#8bcce8"><circle cx="147" cy="115" r="4"/><circle cx="387" cy="101" r="4"/><circle cx="389" cy="211" r="4"/></g></g>
 <g fill="#c7d7f9" font-size="11" font-weight="650" letter-spacing="1.6"><text x="24" y="119">RGB</text><text x="477" y="70">XAI</text><text x="461" y="248">10 KELAS</text></g>
 </svg>`.replaceAll('id="','id="'+id+'-').replaceAll('url(#','url(#'+id+'-')
}
function updateSpot(){
 const v=root.querySelector('.art')
 v.dataset.spot=homeStep
 v.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===homeStep)))
 v.querySelector('.annotation').textContent=annotation[homeStep]
}
function homePage(){
 const a=m(model),ex=by('external_comparison')[0]
 const metrics=[['Akurasi',pct(a.accuracy),amount(a.correct)+' dari '+amount(a.n_test)+' citra',a.accuracy,'target'],['F1 makro',dec(a.macro_f1),'Rerata 10 kelas',a.macro_f1,'layers'],['ROC AUC makro',dec(a.roc_auc_ovr_macro),'Satu lawan semua',a.roc_auc_ovr_macro,'curve'],['Akurasi top-3',pct(a.top3_accuracy),'Label di tiga skor teratas',a.top3_accuracy,'spark']]
 return `<article class="hero ambient">
 <div class="hero-copy"><div class="eyebrow"><i></i> Interactive AI Research Platform</div>
 <h1>Derma<span>Lens</span></h1><h2>Skin Disease Classification &amp;<br> Explainable Artificial Intelligence</h2>
 <div class="actions">${btn('page:dataset','Jelajahi riset '+ic('arrow'),'primary')+btn('page:pipeline',ic('flow')+'Alur penelitian','outline')}</div>
 <div class="hero-links">${link(urls.git,ic('git',16)+'Kode sumber','','')+link(urls.co,'Code Ocean')+btn('page:comparison','Lihat hasil '+ic('arrow',15),'link')}</div></div>
 <div class="art" data-spot="${homeStep}">${lensArt()}<span class="art-caption">Ilustrasi konseptual</span>
 <div class="phase">${phases.map((s,i)=>btn('spot:'+i,s,'',annotation[i]).replace('<button','<button aria-pressed="'+(homeStep===i)+'"')).join(ic('chev',13))}</div>
 <span class="annotation" aria-live="polite">${annotation[homeStep]}</span></div></article>
 <div class="heading home-head"><div><h2>Hasil uji internal</h2><p>ConvNeXt-Tiny · ${amount(a.n_test)} citra · 10 kelas</p></div>${selector()}</div>
 <div class="scores">${metrics.map(([n,v,l,p,i],j)=>btn('page:'+['comparison','classes','curves','comparison'][j],
 `<span class="score-copy"><span>${ic(i,17)}${n}</span><strong>${v}</strong><small>${l}</small></span>
 <svg viewBox="0 0 54 54" width="54" height="54" fill="none" stroke-width="4" aria-hidden="true"><circle cx="27" cy="27" r="22" stroke="currentColor" opacity=".15"/><circle cx="27" cy="27" r="22" stroke="currentColor" pathLength="1" stroke-dasharray="${p} 1" stroke-linecap="round" transform="rotate(-90 27 27)"/></svg>`,'score sc'+j,n+' '+v+' · '+full(model))).join('')}</div>
 <div class="homegrid">
 <article class="box ranking">${title('Peringkat model','Urutan berdasarkan F1 makro validasi.',btn('page:comparison',ic('arrow'),'icon','Lihat perbandingan lengkap'))}
 ${ordered.map(o=>btn('compare:'+o.model,`<span class="rankname">${modelName(o.model)}${o.model===best?chip('Terpilih','mint'):''}</span><strong>${dec(o.val_macro_f1)}</strong><i><b style="background:${colors[o.model]};width:${o.val_macro_f1*100}%"></b></i>`,'rank')).join('')}</article>
 <div class="stack"><article class="box exnote">${title('Uji eksternal ISIC','Dua kelas acuan · 20 citra CC0',chip('Eksploratif','orange'))}<strong>${ex.correct} <small>/ 20 benar</small></strong><p>Keempat model melewatkan seluruh 10 melanoma eksternal. Hasil ini membatasi penerapan di luar dataset internal.</p>
 ${btn('page:external','Periksa prediksi '+ic('arrow',16),'link')}</article>
 ${btn('page:explorer',ic('scan',28)+'<span>Jelajahi Explainable AI<small>Grad-CAM++ · LIME · Partition SHAP</small></span>'+ic('arrow'),'gateway')}</div></div>
 <article class="box reveal">${title('Kinerja per kelas','F1-score pada data internal. Pilih kelas untuk membuka matriks konfusi.')}
 <div class="homeClasses">${by('per_class').sort((a,b)=>b.f1-a.f1).map(c=>btn('class:'+c.class_id,`<span>${short[c.class_id]}</span><i><b style="width:${100*c.f1}%;background:${colors[model]}"></b></i><b>${dec(c.f1)}</b>`,'classbar',classes[c.class_id])).join('')}</div></article>`
}
