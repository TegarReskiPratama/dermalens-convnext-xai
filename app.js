export default function({parentElement, data}){
const {tables:D,media}=data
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
const nav=[
 ['home','Ringkasan','Kinerja klasifikasi','Hasil uji internal pada 3.961 citra kulit dari 10 kelas.'],
 ['chart','Perbandingan','Perbandingan model','Empat konfigurasi diuji pada kumpulan citra internal yang sama.'],
 ['matrix','Matriks kesalahan','Matriks kesalahan','Pilih sel untuk menelusuri pasangan label acuan dan prediksi.'],
 ['globe','Uji eksternal','Uji eksternal','20 citra dermoskopi ISIC berlisensi CC0 yang terpisah dari uji internal.'],
 ['layers','Explainable AI','Di balik prediksi','Grad-CAM++, LIME, dan Partition SHAP pada dua contoh eksternal A2.'],
 ['book','Metodologi','Metodologi penelitian','Rancangan eksperimen, sumber data, dan batas interpretasi.']
]
const keys=['A1','A2','B1','B2'], cls=D.class_counts, short=['Dermatitis atopik','Karsinoma sel basal','Lesi mirip keratosis','Eksema','Nevus melanositik','Melanoma','Psoriasis dkk.','Keratosis seboroik dkk.','Tinea dkk.','Kutil dkk.']
const amount=n=>Number(n).toLocaleString('id-ID'), dec=(n,p=4)=>n==null?'—':Number(n).toFixed(p).replace('.',','),pct=(n,p=2)=>dec(100*n,p)+'%'
const m=id=>D.comparison_models.find(d=>d.model===id), by=(key,id=model)=>D[key].filter(d=>d.model===id)
const desc=id=>(id[0]==='B'?'Guard':'Original')+' · '+(id[1]==='1'?'Head-only':'Fine-tuning parsial')
const png=file=>'data:image/png;base64,'+media[file]
let page=0,model='A2',metric='f1',focus=5,unit='n',row=5,col=5,sample='ISIC_0000002',filter='all',explain=1,xgroup='all'
const opts=(entries,current)=>Object.entries(entries).map(([k,v])=>`<option value="${k}" ${String(current)===k?'selected':''}>${v}</option>`).join('')
const btn=(act,txt,style='',tip='')=>`<button type="button" data-do="${act}" class="${style}" ${tip?'aria-label="'+tip+'" title="'+tip+'"':''}>${txt}</button>`
const chip=(s,c='')=>`<span class="chip ${c}">${s}</span>`
const table=(headers,rows)=>`<div class="overflow"><table><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(rr=>`<tr>${rr.map(cell=>`<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
const title=(name,sub='',right='')=>`<div class="section"><div><h2>${name}</h2>${sub?`<p>${sub}</p>`:''}</div>${right}</div>`
const notice=(txt,extra='')=>`<div class="notice ${extra}">${ic('info',18)}<div>${txt}</div></div>`
const segment=(list,key,active,labels=list)=>`<div class="segment">${list.map((k,i)=>btn(key+':'+k,labels[i],active===k?'selected':'')).join('')}</div>`
const wave=`<svg class="wave" aria-hidden="true" viewBox="0 0 300 120" preserveAspectRatio="none">${Array.from({length:17},(_,i)=>`<path d="M0 ${110+i*3} C 80 ${65-i*2},145 ${185-i*6},230 ${65+i*2} S280 ${40+i*2},320 ${10+i*4}" stroke="currentColor" opacity=".19" fill="none" stroke-width=".8"/>`).join('')}</svg>`
function cards(data){return `<div class="cards">${data.map(([k,n,v,s],i)=>`<article class="kpi k${i}">${wave}<div class="kname">${ic(k,19)}${n}</div><strong>${v}</strong><small>${s}</small></article>`).join('')}</div>`}
function header(){
 return `<div class="heading"><div><h1>${nav[page][2]}</h1><p>${nav[page][3]}</p></div>${page<4?`<div class="choice"><span>Model</span>${segment(keys,'model',model)}</div>`:''}</div>`
}
function overview(){
 const a=m(model), ext=by('external_comparison')[0]
 const scores=by('per_class').sort((a,b)=>b[metric]-a[metric])
 const metricNames={f1:'F1-score',precision:'Presisi',recall:'Recall',roc_auc_ovr:'ROC AUC'}
 return cards([['target','Akurasi',pct(a.accuracy),amount(a.correct)+' prediksi benar'],['layers','F1 makro',dec(a.macro_f1),'Rerata 10 kelas'],['pulse','ROC AUC',dec(a.roc_auc_ovr_macro),'Makro · satu lawan semua'],['spark','Akurasi top-3',pct(a.top3_accuracy),'Label ada di 3 skor teratas']])+`
 <div class="split"><article class="box byclass">${title('Kinerja per kelas','Pilih kelas untuk memeriksa kesalahan.',`<select aria-label="Metrik per kelas" id="metric">${opts(metricNames,metric)}</select>`)}
 <div class="bars">${scores.map((o,i)=>btn('class:'+o.class_id,`<span>${short[o.class_id]}</span><i><b style="--val:${o[metric]*100}%;animation-delay:${i*28}ms"></b></i><strong>${dec(o[metric])}</strong>`,'bar',o.name+' · '+metricNames[metric]+' '+dec(o[metric]))).join('')}</div>
 <div class="legend"><span class="dot"></span>${model} · ${desc(model)}<span class="right">Skala 0–1</span></div></article>
 <div class="stack"><article class="box compare">${title('Akurasi model','Uji internal',btn('page:1',ic('arrow'),'icon','Buka perbandingan'))}
 <div class="columns"><div class="axis">${[100,75,50,25,0].map(n=>`<span>${n}%</span>`).join('')}</div>${keys.map(k=>btn('model:'+k,`<i style="height:${m(k).accuracy*100}%"><b>${pct(m(k).accuracy)}</b></i><span>${k}</span>`,k===model?'active':'','Pilih model '+k)).join('')}</div></article>
 <article class="box extcard"><div class="line">${ic('globe',19)}<h2>Uji eksternal</h2>${chip('Eksploratif','orange')}</div>
 <p><b>${ext.correct} dari 20</b> prediksi ${model} benar. Seluruh 10 melanoma terlewat pada sampel ISIC ini.</p>
 ${btn('page:3','Jelajahi kasus '+ic('arrow',16),'link')}</article></div></div>`
}
function comparison(){
 const a=m(model), pair=model[0]+(model[1]==='1'?'2':'1'), gap=100*(a.accuracy-m(pair).accuracy)
 return `<article class="box">${title('Peringkat validasi','Urutan ditentukan oleh F1 makro validasi sebelum membuka hasil uji.',chip('Internal'))}
 ${table(['Model','Konfigurasi','Epoch','F1 validasi','Akurasi uji','F1 makro uji','AUC uji'],D.comparison_models.map(d=>[btn('model:'+d.model,d.model,d.model===model?'model current':'model'),desc(d.model),d.epoch,dec(d.val_macro_f1),pct(d.accuracy),dec(d.macro_f1),dec(d.roc_auc_ovr_macro)]))}
 ${notice(`<b>${model} · ${desc(model)}</b> memperoleh akurasi ${dec(Math.abs(gap),2)} poin persentase lebih ${gap>0?'tinggi':'rendah'} dari ${pair}. Keduanya memakai kondisi ${a.condition} yang sama. A2 dipilih karena meraih F1 validasi tertinggi.`)}</article>
 <article class="box">${title('Rincian metrik uji','Panjang batang menunjukkan skor dari 0 hingga 1.')}
 ${table(['Metrik',...keys],Object.entries({accuracy:'Akurasi',balanced_accuracy:'Recall makro',macro_precision:'Presisi makro',macro_f1:'F1 makro',weighted_f1:'F1 tertimbang',top3_accuracy:'Akurasi top-3',roc_auc_ovr_macro:'ROC AUC makro'}).map(([k,v])=>[v,...keys.map(id=>`<div class="cellbar ${id===model?'here':''}">${dec(m(id)[k])}<i style="width:${m(id)[k]*100}%"></i></div>`)]))}
 </article>${notice('Head-only hanya melatih kepala klasifikasi. Fine-tuning parsial juga menyesuaikan sebagian backbone. Guard membatasi fitur menggunakan masker yang disusun dari data latih untuk menguji kemungkinan pengaruh watermark.')}`
}
function confusion(){
 const mat=by('confusion_matrices'), scores=by('per_class'), r=mat.find(o=>o.actual===row), total=cls[row].test, n=r['pred_'+col], score=scores.find(d=>d.class_id===row)
 return `<div class="matrixLayout"><article class="box">${title('Acuan ↓  ·  Prediksi →','Angka di tepi menunjukkan indeks kelas.',segment(['n','pct'],'unit',unit,['Jumlah','Persen']))}
 <div class="overflow"><div class="gridmat"><span></span>${short.map((s,i)=>`<span title="${s}">${i}</span>`).join('')}
 ${mat.map(d=>`<span title="${cls[d.actual].name}">${d.actual}</span>`+short.map((s,i)=>{
 const v=d['pred_'+i],p=v/cls[d.actual].test
 return `<button data-do="cell:${d.actual}-${i}" aria-label="${short[d.actual]} diprediksi ${s} · ${v} citra" title="${short[d.actual]} → ${s} · ${v}" class="${row===d.actual&&col===i?'picked':''}" style="background:rgba(${d.actual===i?'107,202,180':'171,147,255'},${v?.09+Math.sqrt(p)*.8:.035});color:${p>.38?'#121723':v?'#f8f6ff':'#8e92ac'}">${unit==='n'?v:(v?p<.01?'&lt;1%':pct(p,0):'0%')}</button>`}).join('')).join('')}</div></div>
 <div class="legend"><span class="dot green"></span>Benar<span class="dot"></span>Salah<span class="right">Warna per baris</span></div></article>
 <div class="stack"><article class="box detail">${chip(n===0?'Tidak ada kasus':row===col?'Sesuai acuan':'Salah klasifikasi',n===0?'':row===col?'mint':'orange')}<h2>${short[row]} → ${short[col]}</h2><strong>${amount(n)} / ${amount(total)}</strong><p>${pct(n/total)} dari seluruh citra berlabel ${short[row]} diprediksi sebagai ${short[col]}.</p>
 <div class="legend">Presisi ${dec(score.precision)} · Recall ${dec(score.recall)}</div></article>
 <article class="box index">${title('Indeks kelas')}${short.map((s,i)=>btn('class:'+i,`<span>${i}</span> ${s}`,i===row?'chosen':'',cls[i].name)).join('')}</article></div></div>
 <article class="box">${title('Laporan klasifikasi · '+model,'Metrik dihitung per kelas pada 3.961 citra internal.')}${table(['Kelas','Citra','Presisi','Recall','F1','AUC'],scores.map(d=>[d.name,amount(d.support),dec(d.precision),dec(d.recall),dec(d.f1),dec(d.roc_auc_ovr)]))}</article>`
}

function external(){
 const ext=by('external_comparison')[0], rows=by('external_predictions')
 const pool=rows.filter(p=>filter==='all'||(filter==='miss'?!p.correct:String(p.truth)===filter))
 if(!pool.some(p=>p.isic_id===sample))sample=pool[0].isic_id
 const d=pool.find(x=>x.isic_id===sample), info=D.manifest.find(i=>i.isic_id===sample)
 const top=short.map((s,i)=>[s,d['p'+i],i]).sort((a,b)=>b[1]-a[1])
 return `<article class="box case"><div class="mini">${[['Benar',ext.correct+' / 20'],['Akurasi',pct(ext.accuracy,0)],['Nevus benar',ext.nevus_correct+' / 10'],['Melanoma benar',ext.melanoma_correct+' / 10']].map(([s,v])=>`<div><small>${s}</small><strong>${v}</strong></div>`).join('')}</div>
 ${notice('Keempat model melewatkan seluruh melanoma eksternal. Jumlah sampel kecil dan hanya ada dua kelas acuan. Hasil ini tidak dapat digeneralisasi ke penggunaan klinis.','warn')}</article>
 <div class="split gallery"><article class="box">${title('Galeri ISIC',pool.length+' citra · Pilih foto untuk melihat prediksi.',`<select id="filter" aria-label="Filter galeri">${opts({all:'Semua citra',4:'Nevus',5:'Melanoma',miss:'Prediksi salah'},filter)}</select>`)}
 <div class="photos">${pool.map(p=>btn('sample:'+p.isic_id,`<img src="${png(p.isic_id+'_thumb.png')}" alt="${p.isic_id}"><span class="${p.correct?'ok':''}">${ic(p.correct?'check':'close',13)}</span>`,p.isic_id===sample?'picked':'',p.isic_id+' · '+short[p.truth]+' → '+short[p.predicted])).join('')}</div>
 <div class="legend"><span class="dot green"></span>Benar<span class="dot pink"></span>Salah</div></article>
 <article class="box caseinfo"><div class="sample"><img src="${png(sample+'_thumb.png')}" alt="Citra terpilih"><div>${chip(d.correct?'Benar':'Salah klasifikasi',d.correct?'mint':'orange')}<h2>${sample}</h2><a href="${info.source_url}" rel="noopener noreferrer" target="_blank">ISIC Archive · CC0 ${ic('external',13)}</a></div></div>
 <p>Acuan <b>${cls[d.truth].name}</b></p><p>Prediksi ${model} <b>${cls[d.predicted].name}</b></p>
 <h3>Skor softmax tertinggi</h3>${top.slice(0,3).map(([s,p])=>`<div class="prob"><span>${s}</span><b>${p>0&&p<.0001?'&lt;0,01%':pct(p)}</b><i><b style="--val:${p*100}%"></b></i></div>`).join('')}
 <p>Skor tinggi tetap bisa salah. Model memilih satu dari sepuluh kelas.</p>
 ${D.external_xai_examples.some(v=>v.isic_id===sample)?btn('ex:'+sample,'Buka penjelasan A2 '+ic('arrow',15),'link'):''}</article></div>
 <article class="box">${title('Ringkasan eksternal','Setiap model memakai 20 foto yang sama, tanpa penyesuaian ulang.')}
 ${table(['Model','Benar','Akurasi','Nevus benar','Melanoma benar'],D.external_comparison.map(x=>[x.model,x.correct+'/20',pct(x.accuracy,0),x.nevus_correct+'/10',x.melanoma_correct+'/10']))}
 ${notice('Sumber, pencahayaan, dan tekstur citra dapat berbeda dari kumpulan internal. Pergeseran distribusi merupakan dugaan yang perlu diuji lebih lanjut.','')}</article>`
}
function xai(){
 const o=D.external_xai_examples[explain], panels=['Citra acuan','Grad-CAM++','LIME','Partition SHAP']
 const data=xgroup==='all'?D.xai_macro:D.xai_per_class.filter(v=>v.class_id===+xgroup)
 return `<article class="box xai">${title('Penjelasan visual · A2',o.isic_id+' · ISIC Archive · CC0',segment([1,0],'xai',explain,['Melanoma','Nevus']))}
 <div class="panels">${panels.map((s,i)=>`<div><div class="frame"><img src="${png(o.isic_id+'.png')}" alt="${s} · ${o.reference}" style="left:-${[65,501,937,1372][i]/382*100}%"></div><b>${s}</b></div>`).join('')}</div>
 ${notice(`Acuan <b>${o.reference}</b>. Model A2 memprediksi <b>${o.target}</b> dengan skor ${pct(o.probability)}. Peta menjelaskan prediksi yang keliru ini.`,'warn')}
 <div class="explain">${[['Grad-CAM++','Bagian yang lebih terang menunjukkan aktivasi lebih tinggi pada lapisan fitur terpilih.'],['LIME','Segmen merah mendukung prediksi dan biru menentangnya. Kecocokan lokal R² sebesar '+dec(o.lime_r2,3)+'.'],['Partition SHAP','Merah dan biru menandai kontribusi positif dan negatif dari kelompok piksel terhadap skor prediksi.']].map(([s,v])=>`<div><h3>${s}</h3><p>${v}</p></div>`).join('')}</div>
 <div class="section"><p>Skala berbeda di setiap panel. Dua contoh dipilih berdasarkan urutan ID.</p>${btn('panel:'+o.isic_id,'Unduh panel '+ic('download',16),'link')}</div>
 </article><article class="box">${title('Evaluasi XAI internal','20 citra internal · 2 per kelas · 5 seed. Terpisah dari contoh eksternal.',`<select aria-label="Kelas XAI" id="xgroup"><option value="all">Semua kelas</option>${opts(short,xgroup)}</select>`)}
 ${table(['Model','Metode','Fidelity Δ','ρ ulangan','ρ kecerahan','Waktu (d)'],data.map(d=>[d.model,d.method,dec(d.fidelity_advantage),dec(d.repeat_rho),dec(d.brightness_rho),dec(d.seconds,3)]))}
 <p>Fidelity Δ membandingkan penurunan probabilitas saat area penting ditutup dengan kontrol acak seukuran. Nilai positif berarti dampaknya lebih besar. Korelasi peringkat ρ mendekati 1 menunjukkan urutan yang lebih stabil. Waktu rata-rata dalam detik pada perangkat penelitian.</p></article>`
}
function methods(){
 const sum=k=>amount(cls.reduce((v,c)=>v+c[k],0))
 return `<article class="box intro">${chip('Universitas Muhammadiyah Malang')}<h2>Klasifikasi Penyakit Kulit Menggunakan Arsitektur ConvNeXt dan Explainable Artificial Intelligence</h2><p>Tegar Reski Pratama · Agus Eko Minarno</p>
 <div class="links"><a href="https://codeocean.com/capsule/5886613/tree" target="_blank" rel="noopener">Code Ocean · 5886613 ${ic('external',14)}</a><a href="https://github.com/TegarReskiPratama/dermalens-convnext-xai" target="_blank" rel="noopener">Kode dashboard ${ic('external',14)}</a></div></article>
 <article class="box">${title('Prosedur penelitian')}
 ${[['Audit dan pembagian data','Berkas diperiksa untuk mendeteksi duplikasi sebelum pembagian berbasis kelompok. Empat konfigurasi memakai pembagian data yang sama.'],['Prapemrosesan','Orientasi EXIF dikoreksi. Citra RGB diubah ke 224 × 224 piksel secara bilinear, dibagi 255, dan dinormalisasi dengan rerata (0,485 / 0,456 / 0,406) serta simpangan baku (0,229 / 0,224 / 0,225). Augmentasi hanya saat pelatihan.'],['Pelatihan ConvNeXt-Tiny','A1 dan A2 memakai jaringan asli. B1 dan B2 memakai masker fitur guard dari data latih. Angka 1 menandai pelatihan kepala klasifikasi saja. Angka 2 menandai fine-tuning parsial.'],['Pemilihan dan evaluasi','A2 dipilih berdasarkan F1 makro validasi pada epoch 13. Prediksi adalah kelas dengan skor tertinggi. Inferensi ulang lokal memberi label yang sama dengan arsip untuk setiap citra uji internal pada keempat model.'],['Uji eksternal eksploratif','20 citra ISIC CC0 disaring terhadap ID, SHA-256, dan kemiripan perseptual berkas sumber. Pemisahan per pasien belum dipastikan. Semua model gagal mengenali 10 melanoma eksternal. Median luminans melanoma internal 176,85 dan eksternal 145,27 pada skala 0–255. Perbedaan ini belum membuktikan penyebab kegagalan.']].map(([s,v],i)=>`<div class="step"><span>0${i+1}</span><div><h3>${s}</h3><p>${v}</p></div></div>`).join('')}</article>
 <article class="box">${title('Komposisi data internal','Jumlah citra sesudah pembagian kelompok.')}
 ${table(['Kelas','Latih','Validasi','Uji'],[...cls.map(c=>[c.name,amount(c.train),amount(c.validation),amount(c.test)]),['Total',sum('train'),sum('validation'),sum('test')]])}
 ${notice('DermaLens menampilkan hasil penelitian tersimpan. Aplikasi ini tidak menerima foto pasien atau menjalankan diagnosis. Bobot, citra internal, indeks sampel, dan fitur privat tidak disertakan.')}
 <p>Kontribusi data penelitian dan visualisasi oleh Tegar Reski Pratama dan Agus Eko Minarno · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Grafik disusun ulang untuk dashboard. Citra eksternal berasal dari ISIC Archive · CC0. Sumber tiap foto tersedia di galeri dan berkas manifest.</p></article>`
}
const datasets={comparison_models:'Perbandingan internal',per_class:'Metrik per kelas',confusion_matrices:'Matriks internal',class_counts:'Pembagian citra',external_comparison:'Hasil eksternal',external_predictions:'Prediksi eksternal',external_classification_report:'Metrik eksternal',external_confusion_matrices:'Matriks eksternal',manifest:'Sumber citra ISIC',xai_macro:'XAI internal',xai_per_class:'XAI per kelas',external_xai_examples:'XAI eksternal'}
const findings=[['Bagaimana akurasi model A2?','3.226 dari 3.961 prediksi internal benar (81,44%).','modelA2:0'],['Model mana yang dipilih?','A2 meraih F1 makro validasi tertinggi, 0,7536.','page:1'],['Berapa melanoma yang dikenali A2?','454 dari 470 melanoma internal. Lihat matriks kesalahan.','mel:5'],['Bagaimana pada foto eksternal?','Keempat model melewatkan seluruh 10 melanoma ISIC.','page:3'],['Mengapa prediksi bisa salah?','Jelajahi contoh Grad-CAM++, LIME, dan SHAP.','page:4'],['Bagaimana model dilatih?','Data, prapemrosesan, dan prosedur uji.','page:5']]
function search(q=''){
 const list=findings.filter(t=>q.toLowerCase().trim().split(/\s+/).every(w=>t.slice(0,2).join(' ').toLowerCase().includes(w)))
 root.querySelector('#hits').innerHTML=list.map(([s,v,a])=>btn(a,`<div><b>${s}</b><p>${v}</p></div>${ic('chev')}`,'hit')).join('')||'<p>Coba kata “akurasi”, “melanoma”, atau “SHAP”.</p>'
}
function modal(kind){
 const dialog=root.querySelector('dialog')
 dialog.innerHTML=title(kind==='search'?'Cari temuan':'Unduh data',kind==='search'?'Telusuri pertanyaan dan hasil penelitian.':'Pilih tabel CSV untuk semua model.',btn('close',ic('close'),'icon','Tutup'))+
 (kind==='search'?'<input id="query" placeholder="Cari akurasi, melanoma, SHAP…" aria-label="Cari temuan"><div id="hits"></div>':`<div class="downloads">${Object.entries(datasets).map(([k,t])=>btn('csv:'+k,t+ic('download',16),'hit')).join('')}</div>`)
 dialog.showModal()
 if(kind==='search'){search();root.querySelector('#query').focus()}
}
function save(file,url){
 const a=document.createElement('a');a.download=file;a.href=url;root.append(a);a.click();a.remove()
}
function csv(k){
 const rows=D[k],cols=Object.keys(rows[0]),quote=x=>'"'+String(x??'').replaceAll('"','""')+'"'
 const txt=[cols,...rows.map(o=>cols.map(h=>o[h]))].map(r=>r.map(quote).join(',')).join('\r\n')
 const url=URL.createObjectURL(new Blob(['\ufeff'+txt],{type:'text/csv;charset=utf-8'}))
 save('DermaLens_'+k+'.csv',url);setTimeout(()=>URL.revokeObjectURL(url),2000)
}
function render(top=false){
 const body=[overview,comparison,confusion,external,xai,methods][page]()
 root.innerHTML=`<div id="surface"><aside><div class="brand">${logo}Derma<span>Lens</span></div>
 <div class="navtitle">Analisis</div><nav>${nav.map(([k,s],i)=>(i===3?'<div class="navtitle">Eksplorasi</div>':'')+btn('page:'+i,ic(k,19)+s,page===i?'selected':'')).join('')}</nav>
 <div class="foot"><div class="tagline">${ic('info',16)}<div>Untuk penelitian<br><small>Tidak untuk diagnosis</small></div></div>
 <div class="profile"><span>TR</span><div>Tegar Reski Pratama<small>Informatika · UMM</small></div></div></div></aside>
 <div class="body"><header>${btn('menu',ic('menu'),'icon mobile','Buka navigasi')}<div class="crumb">${ic('folder',17)}ConvNeXt-Tiny ${ic('chev',14)}<b>${nav[page][1]}</b></div>
 ${btn('search',ic('search',17)+'<span>Cari temuan</span><kbd>/</kbd>','find','Cari temuan')+btn('download',ic('download',17)+'<span>Unduh data</span>','download','Unduh data')}</header>
 <main>${header()}${body}<footer>DermaLens · ConvNeXt-Tiny & XAI <span>Untuk penelitian · Tidak untuk diagnosis</span></footer></main></div></div><dialog></dialog>`
 if(top){root.scrollIntoView({block:'start',behavior:'instant'});root.querySelector('#surface').scrollTop=0}
}
root.onclick=e=>{
 const b=e.target.closest('[data-do]')
 if(!b){if(e.target.tagName==='DIALOG')e.target.close();else if(!e.target.closest('aside'))root.querySelector('aside').classList.remove('open');return}
 const [k,v]=b.dataset.do.split(':')
 let top=false
 switch(k){
 case 'menu':return root.querySelector('aside').classList.toggle('open')
 case 'page':page=+v;top=true;break
 case 'model':model=v;break
 case 'modelA2':model='A2';page=0;top=true;break
 case 'mel':model='A2'
 case 'class':row=col=+v;top=page!==2;page=2;break
 case 'cell':[row,col]=v.split('-').map(Number);break
 case 'unit':unit=v;break
 case 'sample':sample=v;break
 case 'ex':explain=D.external_xai_examples.findIndex(o=>o.isic_id===v);page=4;top=true;break
 case 'xai':explain=+v;break
 case 'download':case 'search':return modal(k)
 case 'close':return root.querySelector('dialog').close()
 case 'csv':return csv(v)
 case 'panel':return save('A2_'+v+'.png',png(v+'.png'))
 }
 render(top)
}
root.onchange=e=>{const x=e.target;if(x.id==='metric')metric=x.value;else if(x.id==='filter')filter=x.value;else if(x.id==='xgroup')xgroup=x.value;else return;render()}
root.oninput=e=>{if(e.target.id==='query')search(e.target.value)}
const onKey=e=>{
 if(!root.isConnected)return
 if(e.key==='/'&&!root.querySelector('dialog').open&&!e.ctrlKey&&!e.metaKey){e.preventDefault();modal('search')}
 if(e.key==='Escape')root.querySelector('aside').classList.remove('open')
 if(e.key==='Enter'&&e.target.id==='query')root.querySelector('.hit')?.click()
}
document.addEventListener('keydown',onKey)
render()
return ()=>document.removeEventListener('keydown',onKey)
}
