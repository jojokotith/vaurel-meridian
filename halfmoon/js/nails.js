/* Draws nails and hands as SVG. No image files are used anywhere in the template. */
(function(){
  let n=0
  const mix=(a,b,t)=>{const h=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));const x=h(a),y=h(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')}
  const NUDE='#f3cdbf'

  // Outline of one nail: x is the centre, base is the cuticle, top is the free edge
  function outline(shape,x,base,top,w){
    const r=w/2,l=x-r,R=x+r,s=base-w*.42,h=base-top
    const cuticle=`M${l} ${s}C${l} ${base+2} ${R} ${base+2} ${R} ${s}`
    const tip={
      round:`L${R} ${top+r}A${r} ${r} 0 0 0 ${l} ${top+r}`,
      square:`L${R} ${top+6}Q${R} ${top} ${R-6} ${top}L${l+6} ${top}Q${l} ${top} ${l} ${top+6}`,
      almond:`L${R} ${s-h*.22}C${R} ${top+h*.22} ${x+r*.42} ${top} ${x} ${top}C${x-r*.42} ${top} ${l} ${top+h*.22} ${l} ${s-h*.22}`,
      ballerina:`L${R} ${s-h*.18}L${x+r*.55} ${top+4}Q${x+r*.5} ${top} ${x+r*.4} ${top}L${x-r*.4} ${top}Q${x-r*.5} ${top} ${x-r*.55} ${top+4}L${l} ${s-h*.18}`,
      stiletto:`L${R} ${s-h*.12}Q${x+r*.72} ${top+h*.3} ${x+3} ${top+2}Q${x} ${top-2} ${x-3} ${top+2}Q${x-r*.72} ${top+h*.3} ${l} ${s-h*.12}`
    }
    return cuticle+tip[shape]+'Z'
  }

  function nail(look,x,base,top,w){
    const id='n'+(++n),c=look.colour,d=outline(look.shape,x,base,top,w),h=base-top,l=x-w/2
    const dark=mix(c,'#1a0014',.34),light=mix(c,'#ffffff',.62)
    let defs=`<clipPath id="${id}c"><path d="${d}"/></clipPath>`,fill=c,over=''
    const gloss=`<rect x="${l+w*.17}" y="${top+h*.2}" width="${w*.13}" height="${h*.5}" rx="${w*.07}" fill="#fff" opacity=".62"/><rect x="${l+w*.17}" y="${top+h*.74}" width="${w*.13}" height="${h*.08}" rx="${w*.06}" fill="#fff" opacity=".5"/>`
    const edge=`<rect x="${l+w*.8}" y="${top}" width="${w*.2}" height="${h}" fill="${dark}" opacity=".32"/>`
    if(look.finish==='gloss')over=edge+gloss
    if(look.finish==='matte')over=`<rect x="${l}" y="${top}" width="${w*.34}" height="${h}" fill="#fff" opacity=".1"/>`+edge
    if(look.finish==='chrome'){
      defs+=`<linearGradient id="${id}g"><stop offset="0" stop-color="${dark}"/><stop offset=".2" stop-color="${light}"/><stop offset=".34" stop-color="#fff"/><stop offset=".5" stop-color="${c}"/><stop offset=".72" stop-color="${dark}"/><stop offset=".88" stop-color="${light}"/><stop offset="1" stop-color="${c}"/></linearGradient>`
      fill=`url(#${id}g)`
    }
    if(look.finish==='cateye'){
      defs+=`<linearGradient id="${id}g" x1="0" y1=".1" x2="1" y2=".9"><stop offset=".12" stop-color="${mix(c,'#0c0010',.62)}"/><stop offset=".44" stop-color="${c}"/><stop offset=".53" stop-color="${light}"/><stop offset=".62" stop-color="${c}"/><stop offset=".95" stop-color="${mix(c,'#0c0010',.62)}"/></linearGradient>`
      fill=`url(#${id}g)`;over=gloss
    }
    if(look.finish==='french'){
      const y=top+Math.max(h*.3,w*.3)
      fill=NUDE;over=`<path d="M${l-4} ${top-9}H${x+w/2+4}V${y+w*.12}Q${x} ${y-w*.3} ${l-4} ${y+w*.12}Z" fill="${c}"/>`+gloss
    }
    if(look.finish==='halfmoon')over=`<ellipse cx="${x}" cy="${base+w*.04}" rx="${w*.42}" ry="${w*.44}" fill="${NUDE}"/>`+edge+gloss
    return `<defs>${defs}</defs><g clip-path="url(#${id}c)"><path d="${d}" fill="${fill}"/>${over}</g>`
  }

  // Four fingers and a thumb seen from above
  function hand(look){
    const skin=look.skin,shade=mix(skin,'#5a1f1a',.26),line=mix(skin,'#5a1f1a',.4),glow=mix(skin,'#ffffff',.26)
    const F=[[118,292,80,-7],[218,204,90,-3],[322,170,96,0],[426,200,90,3],[522,272,78,7]]
    const ext=8+look.length*1.1
    // the arch behind the hand keeps the nails visible on a page of the same colour
    const [r0,g0,b0]=[1,3,5].map(i=>parseInt(look.colour.slice(i,i+2),16)),bright=r0*.3+g0*.59+b0*.11>150
    const arch=bright?mix(look.colour,'#2a1026',.8):mix(look.colour,'#ffffff',.84)
    const body=F.map(([x,y,w,a])=>{
      const r=w/2,nw=w*.7,base=y+nw*1.34
      return `<g transform="rotate(${a} ${x} 700)"><path d="M${x-r} 820V${y+r*1.05}C${x-r} ${y-r*.15} ${x+r} ${y-r*.15} ${x+r} ${y+r*1.05}V820Z" fill="${skin}"/><path d="M${x+r} 820V${y+r*1.05}C${x+r} ${y+r*.5} ${x+r*.8} ${y+r*.22} ${x+r*.5} ${y+r*.1}C${x+r*.74} ${y+r} ${x+r*.7} ${y+r*2} ${x+r*.7} 820Z" fill="${shade}" opacity=".5"/><path d="M${x-r*.74} ${y+r*2.6}V800" stroke="${glow}" stroke-width="${r*.2}" stroke-linecap="round" opacity=".7"/>${[0,13].map(k=>`<path d="M${x-r*.52} ${y+w*2.02+k}q${r*.52} 9 ${r*1.04} 0" fill="none" stroke="${line}" stroke-width="2.6" stroke-linecap="round" opacity=".6"/>`).join('')}<path d="${outline('round',x,base+5,y+r*.25,nw+9)}" fill="${shade}" opacity=".55"/>${nail(look,x,base,y+r*.1-ext,nw)}</g>`
    }).join('')
    return `<svg viewBox="0 0 640 640" aria-hidden="true" preserveAspectRatio="xMidYMax meet"><path d="M0 640V320a320 320 0 0 1 640 0V640Z" fill="${arch}"/>${body}</svg>`
  }

  // A row of five nails without fingers, used for artists and the booking ticket
  function set(looks){
    const H=[118,142,152,140,112]
    return `<svg viewBox="0 0 300 170" aria-hidden="true">${H.map((h,i)=>nail(looks[i%looks.length],32+i*59,164,164-h,48)).join('')}</svg>`
  }
  window.Nails={hand,set,mix}
})()
