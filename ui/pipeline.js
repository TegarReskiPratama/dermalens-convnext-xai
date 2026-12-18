// The narrative uses a fixed comparison cohort. It does not change the global model selector.
const journey=(()=>{
 const pad=i=>String(i+1).padStart(2,'0')
 const audit=D.audit[0], winner=m(best), cfg=id=>by('config',id)[0], setup=cfg(best)
 const ext=by('external_comparison',best)[0], photos=by('external_predictions',best)
 const count=key=>cls.reduce((n,r)=>n+r[key],0)
 const splits=['train','validation','test'].map(count)
 const cases=by('xai_macro',best)
 const nSeeds=new Set(D.xai_seed.map(r=>r.seed)).size
 const candidate=D.external_xai_examples.find(r=>r.isic_id==='ISIC_0000002')
 const melanoma=photos.filter(r=>r.truth===5).length
 const ratio='70 ∶ 15 ∶ 15'
 const specimen=`${amount(audit.clean)} citra`
 const splitResult=`${amount(splits[0])} citra latih, ${amount(splits[1])} validasi dan ${amount(splits[2])} uji.`
 const groupsLabel=`${amount(audit.groups)} kelompok kemiripan`
 const modelResult=`${full(best)} mencatat akurasi ${pct(winner.accuracy)} pada ${amount(winner.n_test)} citra uji internal.`
 const externalResult=`${ext.correct} dari ${ext.n} prediksi benar, termasuk ${ext.melanoma_correct} dari ${melanoma} melanoma.`
 const pp=(a,b)=>dec(100*(m(a).accuracy-m(b).accuracy),2)
 const metric=(key,method)=>cases.find(r=>r.method===method)[key]
 const tags=['Pengantar','Dataset','Mutu data','Arsitektur','Rancangan','Pelatihan','Kinerja','XAI','Uji ISIC','Simpulan']

 // Each step pairs a research question with an artifact and a pointer to its successor.
 const steps=[
  ['Akuisisi dataset','db','dataset','audit',
   'Menghimpun citra kulit berlabel untuk klasifikasi multikelas.',
   'Skin Diseases Image Dataset dari Kaggle.', 'Inventaris berkas per folder kelas.',
   `${cls.length} kelas acuan.`,'Peneliti mencatat setiap berkas sumber dan mengaitkannya dengan label kelas.',
   `${amount(audit.raw)} citra mentah untuk pemeriksaan awal.`],
  ['Validasi berkas dan label','check','dataset','audit',
   'Memastikan citra dapat dibaca dan label dapat dipetakan.',
   `${amount(audit.raw)} berkas sumber.`,'Pemeriksaan keterbacaan berkas dan pemetaan label.',
   `ID kelas 0 hingga ${cls.length-1}.`,'Setiap berkas diperiksa sebelum penghitungan statistik dan perbandingan isi.',
   `Audit menemukan ${amount(audit.damaged)} citra rusak. Konflik label diperiksa lagi pada berkas identik.`],
  ['Eksplorasi data','chart','dataset','dataset',
   'Mengukur ketimpangan jumlah citra antarkelas.',
   'Inventaris citra dan label.', 'Tabulasi frekuensi dan pemeriksaan ukuran citra.',
   `${cls.length} kelas. Modalitas diperkirakan berdasarkan kelas.`,
   'Jumlah per kelas dibandingkan sebelum dan sesudah pembersihan. Resolusi dihitung dari citra bersih.',
   `Tersedia ${amount(D.resolutions.length)} kombinasi lebar dan tinggi. Kelas terbesar berisi ${amount(Math.max(...D.dataset.map(r=>r.total)))} citra bersih.`],
  ['Deteksi duplikat','compare','dataset','audit',
   'Membedakan salinan identik dari kandidat yang tampak serupa.',
   'Berkas sumber dan label kelas.', 'SHA-256 untuk salinan identik dan pHash untuk kemiripan visual.',
   `pHash ${audit.hash_size**2} bit dengan jarak Hamming ≤ ${audit.hamming_threshold}.`,
   'Berkas dengan hash identik diperiksa labelnya. Pasangan visual yang mirip membentuk kelompok untuk pembagian data.',
   `${amount(audit.exact_duplicates)} duplikat berlabel sama dan ${amount(audit.near_pairs)} pasangan kandidat serupa. Jumlah pasangan berbeda dari jumlah citra.`],
  ['Audit watermark','shield','guard','audit',
   'Memeriksa kemungkinan model memanfaatkan tanda sumber sebagai petunjuk kelas.',
   'Citra dan templat dari data latih.', 'Pencocokan templat multiskala dan pemeriksaan EasyOCR pada subset pengembangan.',
   `Tiga templat dan ${amount(audit.development)} citra pengembangan.`,
   'Detektor menandai kandidat per citra. Ringkasan memakai populasi bersih. Hanya kandidat latih yang lolos pemeriksaan mutu digunakan untuk membentuk masker Guard.',
   `Terdeteksi pada ${amount(audit.detected)} citra dan meragukan pada ${amount(audit.uncertain)} citra. Detektor belum divalidasi secara independen.`],
  ['Pembersihan data','tune','dataset','audit',
   'Menghindari penghitungan berulang dan target yang bertentangan.',
   'Kelompok berkas identik hasil SHA-256.', 'Deduplikasi dan karantina konflik label.',
   'Satu salinan untuk setiap kelompok identik dengan label konsisten.',
   `Peneliti menyisihkan ${amount(audit.exact_duplicates)} salinan berlebih dan ${amount(audit.label_conflicts)} berkas dengan konflik label. Deteksi watermark tidak otomatis menggugurkan citra.`,
   `${specimen} bersih dengan ${cls.length} kelas acuan.`],
  ['Pembagian berbasis kelompok','flow','dataset','class_counts',
   'Mengurangi kebocoran citra serupa antara pelatihan, validasi dan pengujian.',
   `${specimen} dalam ${groupsLabel}.`,'Pembagian dengan mempertahankan keutuhan kelompok kemiripan.',
   `Rasio target ${ratio} dan seed ${setup.seed}.`,
   'Seluruh anggota kelompok masuk ke bagian yang sama. Pengelompokan ini belum menjamin setiap pasien hanya muncul di satu bagian.',
   splitResult],
  ['Prapemrosesan citra','scan','dataset','config',
   'Menyeragamkan orientasi, dimensi dan skala masukan.',
   'Citra dari ketiga bagian dataset.', 'Koreksi orientasi EXIF, konversi RGB dan interpolasi bilinear.',
   `${setup.image_size} × ${setup.image_size} piksel. Statistik ImageNet μ = (${setup.mean}) dan σ = (${setup.std}).`,
   'Citra disesuaikan ukurannya. Normalisasi per kanal dilakukan setelah augmentasi bila citra termasuk data latih.',
   'Tensor tiga kanal dengan dimensi yang konsisten.'],
  ['Augmentasi khusus latih','spark','config','config',
   'Memperkenalkan variasi orientasi dan pencahayaan selama pelatihan.',
   `${amount(splits[0])} citra latih setelah penyesuaian ukuran.`,'Rotasi, pembalikan horizontal dan vertikal, perubahan kecerahan dan kontras.',
   `Peluang tiap operasi ${pct(setup.probability,0)}. Rotasi ±${setup.rotation_degrees}°, faktor kecerahan ${dec(setup.brightness_min,1)}–${dec(setup.brightness_max,1)} dan kontras ${dec(setup.contrast_min,1)}–${dec(setup.contrast_max,1)}.`,
   'Kedua cabang menerima variasi acak yang sama untuk citra dan epoch yang sama. Data validasi dan uji melewati proses ini tanpa perubahan acak.',
   'Variasi masukan latih dengan label tetap.'],
  ['Transfer Learning · ConvNeXt-Tiny','layers','architecture','config',
   'Mengadaptasi fitur visual dari prapelatihan ImageNet.',
   `ConvNeXt-Tiny dengan bobot ${setup.pretrained} dan citra RGB.`,'Penggantian kepala klasifikasi.',
   `${amount(setup.total)} parameter. Empat tahap fitur dengan 3, 3, 9 dan 3 blok.`,
   'Stem mengubah citra menjadi kisi fitur. Setelah ekstraksi, Global Average Pooling merangkum setiap kanal dan kepala klasifikasi menghitung skor kelas.',
   `${cls.length} logit per citra. Model ini menjadi titik awal kedua cabang pelatihan.`],
  ['Pelatihan model','pulse','history','history',
   'Membandingkan dua strategi pembaruan bobot pada kondisi Original dan Watermark Guard.',
   'ConvNeXt-Tiny pralatih, data latih dan validasi.', 'Head-Only dilanjutkan Partial Fine-Tuning pada setiap cabang.',
   `${setup.optimizer}, batch ${setup.batch_size}, seed ${setup.seed} dan patience ${setup.patience}.`,
   'Setiap tahap menyimpan checkpoint berdasarkan F1 makro validasi. Set uji tetap terpisah dari pemilihan model.',
   `Empat checkpoint dan ${D.history.length} catatan epoch. Model terpilih adalah ${full(best)}.`],
  ['Evaluasi model','target','comparison','comparison_models',
   'Mengukur kinerja pada citra uji yang tidak digunakan untuk memilih checkpoint.',
   'Empat checkpoint dan label uji internal.', 'Akurasi, F1 makro, matriks konfusi dan ROC satu lawan semua.',
   `${amount(winner.n_test)} citra uji dengan ${cls.length} kelas.`,
   'Skor tertinggi menentukan prediksi. F1 makro memberi bobot yang sama kepada setiap kelas.',
   `${modelResult} F1 makro uji mencapai ${dec(winner.macro_f1)}.`],
  ['Evaluasi Explainable AI','eye','xai','xai_macro',
   'Menguji keterkaitan peta penjelasan dengan skor model dan konsistensinya.',
   `${cases[0].n} citra uji internal yang sama untuk setiap model.`,'Grad-CAM++, LIME dan Partition SHAP.',
   `${nSeeds} seed dan fraksi masker ${[...new Set(D.xai_fraction.map(r=>r.fraction))].map(v=>pct(v,0)).join(', ')}.`,
   'Setiap metode menjelaskan kelas prediksi model. Penurunan skor setelah penutupan area penting dibandingkan dengan kontrol acak. Pengulangan dan perubahan kecerahan menguji stabilitas.',
   `Untuk ${full(best)}, selisih penurunan skor LIME mencapai ${dec(metric('fidelity_advantage','LIME'))}. Angka ini tidak mengukur ketepatan klinis.`],
  ['Pengujian eksternal ISIC','globe','external','external_predictions',
   'Memeriksa perpindahan kinerja ke sampel dari sumber lain.',
   'Citra ISIC Archive dengan lisensi CC0 1.0.', 'Penyaringan ID, SHA-256 dan pHash terhadap data sumber.',
   `${melanoma} melanoma dan ${ext.n-melanoma} nevus melanositik. Jarak Hamming ≤ ${audit.hamming_threshold}.`,
   'Tidak ditemukan kecocokan pada sampel akhir. Setiap konfigurasi tetap memprediksi satu dari sepuluh kelas meskipun hanya ada dua kelas acuan.',
   `${full(best)} menghasilkan ${externalResult} Sampelnya kecil dan bersifat eksploratif.`],
  ['Temuan penelitian','book','findings','contrasts',
   'Menghubungkan hasil klasifikasi, penjelasan dan keterbatasan generalisasi.',
   'Perbandingan internal, evaluasi XAI dan hasil ISIC.', 'Perbandingan berpasangan menurut tahap pelatihan dan penggunaan Guard.',
   'Perubahan akurasi absolut dalam poin persentase pada set uji internal yang sama.',
   'Hasil internal ditafsirkan bersama perubahan Fidelity, stabilitas, waktu komputasi dan kesalahan pada sumber eksternal.',
   'Partial Fine-Tuning meningkatkan akurasi kedua cabang. Data belum membuktikan bahwa Guard mengatasi shortcut learning atau bahwa model siap untuk diagnosis.']
 ]
 for(const id of keys){
  const h=cfg(id), head=id.endsWith('1'), masked=id.startsWith('B')
  steps.push([full(id),masked?'shield':'layers','history','history',
   head?'Menyesuaikan kepala klasifikasi dengan label penelitian.':'Menyesuaikan tahap fitur terakhir bersama kepala klasifikasi.',
   head?`ConvNeXt-Tiny pralatih ${h.pretrained}.`:`Checkpoint ${full(id[0]+'1')}.`,
   masked?`Guard menolkan ${D.guard[0].blocked} posisi pada kisi fitur stem berdasarkan masker dari data latih.`:'Fitur stem diteruskan tanpa masker.',
   `${h.optimizer}, laju belajar ${dec(h.lr,head?3:5)}, batch ${h.batch_size} dan batas ${h.max_epochs} epoch.`,
   `${amount(h.trainable)} parameter pada ${h.modules} diperbarui selama ${h.epochs} epoch. Parameter lain dibekukan.`,
   `Checkpoint epoch ${h.best_epoch} dengan F1 makro validasi ${dec(m(id).val_macro_f1)}.`])
 }

 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const draw=d=>`<path class="jy-draw" d="${d}" pathLength="1" vector-effect="non-scaling-stroke"/>`
 const connector=(d='M50 0V30',c='')=>`<svg class="jy-wire ${c}" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">${draw(d)}</svg>`
 function intro(){
  const ranks=[3,6,5,10]
  const pos=(i,j)=>[253+i*62,133+(j-(ranks[i]-1)/2)*(i===3?20:28)]
  const mesh=repeat(3,i=>repeat(ranks[i],j=>repeat(ranks[i+1],k=>{
   const [x,y]=pos(i,j),[X,Y]=pos(i+1,k)
   return `M${x} ${y}L${X} ${Y}`
  })))
  const cells=repeat(5,i=>repeat(9,j=>`<ellipse cx="${j*11-44+(i%2)*4}" cy="${i*18-36}" rx="5" ry="8" fill="#f8c2ae" stroke="#d87381" stroke-width=".6"/>`))
  return `<svg viewBox="0 0 478 280" role="img" aria-label="Ilustrasi konseptual citra kulit yang dipetakan melalui jaringan ke sepuluh kelas">
   <defs>
    <linearGradient id="jyDeep"><stop stop-color="#f6a384"/><stop offset=".5" stop-color="#de7286"/><stop offset=".5" stop-color="#b05274"/><stop offset="1" stop-color="#663e7e"/></linearGradient>
    <linearGradient id="jySheet" x2=".9" y2=".8"><stop stop-color="#c9b5ff"/><stop offset=".55" stop-color="#7777ff"/><stop offset="1" stop-color="#5dd6fd"/></linearGradient>
    <pattern id="jyGrid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#d2fffc" stroke-width="1.4"/></pattern>
    <radialGradient id="jySpot"><stop stop-color="#7e3648"/><stop offset=".56" stop-color="#af4e56" stop-opacity=".94"/><stop offset="1" stop-color="#de8492" stop-opacity="0"/></radialGradient>
   </defs>
   <g transform="translate(120,145)">
    <ellipse cy="56" rx="102" ry="33" fill="#0e152c" opacity=".45"/>
    ${repeat(4,i=>`<g transform="translate(0,${40-i*12})"><path d="M-96 0L0-46 96 0V11L0 57 -96 11Z" fill="url(#jyDeep)" stroke="#ed95ad"/><path d="M-96 0L0-46 96 0 0 46Z" fill="#fcc5a1"/></g>`)}
    <g transform="matrix(.93 .45 -.93 .45 0 4)">${cells}<circle r="45" fill="url(#jySpot)"/>
    ${repeat(36,i=>`<circle cx="${Math.cos(i*2.4)*Math.sqrt(i)*5}" cy="${Math.sin(i*2.4)*Math.sqrt(i)*4}" r="${1+i%4}" fill="#713147" opacity=".42"/>`)}</g>
    <path d="M-96-52V4M96-52V4M0-6V50" stroke="#b1efef" stroke-dasharray="3 4"/>
    <g class="jy-hover"><path d="M-96-52 0-98 96-52 0-6Z" fill="url(#jySheet)" fill-opacity=".55" stroke="#bcdcff"/>
    <rect x="-50" y="-50" width="100" height="100" transform="matrix(.96 .46 -.96 .46 0 -52)" fill="url(#jyGrid)"/></g>
   </g>
   <path d="${mesh}" stroke="url(#jySheet)" opacity=".4" fill="none"/>
   <g fill="none" stroke="#90f3ea" stroke-width="1.6">${draw('M217 93C250 93 215 133 253 133L315 91L377 133L439 83M217 93L253 105L315 147L377 189L439 203M217 93C240 93 220 161 253 161L315 203L377 161L439 143')}</g>
   ${ranks.map((n,i)=>repeat(n,j=>{
    const [x,y]=pos(i,j)
    return `<circle cx="${x}" cy="${y}" r="${i===3?4:6}" stroke="${i===3?'#8afce9':'#c3ceff'}" stroke-width="1.4" fill="${i===3?'#31888c':'#6863c9'}"/>`
   })).join('')}
   <g fill="#d7e2ff" font-size="12" font-weight="650" text-anchor="middle"><text x="120" y="261">Citra kulit</text><text x="317" y="261">Fitur</text><text x="431" y="261">10 kelas</text></g></svg>`
 }
 const figure=(name,body,note='')=>`<div class="jy-figure"><strong>${name}</strong>${body}${note?`<small>${note}</small>`:''}</div>`
 const bar=(label,value,ratio,col='var(--violet)')=>`<div class="jy-bar"><span>${label}</span><i><i style="background:${col};width:${100*ratio}%"></i></i><b>${value}</b></div>`
 function distribution(raw=false){
  const key=raw?'raw':'total', high=Math.max(...D.dataset.map(r=>r[key]))
  return figure(`Citra ${raw?'mentah':'bersih'} per kelas`,D.dataset.map(r=>bar(short[r.class_id],amount(r[key]),r[key]/high)).join(''))
 }
 function quality(i){
  if(i===4)return figure('Audit watermark pada citra bersih',['detected','uncertain','not_detected'].map((key,k)=>bar(['Terdeteksi','Meragukan','Tidak terdeteksi'][k],amount(audit[key]),audit[key]/audit.clean)).join(''))
  const tone=['var(--violet)','var(--cyan)','var(--mint)']
  return figure('Dari inventaris ke data uji',`<div class="jy-totals"><div>Mentah<b>${amount(audit.raw)}</b></div>${ic('arrow')}
    <div>Dikeluarkan<b>${amount(audit.raw-audit.clean)}</b></div>${ic('arrow')}<div>Bersih<b>${amount(audit.clean)}</b></div></div>
    <div class="jy-ratio">${splits.map((v,j)=>`<i style="flex:${v};background:${tone[j]}"></i>`).join('')}</div>
    ${splits.map((v,j)=>bar(['Latih','Validasi','Uji'][j],amount(v),v/audit.clean,tone[j])).join('')}`,
    `${groupsLabel} · Target ${ratio}`)
 }
 function architecture(){
  return figure('Resolusi dan kanal fitur',`<svg class="jy-map" viewBox="0 0 420 177" role="img" aria-label="Empat tahap ConvNeXt-Tiny. Resolusi turun dari 56 ke 7, sementara kanal meningkat dari 96 ke 768.">
   <g stroke="var(--cyan)" fill="none">${draw('M30 78H386')}</g>
   ${[56,28,14,7].map((n,j)=>`<g transform="translate(${54+104*j},78)">
    ${repeat(j*2+2,k=>`<g transform="translate(0 ${18-k*6}) scale(${1-j*.15})">
    <path d="M-47 0L0-24 47 0V4L0 28 -47 4Z" fill="var(--inner)" stroke="var(--cyan)"/>
    <path d="M-47 0L0-24 47 0 0 24Z" fill="var(--violet)" fill-opacity=".6" stroke="var(--violet)"/></g>`)}
    <text y="77">${n}² × ${96*2**j}</text></g>`).join('')}</svg>`,
    `Skema konseptual · Citra RGB ${setup.image_size}² → stem → 4 tahap fitur → pooling → 10 skor kelas.`)
 }
 const node=(i,content=steps[i][0])=>`<button type="button" class="jy-node" data-do="stage:${i}" aria-haspopup="dialog">${i<15?ic(steps[i][1]):''}<span>${content}</span>${ic('chev',15)}</button>`
 function branches(){
  const fork='M50 0V5Q50 15 47 15H28Q25 15 25 26V30M50 5Q50 15 53 15H72Q75 15 75 26V30'
  return `<div class="jy-branches">${node(9,'ConvNeXt-Tiny pralatih')}${connector(fork)}
   <div class="jy-fork">${[15,17].map(i=>`<div>${node(i,modelName(keys[i-15]))}${connector()}${node(i+1,modelName(keys[i-14]))}</div>`).join('')}</div>
   ${connector(fork,'jy-flip')}${node(11,'Evaluasi keempat model')}${connector()}${node(12)}</div>`
 }
 function history(id){
  const rows=by('history',id)
  if(!rows.length)return notice('Artefak riwayat pelatihan belum tersedia.')
  const vals=rows.flatMap(r=>[r.train_macro_f1,r.val_macro_f1])
  const lo=Math.floor(10*Math.min(...vals))/10,hi=Math.ceil(10*Math.max(...vals))/10
  const x=e=>46+342*(e-1)/(rows.length-1),y=v=>16+147*(hi-v)/(hi-lo)
  const traces=[['train_macro_f1','Latih','var(--muted)'],['val_macro_f1','Validasi',colors[id]]]
  return figure('F1 makro per epoch',`<div class="jy-legend">${traces.map(([,l,c])=>`<span style="color:${c}">● ${l}</span>`).join('')}</div>
   <svg viewBox="0 0 420 205" class="jy-chart" role="img" aria-label="${full(id)}. F1 makro validasi terbaik ${dec(m(id).val_macro_f1)} pada epoch ${m(id).epoch}.">
    ${[lo,(lo+hi)/2,hi].map(v=>`<text x="0" y="${y(v)+4}">${dec(v,2)}</text><path d="M46 ${y(v)}H388" stroke="var(--line)"/>`).join('')}
    ${rows.filter((r,i)=>i===0||r.epoch%5===0||r.epoch===rows.length).map(r=>`<text text-anchor="middle" x="${x(r.epoch)}" y="188">${r.epoch}</text>`).join('')}
    ${traces.map(([key,l,c])=>`<g stroke="${c}" fill="none" stroke-width="2">
     ${draw('M'+rows.map(r=>x(r.epoch)+' '+y(r[key])).join('L'))}
     ${rows.map(r=>`<circle cx="${x(r.epoch)}" cy="${y(r[key])}" r="${key.startsWith('val')&&r.epoch===m(id).epoch?5:2}" fill="${c}"><title>Epoch ${r.epoch} · ${l} ${dec(r[key])}</title></circle>`).join('')}</g>`).join('')}
   </svg>`,`${full(id)} · F1 validasi tertinggi ${dec(m(id).val_macro_f1)} pada epoch ${m(id).epoch}.`)
 }
 function performance(){
  return figure('Akurasi uji internal',ordered.map(r=>`<div class="jy-result">${bar(full(r.model),pct(r.accuracy),r.accuracy,colors[r.model])}</div>`).join(''),'Urutan berdasarkan F1 makro validasi.')
 }
 function explanation(){
  if(!candidate)return notice('Artefak XAI eksternal belum tersedia.')
  return figure(`${candidate.isic_id} · ISIC Archive · CC0 1.0`,
   `<div class="jy-xai">${['Citra','Grad-CAM++','LIME','Partition SHAP'].map((l,j)=>`<div>${xpCrop(candidate,j).replace('<img ','<img loading="lazy" ')}${l}</div>`).join('')}</div>
   <b>${candidate.reference} → ${candidate.target}</b>`,
   `${full('A2')} · Grad-CAM++ menyorot aktivasi positif. Pada LIME dan SHAP, merah mendukung prediksi dan biru menentangnya. Skala tiap metode berbeda.`)
 }
 function external(){
  return figure('Prediksi pada citra ISIC',[4,5].map(id=>{
   const samples=photos.filter(p=>p.truth===id)
   return `<div class="jy-samples"><b>${short[id]} · ${samples.filter(p=>p.correct).length}/${samples.length} benar</b><div>
    ${samples.map(p=>`<span title="${p.isic_id} · ${short[p.predicted]}" class="${p.correct?'jy-yes':''}">${ic(p.correct?'check':'close',16)}</span>`).join('')}</div></div>`
  }).join(''),`${full(best)} · Satu simbol per citra. Tanda silang menunjukkan prediksi yang salah.`)
 }
 function findings(){
  return figure('Apa pengaruh Partial Fine-Tuning?',`<div class="jy-effect">${['A','B'].map((k,i)=>`<div>${i?'Watermark Guard':'Original'}<strong>+${pp(k+'2',k+'1')}</strong>poin persentase</div>`).join('')}</div>`,
   'Perubahan akurasi uji internal terhadap Head-Only pada masing-masing cabang. Kenaikan ini belum menjamin generalisasi pada data ISIC.')
 }

 function view(){
  const scenes=[
   ['Apa yang dipelajari model dari citra kulit?',
    'Pola visual yang mirip dapat muncul pada kelas berbeda. Penelitian ini menguji cara ConvNeXt-Tiny membedakan sepuluh kelas penyakit kulit dan menelusuri bagian citra yang memengaruhi prediksi.',
    [],'',`<div class="jy-intro">${intro()}<small>Ilustrasi konseptual</small></div>`],
   ['Sepuluh kelas dengan jumlah yang berbeda',
    `Peneliti menginventarisasi ${amount(audit.raw)} citra dari ${link(urls.data,'Skin Diseases Image Dataset')}. Jumlah citra tiap kelas berbeda jauh. F1 makro memberi bobot setara untuk tiap kelas saat evaluasi.`,
    [0,1,2],'dataset',distribution(true)],
   ['Citra serupa tetap bersama',
    `Audit menemukan ${amount(audit.near_pairs)} pasangan yang mirip dan menandai kemungkinan watermark pada ${amount(audit.detected)} citra bersih. Peneliti menjaga agar setiap kelompok kemiripan hanya masuk ke satu bagian dataset.`,
    [3,4,5,6],'guard',quality()],
   ['Dari piksel ke sepuluh skor',
    `ConvNeXt-Tiny menerima citra RGB berukuran ${setup.image_size} × ${setup.image_size} piksel. Setiap tahap memperkecil kisi dan memperbanyak kanal fitur. Kepala klasifikasi mengubah rangkuman fitur menjadi skor untuk tiap kelas.`,
    [7,8,9],'architecture',architecture()],
   ['Dua cabang, empat konfigurasi',
    `Cabang Original meneruskan seluruh fitur. Watermark Guard menonaktifkan ${pct(D.guard[0].fraction_blocked)} posisi fitur stem berdasarkan masker dari data latih. Piksel sumber tetap utuh. Kedua cabang melatih kepala klasifikasi, lalu membuka tahap fitur terakhir.`,
    [],'config',branches()],
   ['Memilih checkpoint lewat validasi',
    `Kedua cabang menggunakan ${setup.optimizer} dengan batch ${setup.batch_size}. Laju belajar berubah dari ${dec(cfg('A1').lr,3)} menjadi ${dec(cfg('A2').lr,5)} saat Partial Fine-Tuning. Model dengan F1 makro validasi tertinggi adalah ${full(best)}.`,
    [10],'history',history(best)],
   ['Seberapa tepat klasifikasinya?',
    `${modelResult} Sebanyak ${amount(winner.n_test-winner.correct)} prediksi masih salah. F1 makro uji sebesar ${dec(winner.macro_f1)} merangkum kinerja lintas kelas.`,
    [11],'comparison',performance()],
   ['Menelusuri prediksi yang keliru',
    'Pada contoh eksternal ini, model memprediksi nevus melanositik untuk citra berlabel melanoma. Tiga metode menjelaskan kelas yang diprediksi. Peta ini belum membuktikan bahwa model mengenali area lesi secara klinis.',
    [12],'explorer',explanation()],
   ['Ketika sumber citra berubah',
    `Pada uji ISIC, ${full(best)} menghasilkan ${externalResult} Keempat konfigurasi melewatkan semua melanoma. Ukuran sampel dan komposisi kelas berbeda dari pengujian internal.`,
    [13],'external',external()],
   ['Batas penerapan model',
    `Partial Fine-Tuning meningkatkan akurasi internal di kedua cabang. Guard belum terbukti menghilangkan ketergantungan pada watermark. Untuk model terpilih, LIME memiliki Fidelity tertinggi dan Grad-CAM++ paling cepat. Hasil ISIC menegaskan perlunya pengujian lintas sumber sebelum penggunaan klinis.`,
    [14],'findings',findings()]
  ]
  const menu=`<div class="jy-dock" role="navigation" aria-label="Bab alur penelitian">
    <div class="jy-index">${tags.map((t,i)=>btn('scene:'+i,`<b>${pad(i)}</b><span>${t}</span>`,'',`Bab ${i+1} · ${t}`)).join('')}</div>
    <div class="jy-mini">${btn('scene:0',ic('chev'),'icon','Bab sebelumnya')}
     <select aria-label="Pilih bab">${tags.map((t,i)=>`<option value="${i}">${pad(i)} / 10 · ${t}</option>`).join('')}</select>
     ${btn('scene:1',ic('chev'),'icon','Bab berikutnya')}</div>
    <div class="jy-progress" role="progressbar" aria-label="Posisi bacaan" aria-valuemin="1" aria-valuemax="10" aria-valuenow="1"><i></i></div></div>`
  return menu+`<div class="jy-story">${scenes.map(([name,text,nodes,to,graphic],i)=>`
   <section class="jy-scene reveal ambient" id="jy-${i}" aria-labelledby="jy-heading-${i}">
    <div class="jy-copy">
     <div class="eyebrow">${pad(i)} &nbsp; / &nbsp; ${tags[i]}</div>
     <h2 id="jy-heading-${i}" tabindex="-1">${name}</h2>
     <p>${text}</p>
     ${i===0?`<div class="actions">${btn('scene:1','Mulai dari dataset '+ic('arrow',16),'primary')}<small>10 bab · 15 tahap</small></div>`:''}
     ${nodes.length?`<div class="jy-steps">${nodes.map(n=>node(n)).join(connector())}</div>`:''}
     ${to?btn('page:'+to,pages[to][2]+' '+ic('arrow',15),'link'):''}
    </div>
    ${graphic}
    ${i<scenes.length-1?connector('M50 0V30','jy-tail'):''}
   </section>`).join('')}</div>
   <div class="actions">${btn('scene:0','Kembali ke awal','outline')}${btn('page:artifacts','Buka artefak riset '+ic('arrow',16),'primary')}</div>`
 }
 function detail(i){
  const [name,,to,file,...details]=steps[i]
  const fields=['Tujuan','Masukan','Metode','Parameter','Proses','Keluaran']
  const next=i===14?null:i>=15?(i%2?i+1:11):i+1
  const graph=i<=2?distribution(i!==2):i<=6?quality(i):i<=9?architecture():i>=15?history(keys[i-15]):
    [()=>history(best),performance,()=>figure('Fidelity · '+full(best),
      cases.map(r=>bar(r.method==='SHAP'?'Partition SHAP':r.method,dec(r.fidelity_advantage),r.fidelity_advantage)).join(''),
      'Selisih penurunan skor terhadap kontrol acak. Nilai lebih tinggi menunjukkan keunggulan lebih besar.'),external,findings][i-10]()
  openModal(name,`<div class="jy-detail">
   <dl>${details.map((v,k)=>`<dt>${fields[k]}</dt><dd>${v}</dd>`).join('')}</dl>
   ${graph}
   <h3>Artefak penelitian</h3>
   <div class="actions">${btn('csv:'+file,ic('download',15)+sets[file]+' · CSV','outline')}
   ${i>=15?btn('compare:'+keys[i-15],'Bandingkan model '+ic('arrow',14),'link'):btn('page:'+to,pages[to][2]+' '+ic('arrow',14),'link')}
   ${i===0?link(urls.data,'Kaggle'):i===13?link(urls.isic,'ISIC Archive'):''}</div>
   <h3>${i===14?'Tindak lanjut':'Tahap berikutnya'}</h3>
   ${next===null?btn('page:limitations','Keterbatasan dan arah riset '+ic('arrow',16),'outline'):
     i===9?`<div class="jy-steps">${node(15)}${node(17)}</div>`:node(next)}
   </div>`)
  root.querySelector('dialog [data-do="close"]').focus({preventScroll:true})
 }
 return {view,detail}
})()

function pipelinePage(){return journey.view()}
function detailStage(i){journey.detail(i)}
function jumpToScene(i){
 const scene=root.querySelector('#jy-'+i)
 if(!scene)return
 scene.querySelector('h2').focus({preventScroll:true})
 scene.scrollIntoView({block:'start',behavior:root.dataset.motion==='off'?'instant':'smooth'})
}
function mountPipeline(){
 const dock=root.querySelector('.jy-dock'),scenes=[...root.querySelectorAll('.jy-scene')]
 const items=[...dock.querySelectorAll('.jy-index button')]
 const [prev,next]=dock.querySelectorAll('.jy-mini button')
 const select=dock.querySelector('select'),progress=dock.querySelector('.jy-progress')
 let frame=0,current=-1
 select.onchange=()=>jumpToScene(+select.value)
 function update(){
  frame=0
  // Snap the reading marker to the chapter crossing the top third of the viewport.
  const edge=Math.max(dock.getBoundingClientRect().bottom+32,Math.min(440,innerHeight*.34))
  let active=0
  for(let i=1;i<scenes.length;i++){
   const rect=scenes[i].getBoundingClientRect()
   if(rect.top<=edge||(i===scenes.length-1&&rect.bottom<=innerHeight))active=i
  }
  if(current===active)return
  current=active
  items.forEach((item,i)=>{
   if(i===active)item.setAttribute('aria-current','step')
   else item.removeAttribute('aria-current')
  })
  select.value=String(active)
  progress.setAttribute('aria-valuenow',active+1)
  progress.style.setProperty('--reading',(active+1)/scenes.length)
  prev.disabled=active===0
  next.disabled=active===scenes.length-1
  prev.dataset.do='scene:'+Math.max(0,active-1)
  next.dataset.do='scene:'+Math.min(active+1,scenes.length-1)
 }
 const queue=()=>{if(!frame)frame=requestAnimationFrame(update)}
 // Capture scroll events from nested Streamlit containers as well as the window.
 window.addEventListener('scroll',queue,true)
 window.addEventListener('resize',queue)
 update()
 dispose.push(()=>{
  cancelAnimationFrame(frame)
  window.removeEventListener('scroll',queue,true)
  window.removeEventListener('resize',queue)
 })
}
