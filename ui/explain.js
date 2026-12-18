// External validation & explainability. Keep the external panel selection separate
// from the global model and internal XAI cohort. Only A2 has published panels.
const xp = {
  photo:'ISIC_0000002', truth:'all', outcome:'all',
  panel:'ISIC_0000002', method:'all', group:'all', metric:'fidelity_advantage',
  series:'seed', objective:'fidelity_advantage', cohort:'all'
}
const xpMethods = ['Grad-CAM++','LIME','SHAP']
const xpLabels = ['Citra masukan','Grad-CAM++','LIME','Partition SHAP']
const xpLabel = k => xpLabels[xpMethods.indexOf(k)+1]
const xpColors = ['var(--cyan)','var(--violet)','var(--mint)']
const xpFigures = () => D.external_xai_examples || []
const xpFig = () => xpFigures().find(d=>d.isic_id===xp.panel)
const xpSource = id => D.manifest.find(d=>d.isic_id===id)
const xpLink = id => `<a href="${esc(xpSource(id).source_url)}" rel="noopener noreferrer" target="_blank">ISIC Archive · CC0 1.0 ${ic('external',14)}</a>`
const xpStatus = correct => chip(correct?'Prediksi benar':'Prediksi salah',correct?'mint':'orange')
const xpCSV = (k,label='CSV') => btn('csv:'+k,ic('download',15)+label,'link')
const xpEmpty = name => notice('Artefak belum tersedia untuk '+name+'.')
const xpExpand = ic('expand',16)
function xpSelect(key, label, list){
  return `<label class="xp-field"><span>${label}</span><select data-xp-field="${key}">${list.map(([k,v])=>
    `<option value="${k}" ${String(k)===xp[key]?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`
}
function xpTabs(key,label,list){
  return `<div class="xp-tabs" role="group" aria-label="${label}">${list.map(([k,v])=>
    `<button type="button" data-xp-field="${key}" value="${k}" aria-pressed="${xp[key]===String(k)}">${v}</button>`).join('')}</div>`
}
function xpSummary(items){
  return `<div class="xp-summary">${items.map(([name,value,caption])=>
    `<div><small>${name}</small><strong>${value}</strong>${caption?`<small>${caption}</small>`:''}</div>`).join('')}</div>`
}
function xpGallery(rows, selected){
  const ids = rows.map(p=>[p.isic_id,p.isic_id])
  const thumb = p => {
    const id=p.isic_id, hasPanel=xpFigures().some(o=>o.isic_id===id)
    const alt=`${id} · ${short[p.truth]} → ${short[p.predicted]} · ${p.correct?'Benar':'Salah'}${hasPanel?' · Panel XAI tersedia':''}`
    return `<button type="button" class="xp-thumb" data-xp-field="photo" value="${id}" aria-label="${alt}" title="${alt}" aria-pressed="${id===xp.photo}">
      <img loading="lazy" decoding="async" width="224" height="224" src="${png(id+'_thumb.png')}" alt="${alt}">
      <span class="${p.correct?'xp-ok':'xp-miss'}">${ic(p.correct?'check':'close',14)}</span>${hasPanel?'<b>XAI</b>':''}</button>`
  }
  return `<div class="xp-pair"><article class="box">
    ${title('Galeri ISIC',`${rows.length} citra · CC0 1.0 · Pilih foto untuk melihat skornya.`,xpCSV('external_predictions','Prediksi CSV'))}
    <div class="xp-fields">
      ${xpSelect('truth','Kelas acuan',[['all','Semua kelas'],[4,classes[4]],[5,classes[5]]])}
      ${xpSelect('outcome','Prediksi',[['all','Semua'],[1,'Benar'],[0,'Salah']])}
      ${selected?xpSelect('photo','ID sampel',ids):''}
    </div>
    ${selected?`<div class="xp-photos">${rows.map(thumb).join('')}</div>
      <div class="xp-key"><span><i class="xp-ok">${ic('check',13)}</i> Benar</span><span><i class="xp-miss">${ic('close',13)}</i> Salah</span><span>XAI · Ada panel penjelasan</span></div>`:
      `<p role="status">Tidak ada citra dengan kombinasi filter ini.</p><button type="button" class="link" data-xp-reset>Tampilkan semua citra ${ic('arrow',15)}</button>`}
    </article>
    <article class="box xp-photo-detail" aria-live="polite" tabindex="-1">
      ${selected?xpCase(selected):title('Tidak ada prediksi yang sesuai','Sesuaikan kelas acuan atau status prediksi untuk memilih citra.')}
    </article></div>`
}
function xpCase(p){
  const id=p.isic_id
  const top=classes.map((name,i)=>({name,score:p['p'+i]})).sort((a,b)=>b.score-a.score)
  const score = ({name,score}) => `<div class="xp-score"><span>${name}</span><b>${score>0&&score<.0001?'&lt;0,01%':pct(score)}</b><i><span style="width:${score*100}%"></span></i></div>`
  return `<div class="xp-case">
    <button type="button" class="xp-case-img" data-xp-preview="photo" aria-label="Perbesar ${id}">
      <img width="224" height="224" src="${png(id+'_thumb.png')}" alt="Citra dermoskopi ${id}, acuan ${classes[p.truth]}"><i>${xpExpand}</i>
    </button>
    <div>${xpStatus(p.correct)}<h2>${id}</h2>${xpLink(id)}</div>
    </div>
    <div class="xp-decision"><div><small>Kelas acuan</small><b>${classes[p.truth]}</b></div>${ic('arrow',18)}<div><small>Prediksi</small><b>${classes[p.predicted]}</b></div></div>
    <h3>Skor softmax tertinggi</h3><p>${full(model)}</p>
    ${top.slice(0,3).map(score).join('')}
    <details><summary>Semua skor lain (${top.length-3})</summary>${top.slice(3).map(score).join('')}</details>
    <p>Model memilih skor tertinggi dari sepuluh kelas. Skor tinggi pun dapat menyertai prediksi yang salah.</p>
    ${xpFigures().some(o=>o.isic_id===id)?
      btn('page:explorer',`Lihat XAI · ${full('A2')} ${ic('arrow',15)}`,'link xp-to-panel'):''}`
}
function xpExternal(){
  if(!D.external_predictions?.length || !D.external_comparison?.length) return xpEmpty('pengujian eksternal')
  const ext=by('external_comparison')[0], internal=m(model), rows=by('external_predictions')
  const melanoma=rows.filter(r=>r.truth===5), nevus=rows.filter(r=>r.truth===4)
  const targets=classes.map((name,id)=>[name,melanoma.filter(p=>p.predicted===id).length])
    .filter(([,n])=>n).sort((a,b)=>b[1]-a[1]).map(([name,n])=>`<b>${n}</b> sebagai ${name}`).join(', ')
  const pool=rows.filter(p=>(xp.truth==='all'||p.truth===+xp.truth) &&
    (xp.outcome==='all'||Number(p.correct)===+xp.outcome))
  const selected=pool.find(p=>p.isic_id===xp.photo) || pool[0]
  if(selected) xp.photo=selected.isic_id
  const ratio = n => n==null?'—':pct(n)
  return `<article class="box xp-head">${xpSummary([
    ['Akurasi internal',pct(internal.accuracy),`${amount(internal.correct)} / ${amount(internal.n_test)} · ${classes.length} kelas acuan`],
    ['Akurasi ISIC',pct(ext.accuracy),`${ext.correct} / ${ext.n} · ${new Set(rows.map(p=>p.truth)).size} kelas acuan`],
    ['Nevus dikenali',`${ext.nevus_correct} / ${nevus.length}`,'Melanocytic Nevi'],
    ['Melanoma dikenali',`${ext.melanoma_correct} / ${melanoma.length}`,'Melanoma']
  ])}
  ${notice(`<b>Keempat model melewatkan seluruh melanoma eksternal.</b> Dari ${melanoma.length} citra melanoma, ${full(model)} mengklasifikasikan ${targets}. Ukuran sampel dan distribusi kelas berbeda dari uji internal. Hasil eksploratif ini belum mendukung penggunaan klinis.`,'warn')}</article>
  ${xpGallery(pool,selected)}
  <article class="box">${title('Hasil pada sampel yang sama',`${ext.n} foto dermoskopi per model · Tanpa penyesuaian model atau ambang keputusan.`,xpCSV('external_comparison'))}
  ${table(['Model','Akurasi internal','Akurasi ISIC','Benar','Salah','Nevus benar','Melanoma benar'],
    D.external_comparison.map(o=>[modelName(o.model),pct(m(o.model).accuracy),pct(o.accuracy),o.correct,o.n-o.correct,`${o.nevus_correct} / ${nevus.length}`,`${o.melanoma_correct} / ${melanoma.length}`]))}
  <p>F1 makro validasi menentukan pemilihan model sebelum pengujian eksternal. Selisih akurasi antarsampel tidak mengisolasi pengaruh sumber citra.</p></article>
  <article class="box">${title('Hasil eksternal per kelas',full(model),xpCSV('external_classification_report'))}
  ${table(['Kelas','Acuan','Prediksi','Benar','Presisi','Recall'],
    by('external_classification_report').map(d=>[classes[d.class_id],d.support,d.predicted,rows.filter(p=>p.truth===d.class_id&&p.correct).length,ratio(d.precision),ratio(d.recall)]))}
  <p>Tanda — berarti penyebut nol. Sepuluh kelas keluaran tetap aktif meski sampel eksternal hanya mencakup dua kelas acuan.</p></article>
  <article class="box">${title('Pemilihan sampel ISIC','Sumber dan SHA-256 setiap citra tersedia dalam manifes.',xpCSV('manifest','Manifes CSV'))}
    <div class="xp-columns">
      <div><h3>Asal dan label</h3><p>Foto dari <a href="https://www.isic-archive.com/" rel="noopener noreferrer" target="_blank">ISIC Archive</a> berlisensi CC0 1.0. Metadata mencatat konfirmasi histopatologi untuk sepuluh melanoma. Metode verifikasi nevus tidak tercantum.</p></div>
      <div><h3>Pemeriksaan kemiripan</h3><p>Perbandingan dengan 27.153 berkas sumber mencakup ID, SHA-256 dan pHash 64-bit dengan jarak Hamming ≤ 4. Tidak ada kecocokan terdeteksi pada pilihan akhir. Pemisahan per pasien belum dapat dipastikan.</p></div>
      <div><h3>Koreksi sampel awal</h3><p>Sepuluh ID nevus pada uji pendahuluan juga muncul di set uji internal. Peneliti menggantinya berdasarkan urutan ID dan penyaringan duplikasi, tanpa melihat prediksi. Ringkasan di sini hanya memakai sampel akhir.</p></div>
    </div>
  </article>`
}

// Pixel bounds in the two public 1820 × 721 Matplotlib panels produced by
// illustrate.py. Show aligned, equal-size crops without recomputing attribution.
function xpCrop(o,index){
  const left=[65,501,937,1372][index]
  const observations={
    ISIC_0000002:['Citra dengan label melanoma','Aktivasi terang di kiri dan di kanan tengah','Segmen merah di kiri tengah, biru di bagian atas','Blok merah di kiri dan bawah, blok biru di tengah bawah'],
    ISIC_0000005:['Citra dengan acuan nevus melanositik','Aktivasi terang di tepi kiri dan kanan bawah','Segmen kemerahan di bagian atas dan biru di kanan tengah','Blok merah di tengah serta biru di bagian atas']
  }
  const alt=`${xpLabels[index]} · ${o.isic_id} · ${observations[o.isic_id]?.[index] || o.reference}`
  return `<span class="xp-crop"><img decoding="async" src="${png(o.isic_id+'.png')}" alt="${alt}" style="left:${-left/382*100}%"></span>`
}
function xpScale(index){
  if(!index) return '<small>RGB · 224 × 224 piksel</small>'
  const cam=index===1
  return `<div class="xp-scale ${cam?'xp-cam':''}"><span>${cam?'0 · Rendah':'− Negatif'}</span><i></i><span>${cam?'Tinggi · 1':'Positif +'}</span></div>`
}
function xpExplorer(){
  const o=xpFig() || xpFigures()[0]
  if(!o) return xpEmpty('panel XAI eksternal')
  xp.panel=o.isic_id
  const pred=by('external_predictions','A2').find(p=>p.isic_id===xp.panel)
  const panels=xp.method==='all'?[0,1,2,3]:[0,+xp.method]
  const status=pred.truth===pred.predicted
  const sampleList=xpFigures().map(p=>[p.isic_id,p.reference+' · '+p.isic_id])
  const tabList=[['all','Semua metode'],...xpMethods.map((k,i)=>[i+1,xpLabel(k)])]
  const notes=[
    '',
    'Aktivasi positif pada lapisan features[7][1]. Warna terang menunjukkan aktivasi lebih tinggi. Panel ini tidak memuat atribusi negatif.',
    `LIME menguji 1.000 variasi citra dengan segmentasi SLIC (target 100 segmen). Warna menunjukkan koefisien model lokal, dengan R² tertimbang ${dec(o.lime_r2)}.`,
    'Kontribusi kelompok piksel terhadap skor target dijumlahkan lintas kanal RGB. Partition SHAP menggunakan pengaburan 31 × 31 dan anggaran 500 evaluasi.'
  ]
  return `<article class="box xp-explorer">
    ${title(full('A2'),'ISIC Archive · CC0 1.0 · Seed '+o.seed,xpSelect('panel','Kelas acuan dan ID',sampleList))}
    ${xpSummary([['Kelas acuan',o.reference],['Kelas prediksi',o.target],['Skor softmax',pct(o.probability)],['Hasil',xpStatus(status)]])}
    <div class="xp-toolbar">
      ${xpTabs('method','Metode visualisasi',tabList)}
      <button type="button" data-xp-download class="link">${ic('download',16)} Unduh panel PNG</button>
    </div>
    <div class="xp-panels ${panels.length===2?'xp-duo':''}">
      ${panels.map(i=>`<button type="button" class="xp-panel" data-xp-preview="${i}" aria-label="Perbesar ${xpLabels[i]}${i?' dan bandingkan dengan citra masukan':''}">
        <span class="xp-panel-name">${xpLabels[i]} ${xpExpand}</span>${xpCrop(o,i)}${xpScale(i)}
      </button>`).join('')}
    </div>
    <div class="xp-toolbar">
      <p>Buka panel untuk memperbesar citra atau menggeser batas perbandingan.</p>
      <button type="button" class="link" data-xp-compare>Bandingkan dengan masukan ${ic('arrow',16)}</button>
    </div>
    ${notice(`Seluruh peta menjelaskan skor <b>${o.target}</b>. ${status?'':`Prediksi ini salah meski skornya ${pct(o.probability)}. `}Peta belum divalidasi sebagai penanda lokasi penyakit. Setiap metode memakai skala sendiri, sehingga intensitas warnanya tidak dapat dibandingkan secara langsung.`,'warn')}
    </article>
    <article class="box">${title('Cara membaca peta','Pada LIME dan Partition SHAP, merah mendukung kelas prediksi dan biru menentangnya.',xpLink(o.isic_id))}
      <div class="xp-columns">${xpMethods.map((k,i)=>`<div><h3>${xpLabel(k)}</h3><p>${notes[i+1]}</p></div>`).join('')}</div>
      <p class="xp-footnote">Panel hanya tersedia untuk ID pertama tiap kelas menurut urutan leksikografis. Kedua prediksi salah. Inferensi ulang untuk ilustrasi memberi skor ${pct(o.probability,4)} pada sampel ini. Arsip pengujian eksternal mencatat ${pct(pred['p'+pred.predicted],4)} untuk target yang sama. PNG menyatukan citra dan peta, sehingga opasitas peta asli tidak dapat diatur.</p>
      <div class="xp-toolbar">${btn('page:external','Buka sampel di galeri ISIC '+ic('arrow',15),'link xp-to-gallery')}
      ${btn('page:xai','Evaluasi XAI pada citra internal '+ic('arrow',15),'link')}</div>
    </article>`
}
function xpPreview(index,compare=false){
  const photo=index==='photo', o=xpFig(), split=!photo && +index>0
  const id=photo?xp.photo:o.isic_id
  const caption=photo?'Citra ISIC':xpLabels[index]
  const cut=compare?50:0
  openModal(caption+' · '+id,`<div class="xp-preview">
    <div class="xp-lens" tabindex="0" role="region" aria-label="Pratinjau citra, gulir setelah memperbesar">
      <div class="xp-zoomed" style="--cut:${cut}%">
        ${photo?`<img src="${png(id+'_thumb.png')}" alt="${id} · ${classes[xpSource(id).class_id]}">`:xpCrop(o,0)}
        ${split?`<div class="xp-overlay">${xpCrop(o,index)}</div><div class="xp-guide" ${compare?'':'hidden'}></div>`:''}
      </div>
    </div>
    <div class="xp-sliders">
      ${split?`<label><span>Citra masukan</span><input aria-label="Batas citra masukan dan ${caption}" type="range" min="0" max="100" value="${cut}" data-xp-cut><span>${caption}</span></label>`:''}
      <label><span>Perbesaran</span><input aria-label="Perbesaran citra" type="range" min="100" max="300" step="10" value="100" data-xp-zoom><output>100%</output></label>
    </div>
    ${photo?'':`<small>${full('A2')} · Acuan ${o.reference} · Prediksi ${o.target} · ${pct(o.probability)}</small>`}
  </div>`)
  const stage=root.querySelector('.xp-preview'), lens=stage.querySelector('.xp-lens'), zoom=stage.querySelector('.xp-zoomed')
  xpAuditImages(stage)
  const divider=stage.querySelector('[data-xp-cut]'), slider=stage.querySelector('[data-xp-zoom]')
  if(divider){
    divider.oninput=()=>{
      zoom.style.setProperty('--cut',divider.value+'%')
      zoom.querySelector('.xp-guide').hidden=[0,100].includes(+divider.value)
      divider.setAttribute('aria-valuetext',`${divider.value}% citra masukan, ${100-divider.value}% ${caption}`)
    }
    divider.oninput()
  }
  // Native scrolling handles touch and keyboard. Use pointer capture for
  // mouse dragging when the image is larger than the visible window.
  lens.onpointerdown=e=>{
    if(e.pointerType!=='mouse'||e.button!==0||+slider.value===100)return
    const left=lens.scrollLeft+e.clientX,top=lens.scrollTop+e.clientY
    lens.setPointerCapture(e.pointerId)
    lens.onpointermove=event=>{lens.scrollLeft=left-event.clientX;lens.scrollTop=top-event.clientY}
    lens.onlostpointercapture=()=>{lens.onpointermove=null}
    e.preventDefault()
  }
  slider.oninput=()=>{
    const cx=(lens.scrollLeft+lens.clientWidth/2)/lens.scrollWidth
    const cy=(lens.scrollTop+lens.clientHeight/2)/lens.scrollHeight
    zoom.style.width=slider.value+'%'
    lens.classList.toggle('xp-pan',+slider.value>100)
    lens.scrollLeft=cx*lens.scrollWidth-lens.clientWidth/2
    lens.scrollTop=cy*lens.scrollHeight-lens.clientHeight/2
    slider.setAttribute('aria-valuetext',slider.value+'%')
    stage.querySelector('output').value=slider.value+'%'
  }
}

const xpMetrics = {
  fidelity_advantage:['Fidelity Δ','Δ positif berarti penutupan area pendukung lebih menurunkan probabilitas target daripada kontrol acak seukuran. Jika negatif, penurunan pada kontrol lebih besar.'],
  repeat_rho:['Stability · ρ','Korelasi peringkat Spearman pada atribusi positif dari sepuluh pasang ulangan. Makin dekat ke 1, makin konsisten urutannya.'],
  brightness_rho:['Robustness · ρ','Uji hanya mengubah kecerahan ±1% saat kelas prediksi tetap. Nilai ρ mendekati 1 berarti peringkat lebih serupa. Nilai negatif berarti arah urutan cenderung berlawanan.'],
  seconds:['Runtime · detik','Rerata waktu untuk menghasilkan satu penjelasan pada perangkat penelitian. Waktu lebih singkat berarti proses lebih cepat.']
}
const xpMetricList = Object.entries(xpMetrics).map(([k,[s]])=>[k,s])
const xpGroupList = [['all','Semua kelas · makro'],...classes.map((s,i)=>[i,s])]
const xpFormat = (key,n) => dec(n,key==='seconds'?3:4)

const xpMethod = name => `<span class="xp-model"><i style="background:${xpColors[xpMethods.indexOf(name)]}"></i>${xpLabel(name)}</span>`
function xpRows(group){
  return group==='all'?D.xai_macro:D.xai_per_class.filter(r=>r.class_id===+group)
}
// Keep the same scales when switching classes/models. Include zero, and use
// the next tenth (Fidelity) or whole second beyond the observed range.
const xpDomain = Object.fromEntries(xpMetricList.map(([k])=>{
  const values=[...(D.xai_per_class||[]),...(D.xai_macro||[])].map(r=>r[k])
  const factor=k==='fidelity_advantage'?10:1
  const lo=Math.floor(Math.min(0,...values)*factor)/factor
  const hi=Math.ceil(Math.max(1/factor,...values)*factor)/factor
  return [k,[lo,hi]]
}))
function xpRange(k){
  const [lo,hi]=xpDomain[k],p=k==='fidelity_advantage'?1:0
  return `${dec(lo,p)} hingga ${dec(hi,p)} · ${k==='seconds'?'↓':'↑'}`
}
function xpTrack(metric,value,color){
  const [lo,hi]=xpDomain[metric], zero=-100*lo/(hi-lo)
  const span=100*value/(hi-lo)
  return `<span class="xp-track" aria-hidden="true">
    <i style="left:${zero+Math.min(0,span)}%;width:${Math.abs(span)}%;background:${color}"></i>
    ${lo<0?`<b style="left:${zero}%"></b>`:''}</span>`
}
function xpMetricGrid(){
  const rows=xpRows(xp.group).filter(r=>r.model===model)
  if(!rows.length) return xpEmpty('kelas yang dipilih')
  const negative=rows.filter(r=>r.fidelity_advantage<0)
  return `<article class="box">
    ${title(full(model),`${rows[0].n} citra internal · ${xp.group==='all'?'Rerata makro dari sepuluh kelas':classes[+xp.group]}`,xpSelect('group','Kelas acuan',xpGroupList))}
    <div class="xp-metrics">${Object.entries(xpMetrics).map(([k,[s,description]])=>`<section>
      <div class="xp-metric-head"><h3>${s}</h3><small>${xpRange(k)}</small></div>
      ${rows.map(r=>`<div class="xp-bar"><span>${xpLabel(r.method)}</span>${xpTrack(k,r[k],xpColors[xpMethods.indexOf(r.method)])}<b>${xpFormat(k,r[k])}</b></div>`).join('')}
      <p>${description}</p></section>`).join('')}
    </div>
    ${negative.length?notice(`<b>Fidelity Δ negatif</b> untuk ${negative.map(r=>xpLabel(r.method)+' ('+dec(r.fidelity_advantage)+')').join(', ')}. Pada pilihan ini, penutupan area pendukung memberi penurunan skor yang lebih kecil daripada kontrol acak.`,'warn'):''}
    <div class="xp-toolbar">${xpCSV(xp.group==='all'?'xai_macro':'xai_per_class',xp.group==='all'?'CSV makro · semua model':'CSV per kelas · semua model')}
      ${btn('page:tradeoff','Bandingkan metode '+ic('arrow',15),'link')}</div>
    </article>`
}
function xpClassGrid(){
  const rows=by('xai_per_class'), k=xp.metric
  return `<article class="box">${title('Perbandingan antarkelas',`${full(model)} · Dua citra per kelas acuan.`,xpSelect('metric','Metrik',xpMetricList))}
    ${table(['Kelas acuan',...xpMethods.map(xpLabel)],classes.map((s,c)=>[s,...xpMethods.map((name,i)=>{
      const r=rows.find(r=>r.class_id===c && r.method===name)
      return `<div class="xp-cell">${xpFormat(k,r[k])}${xpTrack(k,r[k],xpColors[i])}</div>`
    })]))}
    <div class="xp-toolbar"><p>${k==='fidelity_advantage'?'Garis tegak menandai nol. Batang ke kiri menunjukkan nilai negatif.':xpMetrics[k][1]}</p>${xpCSV('xai_per_class')}</div>
  </article>`
}
function xpExports(id,filename){
  return `<div class="xp-exports">${['svg','png'].map(fmt=>
    `<button type="button" class="link" data-xp-plot="${id}" data-xp-file="${filename}" value="${fmt}" aria-label="Unduh grafik ${fmt.toUpperCase()}">${ic('download',14)}${fmt.toUpperCase()}</button>`).join('')}</div>`
}
function xpSeries(){
  const key=xp.series, dataset='xai_'+key, seed=key==='seed'
  const picker=xpTabs('series','Pengelompokan Fidelity',[['seed','Seed'],['fraction','Fraksi masker']])
  if(!D[dataset]?.length) return `<article class="box">${picker}${xpEmpty('perbandingan '+(seed?'seed':'fraksi masker'))}</article>`
  const data=by(dataset), xValues=[...new Set(data.map(r=>r[key]))].sort((a,b)=>a-b)
  const xLabel=v=>seed?v:pct(v,0)
  const heading=seed?'Seed':'Fraksi piksel'
  const x=i=>60+i*332/(xValues.length-1)
  const lo=Math.floor(Math.min(0,...data.map(r=>r.fidelity_advantage))*10)
  const hi=Math.ceil(Math.max(0,...data.map(r=>r.fidelity_advantage))*10)
  const y=value=>200-(10*value-lo)*138/(hi-lo)
  const sample=(m,v)=>data.find(r=>r.method===m&&r[key]===v)
  const ticks=Array.from({length:hi-lo+1},(_,i)=>(lo+i)/10)
  const svg=`<svg id="xp-series" class="xp-plot" viewBox="0 0 430 270" role="img" aria-label="Fidelity Δ menurut ${heading}, angka tersedia pada tabel.">
    <text x="10" y="16" font-weight="700">Fidelity Δ · ${full(model)}</text>
    ${xpMethods.map((m,i)=>`<circle cx="${16+135*i}" cy="37" r="4" fill="${xpColors[i]}"/><text x="${26+135*i}" y="41">${xpLabel(m)}</text>`).join('')}
    ${ticks.map(v=>`<path d="M52 ${y(v)}H402" stroke="${v===0?'var(--muted)':'var(--line)'}"/><text x="44" y="${y(v)+4}" text-anchor="end">${dec(v,1)}</text>`).join('')}
    ${xValues.map((v,i)=>`<text x="${x(i)}" y="222" text-anchor="middle">${xLabel(v)}</text>`).join('')}
    <text x="226" y="249" text-anchor="middle" font-weight="700">${heading}</text>
    ${xpMethods.map((m,i)=>{
      const values=xValues.map(v=>sample(m,v).fidelity_advantage)
      const points=values.map((v,j)=>x(j)+','+y(v)).join(' ')
      return `<polyline stroke="${xpColors[i]}" points="${points}" fill="none" stroke-width="2"/>
      ${values.map((v,j)=>`<circle cx="${x(j)}" cy="${y(v)}" r="4.4" fill="${xpColors[i]}" stroke="var(--box)" stroke-width="1.3"><title>${xpLabel(m)} · ${heading} ${xLabel(xValues[j])} · Δ ${dec(v)}</title></circle>`).join('')}`
    }).join('')}
    </svg>`
  return `<article class="box">${title('Fidelity menurut kondisi uji',`${data[0].n} citra internal · Seluruh kelas · ${seed?'Rerata tiga fraksi masker per seed':'Rerata lima seed per fraksi masker'}.`,picker)}
    <div class="xp-series-grid">
      <div>${svg}${xpExports('xp-series','XAI_'+model+'_'+key)}</div>
      <div>${table([heading,...xpMethods.map(xpLabel)],xValues.map(v=>[xLabel(v),...xpMethods.map(m=>dec(sample(m,v).fidelity_advantage))]))}
      <p>Peneliti mengganti 10%, 20% atau 30% piksel dengan atribusi positif tertinggi menggunakan citra yang dikaburkan. Fidelity Δ adalah penurunan skor target akibat penggantian ini dikurangi rerata penurunan pada lima kontrol acak berukuran sama.</p>
      ${xpCSV(dataset,'Semua model · CSV')}</div>
    </div>
  </article>`
}
function xpLocalFit(){
  if(!D.xai_fit?.length) return xpEmpty('kecocokan lokal internal')
  const rows=by('xai_fit')
  return `<article class="box">${title('Kecocokan penjelasan lokal',`${full(model)} · Rerata pada ${rows[0].n} citra internal per seed.`,xpCSV('xai_fit'))}
    <div class="xp-series-grid"><div>${table(['Seed','R² LIME','|Residu| SHAP'],rows.map(r=>[r.seed,dec(r.lime_r2),r.shap_abs_residual.toExponential(3).replace('.',',')]))}</div>
    <div><h3>R² tertimbang · LIME</h3><p>Nilai mendekati 1 menunjukkan kecocokan yang tinggi antara model lokal dan skor model asli pada variasi citra di sekitar sampel. Nilai negatif berarti model lokal lebih buruk daripada acuan rerata tertimbang.</p>
    <h3>Residu absolut · Partition SHAP</h3><p>Selisih absolut antara skor target dan jumlah nilai dasar serta seluruh kontribusi. Nilai kecil menunjukkan bahwa penjumlahan mendekati skor target. Kedua ukuran ini tidak menilai ketepatan klinis.</p></div></div>
    </article>`
}
function xpEvaluation(){
  return xpMetricGrid()+xpClassGrid()+xpSeries()+xpLocalFit()+
    notice('Evaluasi memakai 20 citra uji internal yang sama untuk keempat model. Setiap model menjelaskan kelas prediksinya sendiri. Pengukuran yang sah untuk semua metode dirata-ratakan per citra, lalu per kelas, lalu lintas kelas. Dua panel ISIC di XAI Explorer terpisah dari pengukuran ini.')
}

function xpTradeoff(){
  const rows=by('xai_macro'), metric=xp.objective
  const criteria=['fidelity_advantage','repeat_rho','brightness_rho']
  const best=metric==='seconds'?Math.min(...rows.map(r=>r[metric])):Math.max(...rows.map(r=>r[metric]))
  const leading=rows.filter(r=>r[metric]===best)
  const pareto=rows.filter(r=>!rows.some(q=>criteria.every(k=>q[k]>=r[k]) && criteria.some(k=>q[k]>r[k])))
  const xs=Math.ceil(Math.max(...D.xai_macro.map(r=>r.seconds)))
  const y0=Math.floor(Math.min(0,...D.xai_macro.map(r=>r.fidelity_advantage))*10)
  const y1=Math.ceil(Math.max(0,...D.xai_macro.map(r=>r.fidelity_advantage))*10)
  const x=t=>60+340*t/xs, y=v=>222-168*(v*10-y0)/(y1-y0)
  const plot=`<svg id="xp-joint" class="xp-plot" viewBox="0 0 440 283" role="img" aria-label="Runtime dan Fidelity Δ untuk ${full(model)}. Angka tiap metode tersedia pada tabel.">
    <text x="8" y="16" font-weight="700">${full(model)}</text>
    <text x="8" y="37">Fidelity Δ ↑</text>
    ${Array.from({length:y1-y0+1},(_,i)=>(i+y0)/10).map(v=>`<path d="M56 ${y(v)}H410" stroke="${v===0?'var(--muted)':'var(--line)'}"/><text x="44" y="${y(v)+4}" text-anchor="end">${dec(v,1)}</text>`).join('')}
    ${Array.from({length:xs+1},(_,i)=>i).map(v=>`<text x="${x(v)}" y="243" text-anchor="middle">${v}</text>`).join('')}
    <text x="230" y="269" text-anchor="middle">Runtime (detik)</text>
    ${rows.map(r=>{
      const color=xpColors[xpMethods.indexOf(r.method)]
      const px=x(r.seconds),py=y(r.fidelity_advantage),right=px>290
      return `<g><title>${xpLabel(r.method)} · ${dec(r.seconds,3)} detik · Δ ${dec(r.fidelity_advantage)}</title>
      <path d="M${px} ${py}V226" stroke="${color}" stroke-opacity=".45" stroke-dasharray="2 4"/>
      <circle cx="${px}" cy="${py}" fill="${color}" r="5.5"/>
      <text x="${px+(right?-10:10)}" y="${py-9}" text-anchor="${right?'end':'start'}" font-weight="700">${xpLabel(r.method)}</text></g>`
    }).join('')}</svg>`
  const data=xpRows(xp.cohort)
  return `<article class="box">
    ${title('Fidelity dan waktu komputasi',`Rerata makro · ${rows[0].n} citra uji internal · Lima seed.`,xpExports('xp-joint','XAI_'+model+'_fidelity_runtime'))}
    <div class="xp-series-grid">
      <div>${plot}<p>Makin ke kiri, waktu komputasi makin singkat. Posisi lebih tinggi menunjukkan selisih penurunan skor yang lebih besar terhadap kontrol acak.</p></div>
      <div class="xp-preference">${xpSelect('objective','Fokus perbandingan',xpMetricList)}
        <small>${metric==='seconds'?'Waktu tersingkat':'Nilai tertinggi'} · ${full(model)}</small>
        <strong>${leading.map(r=>xpLabel(r.method)).join(' dan ')}</strong>
        <p>${xpMetrics[metric][0]} <b>${xpFormat(metric,best)}</b>. ${xpMetrics[metric][1]}</p>
        <div>${rows.map(r=>`<div class="xp-bar"><span>${xpLabel(r.method)}</span>${xpTrack(metric,r[metric],xpColors[xpMethods.indexOf(r.method)])}<b>${xpFormat(metric,r[metric])}</b></div>`).join('')}</div>
      </div>
    </div>
    ${notice(`<b>Kandidat Pareto untuk ${full(model)}</b> mencakup ${pareto.map(r=>xpLabel(r.method)).join(', ')}. Pada Fidelity Δ dan dua korelasi peringkat, tidak ada metode lain dengan hasil setidaknya setara di setiap ukuran dan lebih tinggi di setidaknya satu ukuran. Protokol menilai waktu secara terpisah.`)}
    </article>
    <article class="box">${title('Tiga metode pada empat model','Setiap model menjelaskan prediksinya sendiri. Kelas target antarmodel dapat berbeda pada citra yang sama.',xpSelect('cohort','Kelas acuan',xpGroupList))}
      ${table(['Konfigurasi','Metode','Fidelity Δ','ρ ulangan','ρ kecerahan','Detik'],
        data.map(r=>[modelName(r.model),xpMethod(r.method),...xpMetricList.map(([k])=>
          `<div class="xp-cell">${xpFormat(k,r[k])}${xpTrack(k,r[k],colors[r.model])}</div>`)]))}
      <div class="xp-toolbar"><p>${data[0].n} citra untuk setiap kombinasi model dan metode. Batang menggunakan warna model dan skala yang sama di setiap kolom. Garis tegak pada Δ menandai nol. Nilai negatif menunjukkan penurunan skor yang lebih besar pada kontrol acak.</p>
      ${xpCSV(xp.cohort==='all'?'xai_macro':'xai_per_class')}</div>
    </article>
    <article class="box">${title('Batas perbandingan')}
      <div class="xp-columns">
        <div><h3>Ukuran sampel</h3><p>Dua citra per kelas membatasi interpretasi. Agregat deskriptif ini tidak menunjukkan signifikansi statistik atau keunggulan universal.</p></div>
        <div><h3>Representasi berbeda</h3><p>Aktivasi lapisan fitur, segmen lokal dan kelompok piksel memiliki resolusi berbeda. Peta yang konsisten tetap dapat menjelaskan prediksi yang salah.</p></div>
        <div><h3>Jenis gangguan</h3><p>Kestabilan saat kecerahan berubah ±1% tidak menjamin ketahanan pada rotasi, perubahan perangkat atau populasi lain.</p></div>
      </div>
      <div class="xp-toolbar">${btn('page:xai','Periksa tiap pengukuran '+ic('arrow',15),'link')+
      btn('page:explorer','Lihat dua contoh eksternal '+ic('arrow',15),'link')}</div>
    </article>`
}
function explainPage(page){
  if(page==='external') return xpExternal()
  if(page==='explorer') return xpExplorer()
  if(!D.xai_macro?.length || !D.xai_per_class?.length) return xpEmpty('evaluasi XAI internal')
  return page==='xai'?xpEvaluation():xpTradeoff()
}
function mountExplain(){
  const scope=root.querySelector('main')
  scope.querySelectorAll('[data-xp-field]').forEach(control=>{
    const select=control.tagName==='SELECT'
    control.addEventListener(select?'change':'click',()=>{
      const key=control.dataset.xpField, value=control.value
      xp[key]=value
      render()
      const query=select?`select[data-xp-field="${key}"]`:`button[data-xp-field="${key}"][value="${value}"]`
      const replacement=root.querySelector(query)
      replacement?.focus({preventScroll:true})
      if(key==='photo'&&matchMedia('(max-width: 820px)').matches){
        const detail=root.querySelector('.xp-photo-detail')
        detail.focus({preventScroll:true})
        detail.scrollIntoView({block:'nearest'})
      }
    })
  })
  scope.querySelector('[data-xp-reset]')?.addEventListener('click',()=>{
    xp.truth=xp.outcome='all'
    render()
    root.querySelector('[data-xp-field="truth"]')?.focus({preventScroll:true})
  })
  scope.querySelector('.xp-to-panel')?.addEventListener('click',()=>{
    xp.panel=xp.photo
    xp.method='all'
  })
  scope.querySelector('.xp-to-gallery')?.addEventListener('click',()=>{
    xp.photo=xp.panel
    xp.truth=xp.outcome='all'
    model='A2'
  })
  scope.querySelectorAll('[data-xp-preview]').forEach(b=>b.addEventListener('click',()=>xpPreview(b.dataset.xpPreview)))
  scope.querySelector('[data-xp-compare]')?.addEventListener('click',()=>xpPreview(xp.method==='all'?'1':xp.method,true))
  scope.querySelector('[data-xp-download]')?.addEventListener('click',()=>save('DermaLens_Original_Partial_Fine-Tuning_A2_'+xp.panel+'.png',png(xp.panel+'.png')))
  scope.querySelectorAll('[data-xp-plot]').forEach(b=>b.addEventListener('click',()=>{
    const {xpPlot,xpFile}=b.dataset
    saveChart(scope.querySelector('#'+xpPlot),xpFile,b.value)
  }))
  xpAuditImages(scope)
}
function xpAuditImages(scope){
  scope.querySelectorAll('img').forEach(img=>{
    const report=()=>{
      const missing=document.createElement('span')
      missing.className='xp-missing'
      missing.textContent='Citra tidak tersedia'
      img.replaceWith(missing)
    }
    if(img.complete && !img.naturalWidth) report()
    else img.addEventListener('error',report,{once:true})
  })
}
