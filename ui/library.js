// These pages always report the validation winner, independent of the active model filter.
function library(page){
 const winner=m(best), ext=by('external_comparison',best)[0], audit=D.audit[0], guard=D.guard[0]
 const xai=by('xai_macro',best), config=by('config',best)[0]
 const total=k=>amount(cls.reduce((n,c)=>n+c[k],0))
 const melanoma=by('external_confusion_matrices',best).find(r=>r.actual===5)
 const melCount=D.manifest.filter(r=>r.class_id===5).length
 const code=txt=>`<code>${esc(txt)}</code>`
 const jump=(id,text,style='link')=>btn('page:'+id,text+ic('arrow',15),style)
 const pdf=`<a class="primary" href="app/static/DermaLens.pdf" download>${ic('download',16)}Ringkasan PDF</a>`
 const dataLinks=()=>link(urls.data,'Kaggle · Skin Diseases Image Dataset')+link(urls.isic,'ISIC Archive')
 const goal='Penelitian ini menguji kemampuan ConvNeXt-Tiny membedakan sepuluh kelas citra kulit, menilai pengaruh Watermark Guard, dan membandingkan tiga cara menjelaskan prediksi model.'
 const citation=()=>`<article class="box dl-cite reveal">
   ${title('Sitasi penelitian','',chip('Code Ocean · v1.0','mint'))}
   <p>Tim penelitian Universitas Muhammadiyah Malang (2026). <cite>${study}</cite> (versi 1.0). Code Ocean.</p>
   <div class="actions">${link(urls.doi,'DOI '+urls.doi.split('doi.org/')[1])}${link(urls.co,'Kapsul terbit')}</div>
   <small>Gunakan metadata pada tautan DOI untuk atribusi lengkap.</small></article>`
 const fold=(summary,html,open=false)=>`<details class="dl-fold" ${open?'open':''}><summary>${ic('chev',16)}${summary}</summary><div>${html}</div></details>`
 const facts=entries=>`<dl class="dl-facts">${entries.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`
 const flow=items=>`<div class="dl-flow">${items.map(([h,p,id],i)=>`<div><span aria-hidden="true">${String(i+1).padStart(2,'0')}</span><div><h3>${h}</h3><p>${p}</p>${id?jump(id,pages[id][2]):''}</div></div>`).join('')}</div>`

 // Preserve the full model names and numerical context in exported charts.
 function accuracyPanel(){
  const label='Akurasi uji internal · '+amount(winner.n_test)+' citra'
  const file='akurasi-internal'
  const saveAs=['PNG','SVG'].map(f=>btn('chart:'+file+':'+f.toLowerCase(),ic('download',14)+f,'outline','Unduh grafik akurasi '+f)).join('')
  return `<article class="box dl-accuracy">
   ${title('Empat konfigurasi','Urutan per cabang pelatihan.',`<div class="actions">${saveAs}</div>`)}
   <svg id="${file}" role="img" viewBox="0 0 428 243" aria-label="${label}. ${keys.map(k=>full(k)+' '+pct(m(k).accuracy)).join('. ')}">
    <text x="8" y="19" fill="var(--muted)" font-size="15" font-weight="650">${label}</text>
    ${keys.map((k,i)=>`<g transform="translate(8 ${48+52*i})" font-size="14" font-weight="650">
     <text fill="var(--fg)">${full(k)}</text><text x="412" text-anchor="end" fill="${colors[k]}">${pct(m(k).accuracy)}</text>
     <rect y="11" width="412" height="9" rx="4.5" fill="var(--line)"/>
     <rect y="11" width="${412*m(k).accuracy}" height="9" rx="4.5" fill="${colors[k]}"/></g>`).join('')}
   </svg>
   ${jump('comparison','Bandingkan seluruh metrik')}</article>`
 }

 function findings(){
  const diff=(a,b)=>dec(100*(m(a).accuracy-m(b).accuracy),2)
  const gain=`Akurasi naik ${diff('A2','A1')} poin persentase pada Original dan ${diff('B2','B1')} pada Watermark Guard.`
  const loss=`Akurasi dengan Guard lebih rendah ${diff('A1','B1')} poin persentase pada Head-Only dan ${diff('A2','B2')} pada Partial Fine-Tuning.`
  const result=`${ext.correct} dari ${ext.n} citra benar. Seluruh prediksi yang benar berasal dari kelas nevus.`
  const method=name=>name==='SHAP'?'Partition SHAP':name
  const heads=['Rumusan masalah','Metode','Eksperimen','Hasil evaluasi','Kesimpulan','Batas interpretasi']
  const rows=[
   ['Seberapa baik klasifikasi internal?', 'Transfer learning ConvNeXt-Tiny.', 'Pilih satu dari empat konfigurasi dengan F1 makro validasi.', `Akurasi ${pct(winner.accuracy)} dan F1 makro uji ${dec(winner.macro_f1)}.`, `${full(best)} menempati peringkat validasi pertama.`, 'Jumlah citra tiap kelas berbeda. Akurasi lebih dipengaruhi kelas besar.'],
   ['Apa pengaruh Partial Fine-Tuning?', 'Latih kembali tahap fitur terakhir dan kepala klasifikasi.', 'Bandingkan dengan Head-Only dalam tiap cabang.',gain, 'Kedua cabang membaik pada uji internal.', 'Hasil terbatas pada pembagian data dan setelan pelatihan ini.'],
   ['Bagaimana pengaruh Watermark Guard?', 'Masker fitur tetap setelah stem.', 'Bandingkan Guard dengan Original pada tahap yang sama.',loss,'Guard belum meningkatkan akurasi internal.', 'Detektor belum tervalidasi. Penyebab perubahan belum diketahui.'],
   ['Bagaimana kualitas penjelasan model?', 'Grad-CAM++, LIME, dan Partition SHAP.', `Uji penutupan piksel, pengulangan, perubahan kecerahan, dan waktu pada ${xai[0].n} citra.`, 'Pada model terpilih, LIME unggul dalam fidelitas dan Grad-CAM++ paling cepat.', 'Pilihan metode bergantung pada tujuan analisis.', 'Dua citra per kelas. Kesesuaian area dengan penilaian ahli belum diuji.'],
   ['Apakah hasil bertahan pada citra ISIC?', 'Klasifikasi sepuluh kelas tanpa penyesuaian.', `${ext.n} citra, dua kelas acuan, empat model.`, result, 'Semua model gagal mengenali seluruh melanoma eksternal.', 'Sampel kecil dan cakupan kelas berbeda. Hasil bersifat eksploratif.']
  ]
  return `<section class="box dl-highlight">
    <div class="eyebrow">Model terpilih · F1 makro validasi ${dec(winner.val_macro_f1)}</div>
    <h2>${full(best)}</h2><p>${goal}</p>
    <div class="dl-outcomes">${[
      ['Akurasi internal',pct(winner.accuracy),amount(winner.correct)+' dari '+amount(winner.n_test)+' citra benar'],
      ['F1 makro internal',dec(winner.macro_f1),cls.length+' kelas berbobot sama'],
      ['Uji eksternal ISIC',ext.correct+' / '+ext.n,'Citra dengan prediksi benar'],
      ['Melanoma eksternal',ext.melanoma_correct+' / '+melCount,'Melanoma yang dikenali']
    ].map(([k,v,t])=>`<div><span>${k}</span><strong>${v}</strong><small>${t}</small></div>`).join('')}</div>
    ${notice('Keempat model melewatkan semua melanoma ISIC. Set eksternal hanya mencakup dua kelas acuan dengan jumlah citra yang jauh lebih sedikit. Hasil kedua set perlu dibaca terpisah.','warn')}
   </section>
   <div class="split">${accuracyPanel()}
    <article class="box">${title('Perubahan akurasi internal')}
     ${flow([['Partial Fine-Tuning',gain+' Kedua tahap memakai data uji yang sama.','history'],['Watermark Guard',loss+' Masker juga dapat menutup fitur lain.','guard']])}
    </article></div>
   <article class="box reveal">${title('Penjelasan prediksi model terpilih',`${full(best)} · ${xai[0].n} citra internal · 5 seed.`,jump('tradeoff','Bandingkan XAI'))}
    ${table(['Metode','Fidelitas Δ','Stabilitas antarulangan ρ','Stabilitas kecerahan ρ','Waktu (detik)'],xai.map(x=>[method(x.method),dec(x.fidelity_advantage),dec(x.repeat_rho),dec(x.brightness_rho),dec(x.seconds,3)]))}
    <p>LIME menghasilkan selisih penurunan probabilitas terbesar dibanding kontrol acak, namun penjelasannya paling bervariasi antarulangan. Grad-CAM++ paling cepat. Partition SHAP mempertahankan peringkat antarulangan dengan fidelitas di antara keduanya.</p>
   </article>
   <article class="box reveal dl-questions">${title('Rumusan masalah dan bukti','Ringkasan pertanyaan berdasarkan eksperimen yang tersedia.',jump('methodology','Baca metode'))}
    ${table(heads,rows.map(row=>row.map((s,i)=>`<span aria-hidden="true">${heads[i]}</span>${s}`)))}
   </article>
   <article class="box reveal">
    ${title('Arah penelitian lanjutan','Pemisahan data per pasien dan pengujian pada lebih banyak sumber citra akan membantu mengukur generalisasi. Validasi detektor watermark serta penilaian peta XAI oleh ahli masih diperlukan.')}
    <div class="actions">${jump('limitations','Keterbatasan dan arah riset','primary')}${jump('external','Periksa hasil ISIC','outline')}${jump('artifacts','Artefak riset','outline')}</div>
   </article>`
 }

 function limitations(){
  const internal=by('confusion_matrices',best).find(r=>r.actual===5)
  const issues=[
   ['db','Pemisahan data',`Pengelompokan berdasarkan kemiripan citra menghasilkan ${amount(audit.groups)} kelompok. Dua foto berbeda dari pasien yang sama masih mungkin masuk ke bagian data yang berbeda.`,'Gunakan identitas pasien tersandi untuk memisahkan pasien dan lokasi pengambilan citra.','dataset'],
   ['globe','Perbedaan sumber citra','Semua melanoma internal berasal dari citra persegi 512 × 512, sedangkan melanoma eksternal berbentuk persegi panjang. Kecerahan dan tekstur juga berbeda. Ukuran asli tidak diberikan sebagai metadata ke model.','Uji data dari beberapa pusat dan perangkat. Ukur kinerja per sumber dan per kelas dengan interval ketidakpastian.','external'],
   ['shield','Validasi Watermark Guard',`Masker tetap menutup ${amount(guard.blocked)} dari ${amount(guard.grid**2)} posisi fitur. Kandidat watermark belum mendapat konfirmasi manual. Fitur yang relevan juga dapat ikut tertutup.`,'Anotasi sampel secara independen. Ukur ketepatan detektor dan bandingkan dengan masker kontrol berukuran sama.','guard'],
   ['scan','Cakupan penjelasan',`Analisis internal mencakup ${xai[0].n} citra. Uji kecerahan ±1% belum mewakili variasi perangkat. Dua ilustrasi ISIC menjelaskan prediksi yang salah.`,'Perluas sampel per kelas, uji perubahan citra lain, dan bandingkan peta atribusi dengan anotasi ahli.','xai']
  ]
  return `<article class="box dl-caution">
   <div class="eyebrow">Uji eksternal · ${full(best)}</div>
   <h2>Seluruh melanoma eksternal gagal dikenali</h2>
   <p>Model mengenali ${internal.pred_5} dari ${cls[5].test} melanoma internal. Pada sampel ISIC, ${ext.melanoma_correct} dari ${melCount} melanoma dikenali. Berikut label yang dipilih model untuk ${melCount} citra tersebut.</p>
   <div class="dl-misses">${cls.filter(c=>melanoma['pred_'+c.class_id]>0).sort((a,b)=>melanoma['pred_'+b.class_id]-melanoma['pred_'+a.class_id]).map(c=>`<div><b>${melanoma['pred_'+c.class_id]}</b><span>${short[c.class_id]}</span></div>`).join('')}</div>
   ${notice(`Sampel eksternal terdiri dari ${ext.n-melCount} nevus dan ${melCount} melanoma. Model tetap memilih dari sepuluh kelas. Sampel ini terlalu kecil untuk memperkirakan kinerja klinis.`,'warn')}
   ${jump('external','Tinjau prediksi tiap citra')}
   </article>
   <h2>Batas bukti dan usulan penelitian lanjutan</h2>
   <div class="split">${issues.map(([icon,h,p,next,id])=>`<article class="box reveal dl-issue">
     <h3>${ic(icon,19)}${h}</h3><p>${p}</p><div><b>Usulan pengujian</b><p>${next}</p></div>${jump(id,pages[id][2])}</article>`).join('')}</div>
   ${fold('Mengapa pengujian awal dikeluarkan?',`<p>ID seluruh nevus pada pengujian awal juga muncul di set uji internal. Tim mengganti nevus tersebut menurut urutan ID dan hasil pemeriksaan duplikasi tanpa melihat prediksi. Hanya sampel akhir yang masuk ke evaluasi eksternal.</p>${jump('methodology','Prosedur penyaringan')}`)}`
 }
 function methodology(){
  const stages=[
   ['Kurasi dan pembagian',`Tim memeriksa ${amount(audit.raw)} berkas, lalu mengeluarkan ${amount(audit.exact_duplicates)} duplikat identik dan ${amount(audit.label_conflicts)} berkas dengan konflik label. Pembagian per kelompok kemiripan dengan seed ${config.seed} menghasilkan ${total('train')} citra latih, ${total('validation')} validasi, dan ${total('test')} uji.`,'dataset'],
   ['Prapemrosesan',`Orientasi citra mengikuti EXIF. Citra RGB diubah ke ${config.image_size} × ${config.image_size} piksel dengan interpolasi bilinear. Nilai piksel dibagi 255, lalu dinormalisasi dengan statistik ImageNet. Hanya data latih yang menerima augmentasi.`,'config'],
   ['Pelatihan dua tahap',`Setiap cabang dimulai dari bobot ImageNet. Head-Only melatih kepala klasifikasi. Partial Fine-Tuning melanjutkan dari checkpoint tahap pertama dan membuka tahap fitur terakhir. Cabang Guard memakai masker tetap yang dibentuk dari data latih.`,'architecture'],
   ['Pemilihan dan evaluasi',`F1 makro validasi menentukan peringkat. Jika seri, tim memilih loss validasi terendah, lalu mengurutkan kode model. ${full(best)} terpilih pada epoch ${winner.epoch}. Kelas dengan probabilitas tertinggi menjadi prediksi.`,'comparison'],
   ['Evaluasi XAI',`Ketiga metode menjelaskan kelas prediksi pada ${xai[0].n} citra internal yang sama, dengan seed 42–46. Tim menutup 10%, 20%, dan 30% piksel terpenting, lalu membandingkan penurunan probabilitas dengan lima kontrol acak seukuran. Korelasi peringkat mengukur stabilitas antarulangan dan setelah perubahan kecerahan ±1%.`,'xai'],
   ['Pengujian eksternal',`Tim memeriksa kecocokan ID, SHA-256, dan pHash 64-bit dengan jarak Hamming ≤ ${audit.hamming_threshold} terhadap berkas awal. Sebanyak ${ext.n} citra ISIC lolos penyaringan. Label acuannya hanya nevus dan melanoma. Evaluasi tetap memakai sepuluh keluaran model tanpa mengubah ambang keputusan.`,'external']
  ]
  const refs=[
   ['ConvNeXt','Liu dkk. · CVPR 2022','A ConvNet for the 2020s','https://arxiv.org/abs/2201.03545'],
   ['Bias artefak','Nauta dkk. · Diagnostics 2022','Uncovering and Correcting Shortcut Learning in Machine Learning Models for Skin Cancer Diagnosis','https://doi.org/10.3390/diagnostics12010040'],
   ['Grad-CAM++','Chattopadhyay dkk. · WACV 2018','Grad-CAM++: Improved Visual Explanations for Deep Convolutional Networks','https://arxiv.org/abs/1710.11063'],
   ['LIME','Ribeiro dkk. · KDD 2016','“Why Should I Trust You?”: Explaining the Predictions of Any Classifier','https://arxiv.org/abs/1602.04938'],
   ['SHAP','Lundberg & Lee · NIPS 2017','A Unified Approach to Interpreting Model Predictions','https://proceedings.neurips.cc/paper/2017/hash/8a20a8621978632d76c43dfd28b67767-Abstract.html']
  ]
  return `<div class="dl-columns">
    <article class="box">${title('Protokol eksperimen','',jump('pipeline','Lihat alur'))}${flow(stages)}</article>
    <div class="stack">
     <article class="box dl-sources">${title('Sumber citra')}${dataLinks()}</article>
     <article class="box dl-refs">${title('Publikasi acuan','Artikel asli yang mendasari metode penelitian.')}
      ${refs.map(([topic,author,name,url])=>`<div><small>${topic} · ${esc(author)}</small>${link(url,esc(name))}</div>`).join('')}
     </article>
     ${citation()}
    </div>
   </div>`
 }

 function artifacts(){
  const groups=[
   ['Dataset dan pemetaan kelas',['class_counts','manifest','audit','dataset','resolutions']],
   ['Pelatihan dan Watermark Guard',['config','environment','history','guard','probes','contrasts']],
   ['Evaluasi internal',['comparison_models','metrics','per_class','confusion_matrices','curves','calibration']],
   ['Pengujian eksternal',['external_comparison','external_predictions','external_classification_report','external_confusion_matrices']],
   ['Explainable AI',['xai_macro','xai_per_class','xai_fraction','xai_seed','xai_fit','external_xai_examples']]
  ]
  const labels={class_counts:'Pemetaan dan jumlah kelas',manifest:'Manifes ISIC dan SHA-256',environment:'Lingkungan dan dependensi'}
  const csvGroup=([name,files],i)=>{
   const rows=files.map(k=>D[k]?.length?btn('csv:'+k,`<span>${labels[k]||sets[k]}<small>${amount(D[k].length)} baris · CSV</small></span>${ic('download',16)}`,'hit','Unduh '+(labels[k]||sets[k])+' (CSV)'):notice(sets[k]+' · Artefak belum tersedia')).join('')
   return fold(name,`<div class="downloads">${rows}</div>`,i===0)
  }
  return `<section class="box dl-highlight dl-files">
    <div><div class="eyebrow">Publikasi · 18 Desember 2026</div>
     <h2>Kapsul Code Ocean v1.0</h2>
     <p>Kapsul publik menghitung ulang metrik dari probabilitas tersimpan. Model tidak dilatih ulang dan bobot privat tidak diperlukan.</p>
     <div class="actions">${link(urls.co,'Buka kapsul','primary')}${link(urls.git,ic('git',16)+'GitHub','outline')}${link(urls.doi,'DOI '+urls.doi.split('doi.org/')[1])}</div>
    </div>
    <div class="dl-packet"><h3>Unduh hasil penelitian</h3><p>Laporan singkat atau seluruh tabel dengan nilai sebelum pembulatan tampilan.</p>
     <div class="actions">${pdf}${btn('json',ic('download',15)+'Semua tabel · JSON','outline')}</div></div>
   </section>
   <div class="dl-columns">
    <article class="box dl-catalog">${title('Tabel penelitian','Buka kelompok data untuk memilih berkas CSV. Sel kosong pada metrik rasio menandakan penyebut nol.')}
     ${groups.map(csvGroup).join('')}</article>
    <div class="stack">${accuracyPanel()}
     <article class="box dl-sources">${title('Sumber citra')}${dataLinks()}${jump('explorer','Unduh visualisasi XAI')}</article>
    </div>
   </div>
   <div class="split">
    <article class="box reveal">${title('Kartu dataset','Skin Diseases Image Dataset · versi 1',chip('Dataset Card'))}
     ${facts([['Cakupan',amount(audit.clean)+' citra terkurasi · '+cls.length+' kelas'],['Pembagian',total('train')+' latih · '+total('validation')+' validasi · '+total('test')+' uji'],['Batas data','Kemiripan citra belum memastikan pemisahan per pasien.'],['Hak sumber','Kaggle mencantumkan “Data files © Original Authors”. Foto internal tidak disertakan.'],['Sampel ISIC',ext.n+' foto dermoskopi · '+link('https://creativecommons.org/publicdomain/zero/1.0/','CC0 1.0')]])}
     ${jump('dataset','Lihat distribusi kelas')}
    </article>
    <article class="box reveal">${title('Kartu model','ConvNeXt-Tiny · PyTorch',chip('Model Card','mint'))}
     ${facts([['Konfigurasi',full(best)],['Masukan','RGB '+config.image_size+' × '+config.image_size+' · normalisasi ImageNet'],['Keluaran',cls.length+' probabilitas kelas · softmax'],['Uji internal',pct(winner.accuracy)+' akurasi · '+dec(winner.macro_f1)+' F1 makro'],['Uji ISIC',ext.correct+' dari '+ext.n+' benar · '+ext.melanoma_correct+' dari '+melCount+' melanoma dikenali'],['Penggunaan','Evaluasi metode untuk penelitian. Belum tervalidasi secara klinis.']])}
     ${jump('limitations','Batas penggunaan')}
    </article>
   </div>
   <div class="dl-columns">
    <article class="box dl-reproduce reveal">
     ${title('Menjalankan ulang evaluasi')}
     ${flow([
      ['Pilih Reproducible Run',`Buka kapsul terbit. Skrip ${code('code/run')} memeriksa integritas arsip dan menghitung ulang metrik pada CPU tanpa akses jaringan.`],
      ['Periksa keluaran',`Di direktori ${code('results')}, buka ${code('laporan.html')} dan ${code('external_report.html')}. Bandingkan tabel CSV dengan nilai sebelum pembulatan. Visualisasi XAI eksternal disalin dari arsip.`],
      ['Alternatif lokal',`Unduh salinan kapsul dan pertahankan susunan direktori ${code('code')} dan ${code('data')}. Dengan Python 3.12 dan Pillow, jalankan perintah ini dari direktori induknya.<br>${code('python -B code/test.py')}`]
     ])}
     ${fold('Lingkungan eksperimen dan dependensi',table(['Komponen','Versi atau perangkat'],D.environment.map(row=>[esc(row.name),esc(row.version)]))+btn('csv:environment',ic('download',15)+'Unduh versi · CSV','outline'))}
    </article>
    <div class="stack">${citation()}
     <article class="box reveal">${title('Akses dan lisensi')}
      <p>Kontribusi data tim mengikuti ${link(urls.cc,'CC BY 4.0')}. Kode kapsul berlisensi MIT. Grafik di sini disusun ulang dari hasil penelitian.</p>
      <p>Inferensi ulang memerlukan checkpoint dan data yang diakses dengan izin. Kapsul publik tidak menyertakan bobot, masker, vektor fitur, citra internal, atau identitas sampel internal.</p>
     </article>
    </div>
   </div>`
 }

 function about(){
  return `<section class="box dl-highlight dl-about">
    <div><div class="eyebrow">DermaLens · Teknik Informatika</div>
     <h2>${study}</h2><p>${goal}</p>
     <div class="actions">${jump('pipeline','Ikuti alur penelitian','primary')}${jump('findings','Baca temuan','outline')}</div></div>
    <div class="dl-profile"><span class="avatar" aria-hidden="true">TR</span><div><small>Peneliti</small><h3>Tegar Reski Pratama</h3><p>Teknik Informatika<br>Universitas Muhammadiyah Malang</p></div></div>
   </section>
   <div class="split">
    <article class="box">${title('Pertanyaan penelitian')}
     ${flow([['Klasifikasi','Bagaimana perubahan kinerja saat tahap fitur terakhir ikut dilatih dan saat sebagian fitur awal ditutup?','comparison'],['Penjelasan','Seberapa stabil dan cepat Grad-CAM++, LIME, serta Partition SHAP menjelaskan prediksi model?','tradeoff'],['Generalisasi','Bagaimana model mengklasifikasikan citra nevus dan melanoma dari sumber lain?','external']])}
    </article>
    <div class="stack">
     <article class="box dl-repro-info">${title('Reproduksibilitas')}
      <p>DermaLens menampilkan hasil eksperimen tersimpan. Pembaca dapat menghitung ulang metrik dari probabilitas dalam kapsul Code Ocean dan memeriksa metode pengukuran pada dokumentasi riset.</p>
      <div class="actions">${jump('artifacts','Artefak dan unduhan')}${jump('methodology','Metode dan referensi')}</div></article>
     ${citation()}
    </div>
   </div>`
 }

 switch(page){
  case 'findings':return findings()
  case 'limitations':return limitations()
  case 'methodology':return methodology()
  case 'artifacts':return artifacts()
  case 'about':return about()
 }
}
