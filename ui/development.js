// Research and development pages. Mounted inside the shared Streamlit component.
const dvPages = (() => {
  const cfg = (id = model) => D.config?.find(r => r.model === id)
  const missing = what => notice(`Artefak belum tersedia untuk ${what}.`)
  const colour = token => `var(--${token})`
  const swatch = tone => `<i class="dv-swatch" aria-hidden="true" style="background:${tone}"></i>`
  const tag = (text,tone) => `<span class="dv-tag">${swatch(tone)}${text}</span>`
  const box = (name,sub,body,right='',extra='') =>
    `<article class="box dv-panel ${extra}">${title(name,sub,right)}${body}</article>`
  const note = text => `<p class="dv-note">${text}</p>`
  const go = (id,text) => btn('page:'+id, text+' <span aria-hidden="true">→</span>', 'link')
  const download = (key,label='Unduh CSV') => btn('csv:'+key,label,'link')
  const stats = rows => `<dl class="dv-stats">${rows.map(([label,v,hint]) =>
    `<div><dt>${label}</dt><dd>${v}</dd>${hint ? `<dd class="dv-hint">${hint}</dd>` : ''}</div>`).join('')}</dl>`
  const unit = (str,detail) => `<div class="dv-item"><b>${str}</b>${note(detail)}</div>`
  const fold = (label,body) => `<details class="dv-fold"><summary>${label}</summary>${body}</details>`
  const mode = id => id.endsWith('2') ? 'Partial Fine-Tuning' : 'Head-Only'
  const label = id => tag(full(id),colors[id])
  const sign = (v,p=4) => (v>0?'+':'')+dec(v,p)
  const sum = (items,key) => items.reduce((total,d)=>total+d[key],0)
  const clamp = (x,min,max) => Math.min(max,Math.max(min,x))
  const two = (left,right) => `<div class="dv-duo">${left}${right}</div>`
  const n2 = n => String(n).padStart(2,'0')
  const controls = (items,which,group) => `<div class="dv-tabs" role="group" aria-label="${group}">${items.map(([id,t]) =>
    `<button type="button" data-dv="${id}" aria-pressed="${id===which}">${t}</button>`).join('')}</div>`
  const track = (parts,max) => `<span class="dv-track" aria-hidden="true">${parts.map(([n,c]) =>
    `<i style="width:${100*n/max}%;background:${c}"></i>`).join('')}</span>`
  const keyRows = (items,total) => `<dl class="dv-key">${items.map(([name,n,c]) =>
    `<div><dt>${tag(name,c)}</dt><dd>${amount(n)}</dd><dd>${pct(n/total,2)}</dd></div>`).join('')}</dl>`
  const v=colour('violet'), c=colour('cyan'), t=colour('mint'), o=colour('orange')
  const groups = {
    split:[['train','Latih',v],['validation','Validasi',c],['test','Uji',t]],
    watermark:[['detected','Terdeteksi',v],['uncertain','Meragukan',o],['not_detected','Tidak terdeteksi',t]],
    clean:[['total','Bersih',v],['removed','Dikeluarkan',o]]
  }
  const augmentation = 'Rotasi ±15°, pembalikan horizontal dan vertikal, kecerahan serta kontras 0,9–1,1×. Peluang tiap transformasi 50%. Kedua cabang memakai urutan acak yang sama untuk citra dan epoch yang sama.'
  // Conversion used in the training notebook's image_tensor, evaluated on a CC0 thumbnail.
  const means=[0.485,0.456,0.406], stds=[0.229,0.224,0.225]

  function distribution(rows,total) {
    const items=groups.split.map(([k,l,col])=>[l,sum(rows,k),col])
    let offset=0
    const arcs=items.map(([,n,col])=>{
      const part=n/total*100
      const arc=`<circle cx="80" cy="80" r="66" fill="none" stroke="${col}" stroke-width="16"
        pathLength="100" stroke-dasharray="${part} ${100-part}" stroke-dashoffset="${-offset}"/>`
      offset+=part
      return arc
    }).join('')
    return `<div class="dv-donut"><svg viewBox="0 0 160 160" aria-hidden="true">
      <g transform="rotate(-90 80 80)">${arcs}</g>
      <text x="80" y="81" font-size="23" font-weight="750" fill="var(--fg)" text-anchor="middle">${amount(total)}</text>
      <text x="80" y="101" font-size="12" fill="var(--muted)" text-anchor="middle">citra bersih</text>
    </svg></div>${keyRows(items,total)}`
  }

  function classExplorer(rows) {
    const sorted=[...rows].sort((a,b)=>b.total-a.total)
    const first=sorted[0], last=sorted.at(-1)
    let view='split', focus=first.class_id
    function plot() {
      const keys=groups[view]
      const max=view==='clean'? Math.max(...rows.map(r=>r.raw)) : first.total
      const selected=rows.find(r=>r.class_id===focus)
      const readout=keys.map(([k,l,col])=>`<span>${tag(l,col)} <b>${amount(selected[k])}</b></span>`).join('')
      return `<div role="group" aria-label="Kelas" class="dv-bars">${sorted.map(r=>{
        const total=view==='clean'?r.raw:r.total
        const name=classes[r.class_id]
        const desc=keys.map(([k,l])=>l+' '+amount(r[k])).join(', ')
        return `<button type="button" data-dv-class="${r.class_id}" aria-pressed="${r.class_id===focus}"
          title="${name} · ${desc}" aria-label="${name}, ${desc}">
          <span>${name}</span>${track(keys.map(([k,,col])=>[r[k],col]),max)}<b>${amount(total)}</b>
        </button>`
      }).join('')}</div>
      <div class="dv-readout" aria-live="polite"><b>${classes[focus]}</b><div>${readout}</div></div>`
    }
    return {
      html: box('Distribusi kelas','Pilih batang untuk melihat rincian jumlah citra.',
        `<div class="dv-fig">${plot()}</div>`+
        note(`Kelas ${classes[first.class_id]} memiliki ${dec(first.total/last.total,2)} kali jumlah citra bersih ${classes[last.class_id]}. Urutan mengikuti jumlah setelah pembersihan.`),
        controls([['split','Pembagian'],['clean','Pembersihan'],['watermark','Watermark']],view,'Tampilan distribusi')),
      mount(node) {
        const fig=node.querySelector('.dv-fig')
        fig.parentElement.addEventListener('click',e=>{
          const b=e.target.closest('[data-dv-class],[data-dv]')
          if(!b) return
          if(b.dataset.dv) {
            view=b.dataset.dv
            for (const tab of fig.parentElement.querySelectorAll('[data-dv]')) tab.setAttribute('aria-pressed',tab===b)
          } else focus=Number(b.dataset.dvClass)
          fig.innerHTML=plot()
          if(!b.dataset.dv) fig.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
        })
      }
    }
  }

  function preprocessing() {
    const photo=D.manifest?.find(d=>d.isic_id==='ISIC_0000002' && d.license==='CC0-1.0')
    const example=photo?`<div class="dv-pixel">
      <div class="dv-img"><button class="dv-pick" type="button" aria-label="Pilih piksel dengan mengetuk foto atau tombol panah">
        <img src="${png(photo.thumbnail)}" alt="Foto dermoskopi eksternal ${photo.isic_id}, ukuran 224 × 224" width="224" height="224" draggable="false"><i></i>
      </button><a href="${esc(photo.source_url)}" target="_blank" rel="noopener noreferrer">${photo.isic_id} · CC0</a></div>
      <div><div class="dv-rgb" aria-live="polite"></div>
      ${note('Ketuk citra atau gunakan tombol panah untuk memilih piksel. Setiap kanal dibagi 255, dikurangi rata-rata (μ), lalu dibagi simpangan baku (σ).')}</div>
    </div>`:missing('contoh eksternal CC0')
    return box('Dari RGB ke tensor','Contoh dari ISIC eksternal sesudah resize, sebelum normalisasi.',example+
      `<div class="dv-process">${unit('Seluruh kelompok','Orientasi EXIF dikoreksi, lalu citra dikonversi ke RGB dan diubah menjadi 224 × 224 piksel dengan interpolasi bilinear.')}
      ${unit('Augmentasi khusus latih',augmentation)}
      ${unit('Normalisasi ImageNet','Urutan R, G, B menggunakan μ = (0,485 / 0,456 / 0,406) dan σ = (0,229 / 0,224 / 0,225). Validasi dan uji melewati tahap augmentasi.')}</div>`)
  }
  function wirePixel(node) {
    const pick=node.querySelector('.dv-pick')
    if(!pick) return
    const img=pick.querySelector('img'), read=node.querySelector('.dv-rgb')
    let x=112,y=112,src
    function inspect() {
      if(!src) return
      pick.style.setProperty('--x',((x+.5)/img.naturalWidth)*100+'%')
      pick.style.setProperty('--y',((y+.5)/img.naturalHeight)*100+'%')
      const rgb=src.getImageData(x,y,1,1).data.slice(0,3)
      read.innerHTML=`<b>${swatch('rgb('+rgb.join(',')+')')} Piksel (${x}, ${y})</b>`+
        table(['Kanal','RGB','÷ 255','Tensor'],['R','G','B'].map((name,i)=>
          [name,rgb[i],dec(rgb[i]/255),dec((rgb[i]/255-means[i])/stds[i])]))
    }
    function failed(){read.innerHTML=missing('pembacaan piksel')}
    function load() {
      try {
        const canvas=document.createElement('canvas')
        canvas.width=img.naturalWidth; canvas.height=img.naturalHeight
        src=canvas.getContext('2d',{willReadFrequently:true})
        src.drawImage(img,0,0)
        inspect()
      } catch { src=null; failed() }
    }
    if(img.complete) load()
    else {img.addEventListener('load',load,{once:true}); img.addEventListener('error',failed,{once:true})}
    pick.addEventListener('click',e=>{
      const rect=img.getBoundingClientRect()
      if(e.detail) {
        x=clamp(Math.floor((e.clientX-rect.left)*img.naturalWidth/rect.width),0,img.naturalWidth-1)
        y=clamp(Math.floor((e.clientY-rect.top)*img.naturalHeight/rect.height),0,img.naturalHeight-1)
      } else {x=112; y=112}
      inspect()
    })
    pick.addEventListener('keydown',e=>{
      const offset={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
      if(!offset) return
      e.preventDefault()
      x=clamp(x+offset[0],0,img.naturalWidth-1); y=clamp(y+offset[1],0,img.naturalHeight-1)
      inspect()
    })
  }

  function dataset() {
    const a=D.audit?.[0]
    if(!a || !D.dataset?.length || !D.class_counts?.length) return missing('audit dataset')
    const rows=D.dataset.map(d=>({...D.class_counts.find(k=>k.class_id===d.class_id), ...d, removed:d.raw-d.total}))
    const bars=classExplorer(rows)
    const modal=[['clinical','Klinis',v],['dermoscopy','Dermoskopi',c]].map(([code,l,col])=>[l,sum(rows.filter(r=>r.modality===code),'total'),col])
    const wm=groups.watermark.map(([key,l,col])=>[l,a[key],col])
    const groupPanel=(name,sub,items,caption,action='')=>box(name,sub,
      track(items.map(([,n,col])=>[n,col]),a.clean)+keyRows(items,a.clean)+note(caption),action)
    const detail=table(['Kelas','Mentah','Bersih','Latih','Validasi','Uji','Terdeteksi','Meragukan','Tidak terdeteksi'],
      [...rows.map(r=>[classes[r.class_id],...[r.raw,r.total,r.train,r.validation,r.test,r.detected,r.uncertain,r.not_detected].map(amount)]),
      ['Total',...['raw','total','train','validation','test','detected','uncertain','not_detected'].map(k=>amount(sum(rows,k)))]])
    return {
      html:box('Skin Diseases Image Dataset','Kaggle · ismailpromus · Versi 1',
        stats([['Citra awal',amount(a.raw)],['Duplikat identik',amount(a.exact_duplicates),'Label sama'],
               ['Konflik label',amount(a.label_conflicts),'Berkas dikarantina'],['Citra bersih',amount(a.clean),rows.length+' kelas']])+
        note(`Lisensi pada <a href="https://www.kaggle.com/api/v1/datasets/view/ismailpromus/skin-diseases-image-dataset" target="_blank" rel="noopener noreferrer">metadata Kaggle</a> tercatat sebagai “Data files © Original Authors”. Izin publikasi ulang foto internal belum terverifikasi. Halaman ini hanya menampilkan data agregat dan satu contoh eksternal berlisensi CC0.`),
        '<a class="link" href="https://www.kaggle.com/datasets/ismailpromus/skin-diseases-image-dataset/data" target="_blank" rel="noopener noreferrer">Sumber dataset ↗</a>')+
      `<div class="dv-dist">${bars.html}<div class="dv-stack">
        ${box('Pembagian citra','Rasio target 70 ∶ 15 ∶ 15',distribution(rows,a.clean))}
        ${box('Audit kemiripan','SHA-256 dan pHash',
          note(`Sebanyak ${amount(a.damaged)} citra teridentifikasi rusak. SHA-256 menyisakan satu salinan per label konsisten. Berkas identik dengan label berbeda dikarantina.`)+
          note(`pHash 64-bit dengan jarak Hamming ≤ 4 menemukan <b>${amount(a.near_pairs)} pasangan kandidat</b>. Citra serupa dikelompokkan sebelum pembagian. ${amount(a.groups)} kelompok ini belum menjamin pemisahan pasien.`))}
        </div></div>`+
      two(groupPanel('Deteksi watermark','Estimasi otomatis pada citra bersih',wm,'Detektor belum divalidasi manual. Status tidak terdeteksi masih memungkinkan adanya watermark.',go('guard','Analisis Guard')),
          groupPanel('Kelompok modalitas','Proksi berdasarkan label kelas',modal,'Kelompok dermoskopi mencakup Basal Cell Carcinoma, Benign Keratosis-like Lesions, Melanocytic Nevi dan Melanoma. Enam kelas lain masuk kelompok klinis. Jenis kamera tiap foto belum diverifikasi.'))+
      box('Inventaris per kelas','Tiga kolom terakhir merinci status watermark pada citra bersih.',detail,download('dataset','CSV audit'))+
      (D.resolutions?.length?box('Resolusi sumber','Ukuran yang paling sering dijumpai pada citra bersih.',
        `<div class="dv-res">${D.resolutions.slice(0,5).map(r=>`<div><svg viewBox="0 0 90 70" aria-hidden="true">
        <g transform="translate(45 35) scale(${62/Math.max(r.width,r.height)})"><rect x="${-r.width/2}" y="${-r.height/2}" width="${r.width}" height="${r.height}" fill="var(--violet)" fill-opacity=".16" stroke="var(--violet)" vector-effect="non-scaling-stroke" stroke-width="1.5"/></g></svg>
        <b>${r.width} × ${r.height} px</b><span>${amount(r.n)} citra</span></div>`).join('')}</div>`+
        note('Kotak menunjukkan rasio sisi masing-masing gambar. Ukuran asli tidak diberikan sebagai metadata masukan model.'),download('resolutions','Semua resolusi · CSV')):missing('resolusi sumber'))+
      preprocessing(),
      mount(node) { bars.mount(node); wirePixel(node) }
    }
  }

  // Isometric layers are schematic. Shapes encode the order of operations, never activations.
  const svg = (inner,view='0 0 110 116') => `<svg viewBox="${view}" fill="none" aria-hidden="true">${inner}</svg>`
  const seq = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('')
  const connector = () => svg('<path class="dv-path" pathLength="1" d="M1 7H29M24 2L29 7L24 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>','0 0 31 14')
  function feature(count,scale=1,mask=false) {
    const size=62*scale, step=count>5?5:7
    const h=size*1.24, dx=size*.42, grid=size/6
    return svg(`<g transform="translate(${55-(size+(count-1)*step)/2} ${58-(h-dx)/2})">
      ${seq(count,i=>`<g transform="translate(${step*i} 0) skewY(-23)">
        <rect width="${size}" height="${h}" rx="3" fill="var(--box)"/>
        <rect width="${size}" height="${h}" rx="3" fill="currentColor" fill-opacity="${.11+i*.18/count}" stroke="currentColor" stroke-opacity="${.46+.52*(i+1)/count}" stroke-width="1.35"/>
        ${i<count-1?'':`<path d="${seq(5,k=>`M${grid*(k+1)} 0V${h}M0 ${h*(k+1)/6}H${size}`)}" stroke="currentColor" stroke-width=".8" opacity=".42"/>
          ${mask?`<rect class="dv-mask" x="${grid}" y="${h/3}" width="${4*grid}" height="${h/3}" fill="var(--box)" stroke="var(--orange)" stroke-dasharray="3 2"/>
            <path class="dv-mask" stroke="var(--orange)" stroke-width="1.2" d="${seq(4,j=>`M${(j+1.15)*grid} ${h*.57}l${grid*.7} ${-h*.16}`)}"/>`:''}`}
      </g>`)}</g>`)
  }
  const vector = (output=false) => svg(`<g transform="translate(55 58)">
    ${seq(10,i=>output?`<circle cx="${i<5?-10:10}" cy="${(i%5-2)*17}" r="5.1" stroke="currentColor" stroke-width="1.4" fill="currentColor" fill-opacity=".27"/>`:
      `<rect x="-25" y="${i*8-38}" width="50" height="5" rx="1.5" stroke="currentColor" stroke-width="1" fill="currentColor" fill-opacity=".3" transform="skewY(-15)"/>`)}
    </g>`)
  function layerSequence(items,active=0) {
    return `<div class="dv-flow" style="--count:${items.length}">${items.map(([name,shape,art,body,status,tone],i)=>
      `<button type="button" class="dv-stage" data-layer="${i}" aria-pressed="${active===i}" style="--tone:${tone}" title="${esc(body)}" aria-label="${name}, ${shape}, ${status}">
        <span class="dv-ordinal">${n2(i+1)}</span><span class="dv-art">${art}</span>
        <b>${name}</b><span class="dv-shape">${shape}</span>
        ${i===items.length-1?'':`<span class="dv-arrow">${connector()}</span>`}
      </button>`).join('')}</div>`
  }

  function architecture() {
    const conf=cfg(), head=cfg(model[0]+'1'), fine=cfg(model[0]+'2')
    if(!conf||!head||!fine) return missing('arsitektur dan parameter')
    const partial=conf.model===fine.model, guard=conf.model.startsWith('B')
    const trained=['Dilatih',t], frozen=['Dibekukan',v], fixed=['Tanpa parameter',c]
    const layers=[
      ['Input','224² × 3',feature(1),'Setiap citra RGB diubah ukurannya, lalu dinormalisasi dengan statistik ImageNet. Dimensi ditulis sebagai tinggi × lebar × kanal.',...fixed],
      ['Stem','56² × 96',feature(2,.88,guard),'Konvolusi 4 × 4 dengan stride 4 memetakan setiap patch ke 96 kanal. LayerNorm menormalkan kanal per lokasi. '+(guard?'Guard menolkan aktivasi yang dibatasi sesudah normalisasi.':'Aktivasi diteruskan utuh ke tahap pertama.'),...frozen],
      ...[3,3,9,3].map((blocks,i)=>{
        const side=56/(2**i), channels=96*2**i
        return [`Tahap ${i+1}`,`${side}² × ${channels}`,feature([3,4,6,8][i],[.87,.77,.68,.55][i]),
          `${blocks} blok ConvNeXt pada features[${i*2+1}] mengekstraksi fitur di kisi ${side} × ${side} dengan ${channels} kanal. `+
          (i===3?'Tahap fitur terakhir ikut dilatih hanya saat Partial Fine-Tuning. Downsampling sebelumnya tetap dibekukan.':
            `Sebelum tahap berikutnya, LayerNorm dan konvolusi 2 × 2 dengan stride 2 mengecilkan kisi menjadi ${side/2} × ${side/2} dan menggandakan kanal menjadi ${channels*2}.`),
          ...(i===3&&partial?trained:frozen)]
      }),
      ['Pooling','1² × 768',feature(9,.25),'Global Average Pooling merata-ratakan 49 posisi spasial per kanal. Hasilnya 768 nilai per citra.',...fixed],
      ['Head','768 → 10',vector(),'Kepala klasifikasi menggabungkan LayerNorm, Flatten dan lapisan linear. Sepuluh keluaran menggantikan kepala klasifikasi ImageNet.',...trained],
      ['Keluaran','10 kelas',vector(true),'Satu logit untuk setiap kelas. Softmax mengubah logit menjadi skor probabilitas. Skor terbesar menentukan prediksi.',...fixed]
    ]
    const describe = i=>{
      const [name,shape,,body,status,tone]=layers[i]
      return `<div class="dv-inspect" style="--tone:${tone}"><div>
        <b>${n2(i+1)} · ${name}</b>${tag(status,tone)}
        </div><div><b>${shape.replace('²',' × '+shape.split('²')[0])}</b>${note(body)}</div></div>`
    }
    return {
      html:box('ConvNeXt-Tiny','Pilih lapisan untuk menelusuri perubahan dimensi dan fungsi.',
        `<div class="dv-status">${tag('Dibekukan',v)}${tag('Dilatih',t)}${tag('Tanpa parameter',c)}</div>`+
        layerSequence(layers,5)+`<div class="dv-layer-detail" aria-live="polite">${describe(5)}</div>`+
        note('Ilustrasi konseptual. Susunan bidang menunjukkan aliran fitur. Nilai aktivasi inferensi tidak ditampilkan.'),chip(guard?'Guard aktif':'Original',guard?'mint':''))+
      box('Parameter yang diperbarui',full(model),
        stats([['Total',amount(conf.total)],['Dilatih',amount(conf.trainable),pct(conf.trainable/conf.total,3)+' dari total'],['Dibekukan',amount(conf.frozen)]])+
        `<div class="dv-compare">${[head,fine].map(d=>`<div>
          <div class="dv-row">${label(d.model)}<b>${amount(d.trainable)} dilatih</b></div>
          ${track([[d.trainable,t],[d.frozen,v]],d.total)}
          ${note(d===head?'Hanya kepala klasifikasi yang diperbarui.':`Tahap 4 dan kepala klasifikasi dilatih dari checkpoint ${full(head.model)}.`)}
        </div>`).join('')}</div>`,go('config','Konfigurasi'))+
      box('Di dalam blok ConvNeXt','Tiga, tiga, sembilan dan tiga blok pada empat tahap berturut-turut.',
        `<div class="dv-process">${unit('01 · Depthwise Convolution','Filter 7 × 7 bekerja terpisah pada setiap kanal dengan padding 3. Ukuran spasial tetap.')}
        ${unit('02 · Layer Normalization','Normalisasi kanal diikuti proyeksi linear dari C ke 4C kanal, aktivasi GELU dan proyeksi kembali ke C kanal.')}
        ${unit('03 · Koneksi residual','Keluaran diberi faktor skala, melewati stochastic depth, lalu dijumlahkan dengan masukan blok.')}</div>`+
        note('Downsampling berada di antara tahap. Tiga transisi menurunkan resolusi dari 56² menjadi 28², 14², lalu 7². <a href="https://github.com/pytorch/vision/blob/v0.23.0/torchvision/models/convnext.py" target="_blank" rel="noopener noreferrer">Implementasi TorchVision ↗</a>')),
      mount(node) {
        node.querySelector('.dv-flow').addEventListener('click',e=>{
          const b=e.target.closest('[data-layer]')
          if(!b) return
          for(const s of node.querySelectorAll('[data-layer]')) s.setAttribute('aria-pressed',s===b)
          node.querySelector('.dv-layer-detail').innerHTML=describe(+b.dataset.layer)
        })
      }
    }
  }

  function guard() {
    const info=D.guard?.[0], audit=D.audit?.[0]
    if(!info || !audit || !D.dataset?.length) return missing('Watermark Guard')
    const idA='A'+model[1], idB='B'+model[1], A=m(idA), B=m(idB)
    const steps=['Input RGB','Stem','Fitur stem','Ekstraksi','Klasifikasi']
    const branch=(id,masked)=>`<div class="dv-branch ${model===id?'dv-active':''}" style="--tone:${colors[id]}">
      <div class="dv-row">${label(id)}${model===id?chip('Fokus'):''}</div>
      <div class="dv-lane">${[feature(1),feature(2,.85),feature(3,.82,masked),feature(6,.63),vector(true)].map((art,i)=>
        `<div><span class="dv-art">${art}</span><b>${i===2?(masked?'Masking':'Tanpa masker'):steps[i]}</b>
        ${i===4?'':`<span class="dv-arrow">${connector()}</span>`}</div>`).join('')}</div>
      ${note(masked?'Aktivasi terpilih pada semua kanal diisi nol sebelum masuk tahap pertama.':'Semua aktivasi setelah normalisasi stem diteruskan ke tahap pertama.')}
      </div>`
    const probes={stem_candidate:'Ablasi fitur kandidat',text_center:'Teks di tengah',text_offset:'Teks di lokasi lain'}
    const strata={all:'Semua',detected:'Terdeteksi',uncertain:'Meragukan',not_detected:'Tidak terdeteksi'}
    const pairs=D.contrasts?.filter(r=>r.stage===B.stage && r.view==='original')||[]
    const compare=table(['Konfigurasi','F1 validasi','Akurasi uji','F1 uji'],[A,B].map(r=>
      [label(r.model),dec(r.val_macro_f1),pct(r.accuracy),dec(r.macro_f1)]))
    const fidelity=D.xai_macro?.filter(r=>r.model===idA).map(r=>{
      const b=D.xai_macro.find(d=>d.model===idB && r.method===d.method)
      return [r.method,dec(r.fidelity_advantage),b?dec(b.fidelity_advantage):'—',b?sign(b.fidelity_advantage-r.fidelity_advantage):'—']
    })
    const probeRows=D.probes?.filter(r=>r.model===idA || r.model===idB).map(r=>[
      probes[r.probe]||esc(r.probe),label(r.model),amount(r.n),dec(r.mean_drop),dec(r.control_drop),pct(r.flip_rate)])
    return box('Dua jalur setelah stem','Masukan dan arsitektur sama. Perlakuan berbeda pada aktivasi fitur.',
      `<div class="dv-branches">${branch(idA,false)}${branch(idB,true)}</div>`+
      note('Skema konseptual. Arsiran menandai operasi Feature Masking pada fitur 56 × 56. Bentuk dan lokasi masker asli tidak ditampilkan. Piksel citra sumber tetap utuh.'),chip(mode(model)))+
    box('Mengapa watermark perlu diuji?','Frekuensi deteksi berbeda antarkelas.',
      note(`Detektor menandai ${amount(audit.detected)} dari ${amount(audit.clean)} citra. Pada ${D.dataset.filter(r=>!r.detected).length} kelas tidak ada deteksi positif. Model mungkin memanfaatkan teks atau ciri sumber yang berkorelasi dengan label. Pola ini memotivasi pengujian <i>shortcut learning</i>.`)+
      stats([['Lolos QC',amount(sum(D.dataset,'detected_qc_pass')),'Dari deteksi positif'],['Kandidat latih',amount(info.n_train_candidates),'Dasar pembentukan masker'],['Patch dibatasi',amount(info.blocked)+' / '+amount(info.grid**2),pct(info.fraction_blocked)+' dari kisi'],['Tercakup penuh',amount(info.fully_covered)+' / '+amount(info.test_candidates),'Masker kandidat uji']])+
      `<div class="dv-process">${unit('01 · Deteksi otomatis',`Tiga templat dari data latih dicocokkan pada beberapa skala. EasyOCR juga memeriksa ${amount(audit.development)} citra pengembangan. Sebanyak ${amount(audit.uncertain)} citra bersih berstatus meragukan.`)}
      ${unit('02 · Penyusunan masker',`Kotak kandidat latih yang terdeteksi dan lolos kontrol kualitas diproyeksikan ke kisi ${info.grid} × ${info.grid}. Tiap citra menyumbang paling banyak satu hitungan per patch. Ambang dukungan ${pct(info.min_fraction,0)} diikuti dilatasi ${info.dilation} patch.`)}
      ${unit('03 · Penerapan', 'Sesudah LayerNorm pada stem, aktivasi di wilayah masker dinolkan untuk semua kelas dan semua status deteksi. Masker mengikuti rotasi dan pembalikan saat augmentasi latih.')}</div>`+
      notice(`Cakupan mengukur tumpang tindih geometris. ${info.validated?'':'Detektor dan masker belum divalidasi secara independen. '}Masker juga dapat membatasi informasi lesi. Hasil ini belum membuktikan hilangnya shortcut learning.`,'warn'),
      go('dataset','Data per kelas'))+
    box('Dampak pada klasifikasi',mode(model)+' · Guard dikurangi Original',compare+
      note(`Perubahan akurasi internal sebesar <b>${sign((B.accuracy-A.accuracy)*100,2)} poin persentase</b> pada ${amount(A.n_test)} citra uji yang sama.`)+
      (pairs.length?fold('Selisih per status detektor',table(['Status','Citra','Kelompok','Selisih (pp)','IK 95% (pp)'],pairs.map(r=>
        [strata[r.stratum],amount(r.n_images),amount(r.n_groups),sign(r.delta_accuracy_pp,2),dec(r.ci95_lo_pp,2)+' s.d. '+dec(r.ci95_hi_pp,2)]))+
        note('IK 95% adalah interval persentil bootstrap per kelompok kemiripan. Satuan pp berarti poin persentase.')):missing('interval bootstrap')),go('comparison','Semua model'))+
    box('Dampak pada fidelity XAI',mode(model)+' · Selisih penurunan probabilitas dibandingkan kontrol acak.',
      (fidelity?.length?table(['Metode',full(idA),full(idB),'Guard − Original'],fidelity)+
      note('Nilai positif berarti penutupan area penting lebih menurunkan probabilitas dibandingkan kontrol. Dua puluh citra internal digunakan bersama. Kelas target mengikuti prediksi masing-masing model dan dapat berbeda.'):missing('fidelity XAI')),
      go('xai','Evaluasi XAI'))+
    box('Uji sensitivitas','Pengaruh penonaktifan patch dan penyisipan teks terhadap prediksi.',
      probeRows?.length?table(['Uji','Model','Citra','Δ p','Δ p kontrol','Label berubah'],probeRows)+
      note('Δ p adalah rerata probabilitas target semula dikurangi probabilitas sesudah perlakuan. Kontrol memakai lima variasi lokasi atau pola alfa. Perubahan nol pada wilayah yang sudah dibatasi merupakan konsekuensi desain.'):missing('uji sensitivitas'))
  }

  function config() {
    const selected=cfg(), head=cfg(model[0]+'1'), fine=cfg(model[0]+'2')
    if(!selected||!head||!fine) return missing('konfigurasi pelatihan')
    const specs=[
      ['Bobot awal',d=>d===head?esc(d.pretrained):`Checkpoint epoch ${head.best_epoch} · ${full(head.model)}`,
        'Bobot ImageNet dipakai bersama oleh kedua cabang. Tahap kedua mewarisi checkpoint terbaik dari tahap pertama di cabang yang sama.'],
      ['Modul terlatih',d=>esc(d.modules),'Gradien hanya memperbarui modul ini. features.7 adalah tahap ConvNeXt terakhir.'],
      ['Parameter dilatih',d=>amount(d.trainable),'Jumlah elemen parameter yang dapat berubah selama optimisasi.'],
      ['Optimizer',d=>esc(d.optimizer),'AdamW mengatur langkah per parameter dan menerapkan peluruhan bobot secara terpisah.'],
      ['Learning rate',d=>dec(d.lr,5),'Ukuran langkah pembaruan. Nilai tetap sepanjang satu tahap pelatihan.'],
      ['Weight decay',d=>dec(d.weight_decay,4),'Peluruhan ini membantu membatasi besarnya bobot.'],
      ['Batch size',d=>d.batch_size+' citra','Jumlah citra per pembaruan bobot, kecuali batch terakhir jika tersisa lebih sedikit citra.'],
      ['Epoch',d=>d.epochs+' / '+d.max_epochs,'Jumlah putaran yang selesai dibandingkan batas yang ditetapkan.'],
      ['Early stopping',d=>d.stop_reason==='patience'?'Berhenti dini':'Mencapai batas epoch','Pelatihan berhenti lebih awal bila skor F1 makro validasi tidak membaik selama batas kesabaran.'],
      ['Patience',d=>d.patience+' epoch','Jumlah epoch berturut-turut yang ditunggu tanpa kenaikan F1 makro validasi.'],
      ['Input RGB',d=>d.image_size+' × '+d.image_size+' px','Resolusi setelah koreksi orientasi dan pengubahan ukuran secara bilinear.'],
      ['Random seed',d=>d.seed,'Nilai awal generator acak untuk membantu mengulang pembagian data dan pelatihan.'],
      ['Mixed precision',d=>d.amp?'AMP · float16':'Nonaktif','Pada pelatihan CUDA, autocast dan GradScaler mengatur penggunaan presisi campuran.'],
      ['Format memori',d=>d.channels_last?'Channels last':'Standar','Kanal yang berdekatan di memori membantu operasi konvolusi pada perangkat yang mendukungnya.'],
      ['Stochastic depth',d=>d===head?'Blok dibekukan':'Maks. '+pct(d.stochastic_depth_prob,0),'Peluang melewati jalur residual meningkat menurut kedalaman blok. Blok yang dibekukan dijalankan dalam mode evaluasi.'],
      ['Pembobotan kelas',()=> 'Cross-entropy berbobot','Kelas berukuran kecil mendapat bobot lebih besar. Hanya frekuensi pada data latih yang dipakai.'],
      ['Augmentasi',d=>pct(d.probability,0)+' tiap operasi',augmentation],
      ['Feature Masking',d=>d.model.startsWith('B')?'Sesudah stem':'Nonaktif','Guard menggunakan masker dari data latih sesudah LayerNorm pada stem.']
    ]
    const devices=D.environment||[]
    const device=name=>esc(devices.find(e=>e.name===name)?.version||'Belum tersedia')
    return {
      html:box('Dua tahap transfer learning','Pilih nama parameter untuk membaca fungsinya.',
        `<div class="dv-spec" style="--accent:${colors[model]}">
          <div class="dv-head"><span>Parameter</span>${[head,fine].map(d=>
            `<span class="${d===selected?'dv-chosen':''}">${label(d.model)}</span>`).join('')}</div>
          ${specs.map(([name,get,hint],i)=>`<div>
            <button type="button" data-parameter="${i}" title="${esc(hint)}" aria-expanded="false" aria-controls="dv-tip-${i}">${name}<span aria-hidden="true">?</span></button>
            ${[head,fine].map(d=>`<span class="${d===selected?'dv-chosen':''}"><small>${mode(d.model)}</small>${get(d)}</span>`).join('')}
            <div class="dv-explain" hidden id="dv-tip-${i}">${hint}</div>
          </div>`).join('')}
        </div>`+
        note(`Checkpoint dipilih menurut F1 makro validasi tertinggi. Bila seri, loss validasi berbobot yang lebih rendah diutamakan. Tahap yang dipilih saat ini adalah <b>${full(model)}</b>.`),download('config'))+
      two(box('Pembobotan kelas','Satu pembagian dan bobot kelas untuk empat konfigurasi.',
        note('Bobot tiap kelas dihitung dengan membagi seluruh jumlah citra latih dengan hasil kali jumlah kelas dan citra latih di kelas tersebut.')+
        (D.dataset?.length&&D.class_counts?.length?fold('Tampilkan seluruh bobot',table(['Kelas','Data latih','Bobot'],D.dataset.map(r=>[classes[r.class_id],amount(D.class_counts.find(k=>k.class_id===r.class_id).train),dec(r.class_weight,5)]))):missing('bobot kelas'))+
        unit('Augmentasi khusus latih',augmentation),go('dataset','Prapemrosesan')),
      box('Lingkungan penelitian','Versi pada eksperimen pelatihan.',
        devices.length?`<dl class="dv-device">${[['GPU','GPU'],['CUDA','CUDA'],['Python','Python'],['torch','PyTorch'],['torchvision','TorchVision']].map(([id,name])=>`<div><dt>${name}</dt><dd>${device(id)}</dd></div>`).join('')}</dl>`+
          fold('Semua versi dependensi',table(['Nama','Versi'],devices.map(d=>[esc(d.name),esc(d.version)])))+
          note('Mode deterministik dengan peringatan diaktifkan. Perangkat atau versi perangkat lunak lain dapat memberi perbedaan numerik.'):missing('versi perangkat lunak'),go('history','Riwayat'))),
      mount(node) {
        node.querySelector('.dv-spec').addEventListener('click',e=>{
          const b=e.target.closest('[data-parameter]')
          if(!b) return
          const help=node.querySelector('#'+b.getAttribute('aria-controls'))
          help.hidden=!help.hidden
          b.setAttribute('aria-expanded',String(!help.hidden))
        })
      }
    }
  }


  const metrics=[
    ['macro_f1','F1 makro'],['accuracy','Akurasi'],['loss','Loss'],['lr','Learning rate'],['seconds','Durasi']
  ]
  const drawn=new Set()
  function elapsed(seconds) {
    const secs=Math.round(seconds)
    return `${Math.floor(secs/3600)} j ${n2(Math.floor(secs/60)%60)} m ${n2(secs%60)} d`
  }
  const historyTable = rows=>table(
    ['Epoch','F1 latih','F1 validasi','Akurasi latih','Akurasi validasi','Loss latih','Loss validasi','LR','Detik'],
    rows.map(r=>[r.epoch,dec(r.train_macro_f1),dec(r.val_macro_f1),pct(r.train_accuracy),pct(r.val_accuracy),
      dec(r.train_loss),dec(r.val_loss),dec(r.lr,5),dec(r.seconds,2)]))

  function history() {
    const config=cfg()
    const rows=(D.history||[]).filter(r=>r.model===model).sort((a,b)=>a.epoch-b.epoch)
    if(!config||!rows.length || rows.length!==config.epochs) return missing('riwayat pelatihan lengkap')
    const best=rows.find(r=>r.epoch===config.best_epoch), early=config.stop_reason==='patience'
    if(!best) return missing('checkpoint terbaik')
    let metric='macro_f1', cursor=best.epoch, from=1, until=rows.length
    const hidden=new Set()
    const axes=()=>['seconds','lr'].includes(metric)
      ? [[metric,metric==='seconds'?'Detik':'Laju',colors[model]]]
      : [['train_'+metric,'Latih',colTrain],['val_'+metric,'Validasi',colors[model]]]
    const colTrain=model.startsWith('B')?v:t
    const display=x=>metric==='accuracy'?pct(x):metric==='seconds'?dec(x,1)+' d':dec(x,metric==='lr'?5:4)
    const labelY=x=>metric==='accuracy'?pct(x,1):metric==='seconds'?dec(x,1):dec(x,metric==='lr'?6:3)
    const actions=[['minus','−','Perkecil rentang tampilan grafik'],['plus','+','Perbesar grafik di sekitar epoch terpilih'],
      ['all','Reset','Tampilkan seluruh epoch'],['full','Layar penuh','Buka grafik layar penuh'],['png','PNG','Unduh grafik PNG'],['svg','SVG','Unduh grafik SVG']]
    const plot=()=>`<div class="dv-chart">
      <div class="dv-row">${controls(metrics,metric,'Metrik riwayat')}</div>
      <div class="dv-row">
        <div class="dv-legend"></div>
        <div class="dv-tools">${actions.map(([id,text,hint])=>
          `<button type="button" data-chart="${id}" title="${hint}" aria-label="${hint}">${text}</button>`).join('')}</div>
      </div>
      <div class="dv-plot" role="slider" tabindex="0" aria-label="Epoch pada grafik. Gunakan panah kiri atau kanan."></div>
      <div class="dv-reading"></div>
      ${note('Pilih epoch dengan kursor, sentuhan, atau panah kiri dan kanan. Tombol + memperbesar rentang di sekitar pilihan. Garis putus-putus menandai checkpoint terbaik menurut F1 validasi.')}
    </div>`

    function bind(host,inDialog=false) {
      const chart=host.querySelector('.dv-plot'), read=host.querySelector('.dv-reading')
      const tool=id=>host.querySelector(`[data-chart="${id}"]`)
      let select, pointer, width
      function controlsState() {
        for(const tab of host.querySelectorAll('[data-dv]')) tab.setAttribute('aria-pressed',tab.dataset.dv===metric)
        tool('minus').disabled=tool('all').disabled=until-from===rows.length-1
        tool('plus').disabled=until-from<=2
        const inFull=document.fullscreenElement===host
        tool('full').hidden=inDialog
        tool('full').textContent=inFull?'Keluar':'Layar penuh'
        tool('full').setAttribute('aria-label',inFull?'Keluar dari layar penuh':'Buka grafik layar penuh')
        const series=axes()
        host.querySelector('.dv-legend').innerHTML=series.map(([key,name,tone])=>
          `<button type="button" data-series="${key}" aria-pressed="${!hidden.has(key)}" ${series.length===1||(!hidden.has(key)&&hidden.size)?'disabled':''}>
            ${tag(name,tone)}</button>`).join('')
      }
      function draw() {
        controlsState()
        width=Math.floor(chart.clientWidth)
        if(width<1) return
        const W=Math.max(width,226), narrow=W<520
        const H=document.fullscreenElement===host||inDialog?clamp(innerHeight-290,260,660):narrow?280:330
        const active=axes().filter(([key])=>!hidden.has(key))
        const part=rows.slice(from-1,until)
        const vals=part.flatMap(r=>active.map(([key])=>r[key]))
        if(!vals.every(Number.isFinite)) {
          chart.innerHTML=missing('seri metrik ini')
          select=pointer=null; read.innerHTML=''
          return
        }
        const left=metric==='lr'?76:51, right=W-14, top=narrow?72:55, bottom=H-40
        const min=Math.min(...vals), max=Math.max(...vals)
        const pad=max===min?min*.1:(max-min)*.12
        const lo=Math.max(0,min-pad), hi=max+pad || 1
        const x=e=>left+(right-left)*(e-from)/(until-from)
        const y=val=>top+(bottom-top)*(hi-val)/(hi-lo)
        const txt=(x,y,text,anchor='middle',tone='var(--muted)',size=11)=>
          `<text x="${x}" y="${y}" fill="${tone}" font-size="${size}" text-anchor="${anchor}">${text}</text>`
        const rule=(x,y,xx,yy,opts='')=>`<path d="M${x} ${y} L${xx} ${yy}" fill="none" stroke="var(--line)" ${opts}/>`
        const ticks=Math.max(2,Math.floor((right-left)/31))
        const jump=Math.ceil((until-from)/ticks)
        const xs=part.map(d=>d.epoch).filter(e=>e===until || (e-from)%jump===0 && until-e>=jump*.7)
        const description=metrics.find(([id])=>id===metric)[1]
        const key=model+':'+metric
        const animate=!drawn.has(key)
        drawn.add(key)
        const stamp=full(model)
        const legend=active.map(([,name,tone],i)=>{
          const x=narrow?8+i*72:right-(active.length-i)*79
          return `<circle cx="${x}" cy="${narrow?47:17}" r="3.4" fill="${tone}"/>`+txt(x+8,narrow?51:21,name,'start','var(--fg)')
        }).join('')
        chart.innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true" font-family="sans-serif">
          ${txt(4,21,stamp,'start','var(--fg)',Math.min(12,(W-12)/(stamp.length*.55)))}
          ${legend}
          ${seq(5,i=>{
            const val=hi-(hi-lo)*i/4
            return rule(left,y(val),right,y(val))+txt(left-8,y(val)+4,labelY(val),'end')
          })}
          ${xs.map(e=>txt(x(e),bottom+18,e)).join('')}
          ${txt((right+left)/2,H-4,description+' · Epoch')}
          ${best.epoch>=from&&best.epoch<=until?`<path d="M${x(best.epoch)} ${top-5}V${bottom}" stroke="var(--orange)" stroke-dasharray="5 4" stroke-width="1.6"/>`:''}
          ${active.map(([key,,tone])=>`<path class="${animate?'dv-path':''}" pathLength="1" d="${part.map((r,i)=>`${i?'L':'M'}${x(r.epoch)} ${y(r[key])}`).join(' ')}"
              fill="none" stroke-width="2.4" stroke="${tone}" stroke-linejoin="round" stroke-linecap="round"/>
            ${part.map(r=>`<circle cx="${x(r.epoch)}" cy="${y(r[key])}" r="${r.epoch===best.epoch?4:2.5}" stroke="${tone}" stroke-width="1.6" fill="var(--box)"/>`).join('')}`).join('')}
          <g class="dv-cursor"></g></svg><div class="dv-hover" hidden></div>`
        chart.setAttribute('aria-valuemin',from)
        chart.setAttribute('aria-valuemax',until)
        const marker=chart.querySelector('.dv-cursor'), tip=chart.querySelector('.dv-hover')
        select=(epoch,hover=false)=>{
          cursor=clamp(epoch,from,until)
          const r=rows[cursor-1], px=x(cursor)
          marker.innerHTML=`<path stroke="var(--muted)" opacity=".50" d="M${px} ${top}V${bottom}"/>`+
            active.map(([key,,tone])=>`<circle cx="${px}" cy="${y(r[key])}" r="4.8" stroke="var(--box)" stroke-width="2" fill="${tone}"/>`).join('')
          chart.setAttribute('aria-valuenow',cursor)
          chart.setAttribute('aria-valuetext','Epoch '+cursor+', '+active.map(([k,n])=>n+' '+display(r[k])).join(', '))
          const content=`<b>Epoch ${cursor}</b>${active.map(([key,name,col])=>`<span>${tag(name,col)} <b>${display(r[key])}</b></span>`).join('')}`
          read.innerHTML=content+(cursor===best.epoch?chip('Checkpoint','orange'):'')
          tip.hidden=!hover
          if(hover) {
            tip.innerHTML=content
            tip.style.left=clamp(px>W/2?px-tip.offsetWidth-12:px+12,0,W-tip.offsetWidth)+'px'
          }
        }
        pointer=e=>{
          const rect=chart.getBoundingClientRect()
          const px=(e.clientX-rect.left)*W/rect.width
          select(Math.round(from+(until-from)*(px-left)/(right-left)),e.pointerType!=='touch')
        }
        select(cursor)
      }
      function zoom(multiplier) {
        const span=clamp(Math.round((until-from)*multiplier),2,rows.length-1)
        from=clamp(cursor-Math.floor(span/2),1,rows.length-span)
        until=from+span
      }
      function enlarge() {
        openModal('Riwayat pelatihan',plot())
        const dialog=root.querySelector('dialog[open]')
        bind(dialog.querySelector('.dv-chart'),true)
        dialog.addEventListener('close',()=>{if(host.isConnected) draw()},{once:true})
      }
      host.addEventListener('click',e=>{
        const b=e.target.closest('button')
        if(!b) return
        const action=b.dataset.chart, series=b.dataset.series
        if(b.dataset.dv) {metric=b.dataset.dv; hidden.clear()}
        else if(series) hidden.has(series)?hidden.delete(series):hidden.add(series)
        else if(action==='minus') zoom(1.65)
        else if(action==='plus') zoom(.6)
        else if(action==='all') { from=1; until=rows.length }
        else if(action==='full') {
          if(document.fullscreenElement===host) document.exitFullscreen()
          else if(document.fullscreenEnabled&&host.requestFullscreen) host.requestFullscreen().catch(enlarge)
          else enlarge()
          return
        } else if(['png','svg'].includes(action)) {
          const svg=chart.querySelector('svg')
          if(svg) saveChart(svg,`DermaLens_${model}_${metric}_${from}-${until}`,action)
          return
        } else return
        draw()
        if(series) host.querySelector(`[data-series="${series}"]`)?.focus({preventScroll:true})
      })
      host.addEventListener('fullscreenchange',draw)
      chart.addEventListener('pointermove',e=>pointer?.(e))
      chart.addEventListener('pointerdown',e=>pointer?.(e))
      chart.addEventListener('pointerleave',()=>select?.(cursor))
      chart.addEventListener('keydown',e=>{
        const next={ArrowRight:cursor+1,ArrowUp:cursor+1,ArrowLeft:cursor-1,ArrowDown:cursor-1,End:until,Home:from}[e.key]
        if(next===undefined) return
        e.preventDefault()
        select?.(next)
      })
      draw()
      const watcher=new ResizeObserver(()=>{
        if(!chart.isConnected || (inDialog&&!chart.closest('dialog[open]'))) watcher.disconnect()
        else if(Math.floor(chart.clientWidth)!==width) draw()
      })
      watcher.observe(chart)
    }
    return {
      html:box('Kurva pelatihan',full(model),
        stats([['F1 makro validasi',dec(best.val_macro_f1),'Checkpoint terbaik'],
          ['Epoch terbaik',best.epoch+' / '+rows.length,early?'Berhenti dini':'Batas epoch tercapai'],
          ['Durasi tahap',elapsed(sum(rows,'seconds')),'Latih dan validasi']])+plot(),download('history','CSV semua model'))+
        box('Pemilihan checkpoint','Data uji tidak digunakan dalam pemilihan.',
          note(`F1 makro validasi tertinggi tercatat pada epoch ${best.epoch}, dengan loss validasi ${dec(best.val_loss)}. `+
            (early?`Pelatihan berhenti setelah ${config.patience} epoch berturut-turut tanpa peningkatan F1 makro validasi.`:
              `Pelatihan mencapai batas ${config.max_epochs} epoch sebelum ambang penghentian dini (${config.patience} epoch).`))+
          fold('Tabel semua epoch · '+full(model),historyTable(rows)),go('config','Konfigurasi'))+
        box('Durasi empat tahap','Jumlah durasi per epoch dari log pelatihan.',
          table(['Model','Epoch','Terbaik','Durasi','Penghentian'],D.config.map(r=>[label(r.model),r.epochs,r.best_epoch,elapsed(r.seconds),r.stop_reason==='patience'?'Early stopping':'Batas epoch']))+
          note(`Total semua tahap adalah ${elapsed(sum(D.config,'seconds'))}. Waktu ini tidak mencakup persiapan data, evaluasi akhir, atau pembuatan penjelasan XAI.`)),
      mount(node){ bind(node.querySelector('.dv-chart')) }
    }
  }
  let wire
  return {
    page(id) {
      const result=({dataset,architecture,guard,config,history})[id]?.()
      wire=result?.mount
      return `<div class="dv-root">${result?.html??result??missing('halaman ini')}</div>`
    },
    mount() {
      const node=root.querySelector('.dv-root')
      if(node) wire?.(node)
    }
  }
})()

function development(page) { return dvPages.page(page) }
function mountDevelopment() { dvPages.mount() }
