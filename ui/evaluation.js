// Evaluation controls

let evUnit='n',evRow=5,evCol=5,evClassMetric='f1',evOrder='rank',evCurve=5,evKind='roc',evMetric='accuracy'
const evLegend={
 accuracy:['Akurasi','Proporsi citra dengan prediksi kelas yang tepat.',true],
 balanced_accuracy:['Balanced accuracy','Rata-rata recall antarkelas. Setiap kelas berbobot sama.',true],
 macro_precision:['Presisi makro','Rata-rata proporsi prediksi benar di antara prediksi positif setiap kelas.'],
 macro_recall:['Recall makro','Rata-rata proporsi citra tiap kelas yang dikenali. Nilainya sama dengan balanced accuracy.'],
 macro_f1:['F1 makro','Rata-rata harmonik presisi dan recall dihitung per kelas, kemudian dirata-ratakan.'],
 weighted_f1:['F1 tertimbang','F1 setiap kelas dibobot menurut banyaknya citra kelas tersebut.'],
 top3_accuracy:['Akurasi top-3','Frekuensi label acuan berada dalam tiga skor tertinggi.',true],
 roc_auc_ovr_macro:['ROC AUC makro','Rerata luas di bawah kurva ROC satu lawan semua.'],
 log_loss:['Log loss','Hukuman logaritmik pada probabilitas kelas acuan. Kesalahan dengan skor tinggi menerima penalti besar.',false,true],
 brier_multiclass_sum:['Skor Brier','Rerata jumlah kuadrat selisih antara probabilitas dan target one-hot per citra. Rentang 0–2.',false,true],
 ece_top_label:['ECE','Selisih absolut akurasi dan keyakinan rata-rata per bin, dibobot jumlah citra. Menggunakan 15 bin.',false,true]
}
const evPairs=[['A1','A2','Fine-tuning pada Original'],['B1','B2','Fine-tuning pada Guard'],['A1','B1','Guard pada Head-Only'],['A2','B2','Guard setelah fine-tuning']]
const evValue=(id,k)=>m(id)[k]??by('metrics',id)[0]?.[k]
const evFmt=(k,x)=>evLegend[k][2]?pct(x):dec(x)
const evDelta=(k,a,b)=>{
 const d=evValue(b,k)-evValue(a,k)
 return (d>0?'+':'')+(evLegend[k][2]?dec(100*d,2)+' pp':dec(d))
}
const evOpt=(id,values,v,label)=>`<select id="${id}" aria-label="${label}">${opts(values,v)}</select>`
const evDownload=k=>btn('csv:'+k,ic('download',15)+'CSV','outline','Unduh CSV · '+sets[k])
const evActions=(id,k)=>`<div class="actions">${btn('expand:'+id,ic('expand',16),'icon','Perbesar grafik')+['svg','png'].map(f=>btn('chart:'+id+':'+f,f.toUpperCase(),'outline')).join('')+evDownload(k)}</div>`
function expandPlot(id){
 const svg=root.querySelector('#'+id)
 openModal('Tampilan grafik',`<div class="evExpanded">${svg.outerHTML.replace('id="'+id+'"','id="evExpandedGraph"')}</div>`)
}
function evSVG(id,w,h,html,label){
 return `<div class="ev-scroll" tabindex="0" role="region" aria-label="${label}"><svg xmlns="http://www.w3.org/2000/svg" id="${id}" role="img" aria-label="${label}" viewBox="0 0 ${w} ${h}" class="ev-plot"><title>${label}</title>${html}</svg></div>`
}
const evText=(x,y,txt,style='',anchor='start')=>`<text x="${x}" y="${y}" fill="var(--muted)" text-anchor="${anchor}" style="${style}">${esc(txt)}</text>`
function evScorePlot(){
 const k=evMetric, hmax=Math.max(1,...keys.map(id=>evValue(id,k)))
 let g=''
 for(let i=0;i<=4;i++){
  const y=223-i*43
  g+=`<path d="M72 ${y}H862" stroke="var(--line)" stroke-dasharray="4 4"/>`+evText(64,y+4,dec(hmax*i/4,2),'','end')
 }
 keys.forEach((id,i)=>{
  const x=184+(i%2)*163+Math.floor(i/2)*390,v=evValue(id,k),h=172*v/hmax
  g+=`<g><title>${full(id)} · ${evFmt(k,v)}</title><rect x="${x-49}" y="${223-h}" width="98" height="${h}" rx="6" fill="${colors[id]}" opacity="${model===id?1:.8}"/>${evText(x,214-h,evFmt(k,v),'fill:var(--fg);font-size:15px;font-weight:700','middle')+evText(x,245,id+' · '+(i%2?'Partial Fine-Tuning':'Head-Only'),'','middle')}</g>`
 })
 return evSVG('compareSVG',895,292,evText(72,19,evLegend[k][0]+' · Uji internal','fill:var(--fg);font-weight:bold')+g+['Original','Watermark Guard'].map((s,i)=>evText(265+390*i,273,s,'fill:var(--fg);font-weight:bold','middle')).join(''),'Perbandingan '+evLegend[k][0]+' empat konfigurasi')
}
function comparisonPage(){
 const k=evMetric
 return `<article class="box">${title('Peringkat validasi','Urutan ditetapkan dari F1 makro validasi sebelum evaluasi data uji.',evDownload('comparison_models'))}
 ${table(['Konfigurasi','Peringkat','Epoch','F1 validasi','Akurasi uji','F1 makro uji','AUC uji'],ordered.map(d=>[btn('compare:'+d.model,modelName(d.model),'ev-select '+(d.model===model?'on':'')),d.rank_validation,d.epoch,dec(d.val_macro_f1),pct(d.accuracy),dec(d.macro_f1),dec(d.roc_auc_ovr_macro)]))}
 ${notice(`Model terpilih <b>${full(best)}</b> memperoleh F1 makro validasi ${dec(m(best).val_macro_f1)} pada epoch ${m(best).epoch}.`)}</article>
 <article class="box" id="evComparison">${title('Perbandingan metrik','Pilih metrik untuk memperbarui grafik dan empat kontras eksperimen.',evOpt('metricKey',Object.fromEntries(Object.entries(evLegend).map(([key,o])=>[key,o[0]])),k,'Metrik perbandingan'))}
 <p>${evLegend[k][1]} <b>${evLegend[k][3]?'Lebih kecil':'Lebih besar'} lebih baik.</b></p>
 ${evScorePlot()}${evActions('compareSVG','all_metrics')}
 <div class="ev-pairs">${evPairs.map(([a,b,label])=>`<div><h3>${label}</h3><strong>${evDelta(k,a,b)}</strong><small>${full(a)} → ${full(b)}</small></div>`).join('')}</div>
 <p>Selisih dihitung dari nilai akhir dikurangi nilai awal sebelum pembulatan. Satuan pp berarti poin persentase.</p></article>
 <article class="box">${title('Seluruh metrik uji','Pilih nama metrik untuk membaca definisi dan membandingkan model.',evDownload('all_metrics'))}
 ${table(['Metrik',...keys.map(k=>`<span title="${full(k)}">${k}</span>`)],Object.entries(evLegend).map(([key,o])=>[btn('metric:'+key,o[0],'link',o[1]),...keys.map(id=>evFmt(key,evValue(id,key)))]))}
 <div class="ev-legend">${keys.map(modelName).join('')}</div></article>`
}
const evClassList={f1:'F1-score',precision:'Presisi',recall:'Recall',roc_auc_ovr:'ROC AUC'}
const matrixData=()=>by('confusion_matrices').slice().sort((a,b)=>a.actual-b.actual)
function evWrong(i,mat=matrixData()){
 const r=mat[i],v=classes.map((_,k)=>[k,r['pred_'+k]]).filter(([k])=>k!==i).sort((a,b)=>b[1]-a[1])
 return {count:cls[i].test-r['pred_'+i],top:v[0][0],n:v[0][1]}
}
function classPage(){
 const k=evClassMetric,sorted=by('per_class').slice().sort((a,b)=>b[k]-a[k]),rows=sorted.slice(),mat=matrixData()
 if(evOrder==='class')rows.sort((a,b)=>a.class_id-b.class_id)
 if(evOrder==='worst')rows.reverse()
 const hi=sorted[0],lo=sorted.at(-1)
 return `<article class="box">${title('Skor per kelas','Pilih kelas untuk memeriksa seluruh prediksinya di matriks.',`<div class="actions">${evOpt('classMetric',evClassList,k,'Metrik kelas')+evOpt('classOrder',{rank:'Tertinggi',worst:'Terendah',class:'Indeks kelas'},evOrder,'Urutan kelas')}</div>`)}
 <div class="ev-class">${rows.map(c=>btn('class:'+c.class_id,`<span>${classes[c.class_id]}</span><i><b style="width:${100*c[k]}%;background:${colors[model]}"></b></i><b>${dec(c[k])}</b>`,'classbar')).join('')}</div>
 ${notice(`${evClassList[k]} tertinggi pada <b>${classes[hi.class_id]}</b> (${dec(hi[k])}) dan terendah pada <b>${classes[lo.class_id]}</b> (${dec(lo[k])}).`)}</article>
 <article class="box">${title('Laporan klasifikasi',full(model),evDownload('per_class'))}
 ${table(['Kelas','Citra','Presisi','Recall','F1','AUC','Salah','Paling sering tertukar'],rows.map(c=>{const e=evWrong(c.class_id,mat);return [classes[c.class_id],amount(c.support),dec(c.precision),dec(c.recall),dec(c.f1),dec(c.roc_auc_ovr),e.count,e.n?short[e.top]+' ('+e.n+')':'—']}))}
 <p>Recall mengukur bagian citra acuan yang berhasil dikenali. Presisi mengukur bagian prediksi suatu kelas yang sesuai acuannya. AUC menggunakan skema satu lawan semua.</p></article>`
}

const evMLabel=(i,j)=>{
 const n=matrixData()[i]['pred_'+j]
 return 'Acuan '+classes[i]+' → '+classes[j]+' · '+amount(n)+' citra ('+pct(n/cls[i].test)+')'
}
const evTint=(i,j,v)=>`color-mix(in srgb,var(${i===j?'--mint':'--violet'}) ${v?13+Math.sqrt(v)*76:3}%,var(--box))`
const evCell=(n,i)=>evUnit==='n'?n:n===0?'0%':n/cls[i].test<.01?'&lt;1%':pct(n/cls[i].test,0)
function matGrid(){
 const mat=matrixData()
 return `<div class="ev-matrix"><span></span>${short.map((s,i)=>`<span title="${classes[i]}">${i}</span>`).join('')}
 ${mat.map((r,i)=>`<span title="${classes[i]}">${i}</span>`+classes.map((s,j)=>{
 const n=r['pred_'+j],frac=n/cls[i].test
 return `<button data-do="cell:${i}:${j}" aria-pressed="${i===evRow&&j===evCol}" aria-label="${evMLabel(i,j)}" style="background:${evTint(i,j,frac)};color:${frac>.33?'var(--bg)':n?'var(--fg)':'var(--muted)'}">${evCell(n,i)}</button>`}).join('')).join('')}</div>
 <p class="ev-cell-label" aria-live="polite">${evMLabel(evRow,evCol)}</p>`
}
function mountMatrix(){
 for(const el of root.querySelectorAll('.ev-matrix button')){
  for(const event of ['focus','pointerenter','blur','pointerleave']){
   el.addEventListener(event,()=>{root.querySelector('.ev-cell-label').textContent=['focus','pointerenter'].includes(event)?el.getAttribute('aria-label'):evMLabel(evRow,evCol)})
  }
 }
}
function evMatrixSVG(){
 let body=evText(25,32,full(model)+' · Matriks konfusi','fill:var(--fg);font-size:20px;font-weight:bold')+
 evText(25,65,'Acuan ↓  /  Prediksi →     ·     '+(evUnit==='n'?'Jumlah citra':'Persentase per baris'))
 const mat=matrixData()
 classes.forEach((s,i)=>{
  body+=evText(69+i*61,104,i,'','middle')+evText(21,144+i*61,i)+evText(681,142+i*40,i+'   '+short[i])
  classes.forEach((_,j)=>{
   const n=mat[i]['pred_'+j],f=n/cls[i].test,x=42+61*j,y=112+61*i
   body+=`<rect rx="5" x="${x}" y="${y}" width="57" height="57" fill="${evTint(i,j,f)}"/>`+evText(x+28,y+34,evUnit==='n'?n:pct(f,1),f>.33?'fill:var(--bg)':'fill:var(--fg)','middle')
  })
 })
 return evSVG('matrixSVG',915,750,body,'Matriks konfusi · '+full(model))
}
function downloadMatrix(format){
 if(format==='zoom')return openModal('Matriks konfusi',`<div class="evExpanded">${evMatrixSVG()}</div>`)
 const stage=document.createElement('div');stage.style.position='fixed';stage.style.left='-3000px';stage.innerHTML=evMatrixSVG()
 root.append(stage);saveChart(stage.querySelector('svg'),'Matriks-'+model,format);stage.remove()
}
function matrixPage(){
 const total=cls[evRow].test,n=matrixData()[evRow]['pred_'+evCol],e=evWrong(evRow),score=by('per_class').find(x=>x.class_id===evRow)
 return `<div class="ev-layout"><article class="box">${title('Acuan ↓  ·  Prediksi →','Warna menunjukkan proporsi per baris.',segment(['n','pct'],'unit',evUnit,['Jumlah','Persen']))}
 ${matGrid()}<div class="actions">${btn('matrixChart:zoom',ic('expand',16),'icon','Perbesar matriks')+btn('matrixChart:svg','SVG','outline')+btn('matrixChart:png','PNG','outline')+evDownload('confusion_matrices')}</div></article>
 <div class="stack"><article class="box ev-detail">${chip(!n?'Tanpa kasus':evRow===evCol?'Sesuai acuan':'Salah klasifikasi',evRow===evCol?'mint':'orange')}
 <h2>${short[evRow]} → ${short[evCol]}</h2><strong>${amount(n)} / ${amount(total)}</strong><p>${pct(n/total)} dari kelas acuan. Presisi kelas acuan ${dec(score.precision)}, recall ${dec(score.recall)}.</p>
 <p>${amount(e.count)} kesalahan. ${e.n?'Prediksi keliru terbanyak jatuh pada '+short[e.top]+' ('+e.n+').':''}</p></article>
 <article class="box ev-index">${title('Indeks kelas')}${short.map((s,i)=>btn('class:'+i,`<b>${i}</b> ${s}`,i===evRow?'current':'',classes[i])).join('')}</article></div></div>
 ${notice('Diagonal hijau menandai prediksi benar dan sel ungu menandai kesalahan. Pilih sel untuk melihat nilai lengkap. '+(evUnit==='pct'?'Tampilan persen dibulatkan per sel. ':'' )+'Jumlah kasus dalam setiap baris sama dengan jumlah citra kelas acuan.')}
 ${btn('page:classes','Lihat ringkasan salah klasifikasi per kelas '+ic('arrow',16),'link')}`
}
const evCurveTypes={roc:'ROC',pr:'Presisi–recall',cal:'Kalibrasi'}
function evCoordinates(r){
 const pos=cls[r.class_id].test,neg=m(r.model).n_test-pos
 return {fpr:r.fp/neg,recall:r.tp/pos,precision:(r.tp+r.fp)?r.tp/(r.tp+r.fp):1}
}
function evPoints(id){
 if(evKind==='cal')return by('calibration',id).map(r=>[r.confidence,r.accuracy,r.n])
 return by('curves',id).filter(r=>r.class_id===evCurve).map(r=>{
  const {recall,fpr,precision}=evCoordinates(r)
  return evKind==='roc'?[fpr,recall]:[recall,precision]
 })
}
const evAxes=()=>({roc:['Tingkat positif palsu','Recall'],pr:['Recall','Presisi'],cal:['Rerata skor teratas','Akurasi']})[evKind]
const evX=x=>68+x*775,evY=y=>380-y*315
function curveChart(){
 const [xName,yName]=evAxes(),cal=evKind==='cal'
 let g=evText(68,25,evCurveTypes[evKind]+' · '+(cal?'10 kelas':classes[evCurve]),'font-weight:bold;fill:var(--fg);font-size:15px')
 g+=evText(68,48,yName+' ↑')+evText(456,427,xName+' →','','middle')
 for(let i=0;i<=5;i++){
  const f=i/5,x=evX(f),y=evY(f)
  g+=`<path stroke="var(--line)" d="M68 ${y}H843M${x} 65V380"/>`+evText(55,y+4,dec(f,1),'','end')+evText(x,400,dec(f,1),'','middle')
 }
 if(evKind!=='pr')g+='<path d="M68 380L843 65" stroke="var(--muted)" stroke-dasharray="6 6" opacity=".6"/>'
 const ids=[...keys.filter(k=>k!==model),model]
 for(const id of ids){
  const pts=evPoints(id),c=colors[id]
  const points=pts.map(([x,y])=>evX(x).toFixed(3)+','+evY(y).toFixed(3)).join(' ')
  g+=`<g opacity="${id===model?1:.56}"><title>${full(id)}</title><polyline points="${points}" fill="none" stroke="${c}" stroke-linejoin="round" stroke-width="${id===model?3.5:2}"/>${cal?pts.map(([x,y,n])=>`<circle cx="${evX(x)}" cy="${evY(y)}" fill="${c}" r="4"><title>${full(id)} · ${n} citra · ${dec(x)} → ${dec(y)}</title></circle>`).join(''):''}</g>`
 }
 g+=keys.map((k,i)=>{
  const x=68+(i%2)*384,y=457+Math.floor(i/2)*24
  return `<circle cx="${x}" cy="${y-4}" r="5" fill="${colors[k]}"/>`+evText(x+12,y,full(k),'fill:var(--fg)')
 }).join('')
 return evSVG('curveSVG',900,502,g,'Kurva '+evCurveTypes[evKind]+' empat konfigurasi, '+(cal?'15 bin':classes[evCurve]))
}
function mountCurves(){
 const svg=root.querySelector('#curveSVG'),range=root.querySelector('#ev-point')
 const p=evPoints(model),[xLabel,yLabel]=evAxes()
 const dot=document.createElementNS('http://www.w3.org/2000/svg','circle')
 dot.setAttribute('r','6');dot.setAttribute('fill',colors[model]);dot.setAttribute('stroke','var(--fg)');dot.setAttribute('stroke-width','2')
 svg.append(dot)
 function update(n){
  const [x,y,num]=p[n]
  dot.setAttribute('cx',evX(x));dot.setAttribute('cy',evY(y))
  root.querySelector('#ev-read').textContent=`${xLabel} ${dec(x)} · ${yLabel} ${dec(y)}${num?' · '+amount(num)+' citra':''}`
  range.value=n
 }
 range.oninput=()=>update(+range.value)
 svg.onpointermove=e=>{
  const xy=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
  if(xy.y<52||xy.y>385)return
  let index=0,d=Infinity
  p.forEach(([x,y],i)=>{const dist=(evX(x)-xy.x)**2+(evY(y)-xy.y)**2;if(dist<d){d=dist;index=i}})
  update(index)
 }
 update(Math.floor(p.length/2))
}
function curvesPage(){
 const cal=evKind==='cal',a=by('per_class').find(e=>e.class_id===evCurve),s=by('metrics')[0]
 const hint={roc:'Semakin dekat kurva ke sudut kiri atas, semakin baik model membedakan kelas ini dari kelas lain. Diagonal menunjukkan peringkat acak.',pr:'Titik presisi dan recall dihitung pada sudut kurva ROC yang tersimpan. Garis menghubungkan titik tersebut, sehingga tidak mencakup setiap ambang. Presisi di titik awal ditetapkan 1 untuk visualisasi.',cal:'Diagonal menunjukkan kalibrasi sempurna. Titik di bawah diagonal berarti rata-rata skor lebih besar dari proporsi prediksi benar. Bin kosong tidak digambar.'}
 return `<article class="box">${title('Kurva probabilitas',cal?'15 bin skor teratas · seluruh citra internal':'Satu kelas acuan melawan sembilan kelas lain',
 `<div class="actions">${evOpt('curveKind',evCurveTypes,evKind,'Jenis kurva')+(cal?'':evOpt('curveClass',classes,evCurve,'Kelas acuan'))}</div>`)}
 ${curveChart()}
 <div class="ev-slider"><label for="ev-point">${modelName(model)}<small id="ev-read"></small></label><input type="range" id="ev-point" aria-label="Jelajahi titik kurva" min="0" max="${evPoints(model).length-1}" step="1"></div>
 ${evActions('curveSVG',cal?'calibration':'curves')}
 ${notice(hint[evKind])}</article>
 <article class="box">${title(cal?'Kalibrasi skor tertinggi':'Kinerja per konfigurasi',cal?full(model)+' · ECE '+dec(s.ece_top_label):classes[evCurve]+' · '+amount(a.support)+' citra positif')}
 ${cal?table(['Bin','Citra','Rerata skor','Akurasi','Selisih absolut'],by('calibration').map(v=>[v.bin,amount(v.n),dec(v.confidence),pct(v.accuracy),dec(Math.abs(v.confidence-v.accuracy))])):table(['Konfigurasi','ROC AUC','Presisi','Recall','F1'],keys.map(id=>{
 const r=by('per_class',id).find(x=>x.class_id===evCurve)
 return [modelName(id),dec(r.roc_auc_ovr),dec(r.precision),dec(r.recall),dec(r.f1)]}))}
 <p>${cal?'ECE menimbang selisih absolut setiap bin sesuai jumlah citra di dalamnya.':'Presisi, recall dan F1 pada tabel menggunakan kelas dengan skor tertinggi. AUC merangkum kinerja lintas ambang.'}</p></article>`
}
function evaluations(id){
 return ({comparison:comparisonPage,classes:classPage,matrix:matrixPage,curves:curvesPage})[id]()
}
