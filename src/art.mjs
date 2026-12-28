const icons={
 round:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 scenarios:'<path d="m12 3 10 5-10 5L2 8l10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
 ledger:'<path d="M6 3h13v18H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm-3 15a3 3 0 0 1 3-3h13M8 7h7m-7 4h4"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3.1 3.1 0 0 1 6 1c0 2-3 2-3 4m0 3v.1"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.2"/>',
 settings:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.3"/><circle cx="15" cy="17" r="2.3"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 pot:'<ellipse cx="9" cy="6" rx="6.5" ry="3"/><path d="M2.5 6v10c0 1.7 3 3 6 3M2.5 11c0 1.6 3 3 6 3M15.5 6v2"/><circle cx="16" cy="15.5" r="5.5"/>',
 gift:'<path d="M5 13h4l3 2h3a1.5 1.5 0 0 1 0 3h-4m5-1 4-2a1.5 1.5 0 0 1 1.5 2.5L15 21H9l-4-2m0 1H2v-8h3v8ZM13 11c-2-1.3-5-3.7-5-6a2.8 2.8 0 0 1 5-1.6A2.8 2.8 0 0 1 18 5c0 2.3-3 4.7-5 6Z"/>',
 people:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-2c0-5.5 14-5.5 14 0v2M15 5a3.4 3.4 0 0 1 0 6.5M18 14c2 .5 4 1.5 4 4v2"/>',
 project:'<path d="m8 3 5 9H3l5-9Z"/><rect x="3" y="15" width="8" height="7" rx="1"/><circle cx="18" cy="17" r="4"/><path d="M17 3v7m-3.5-3.5h7"/>',
 right:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 left:'<path d="M20 12H4m6-6-6 6 6 6"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 bulb:'<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9H9Zm1 4h4m-2-4v-6m-2-2 2 2 2-2"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 download:'<path d="M3 15v5h18v-5M12 3v12m-5-5 5 5 5-5"/>',
 upload:'<path d="M3 15v5h18v-5M12 15V3m-5 5 5-5 5 5"/>',
 reset:'<path d="M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7"/>',
 up:'<path d="M6 18 18 6M7 6h11v11"/>',
 local:'<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8m-4-3v3m-3-10 2 2 4-4"/>',
 spark:'<path d="M10 4c.6 6 2 7.4 8 8-6 .6-7.4 2-8 8-.6-6-2-7.4-8-8 6-.6 7.4-2 8-8ZM19 2v6m-3-3h6m-3 12v4m-2-2h4"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 more:'<path d="m6 9 6 6 6-6"/>',
}
export const icon=(key,size=18)=>`<svg class="icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`

// Original miniature two- and three-ink project posters
const posters=[
`<path fill="#ffc07a" d="M0 0h120v100H0z"/>
<circle fill="#ffe6a1" cx="87" cy="25" r="18"/>
<path fill="#ee7941" d="M0 80V17Q50 8 69 75Z"/>
<path fill="#9a3425" d="M0 74l120-5v31H0z"/>
<ellipse cx="55" cy="85" rx="54" ry="7" fill="#672622"/>
<path fill="#a43c21" d="M35 46q-1-9-6-14h23l-6 14c22 13 23 26 8 39H22Q4 67 35 46"/>
<path fill="#e85823" d="M28 84q-18-22 10-37l-5-14h19l-6 13q30 19 8 39Z"/>
<ellipse cx="40" cy="32" rx="12" ry="2.7" fill="#672622"/>
<path d="M24 62q17 7 37 0M23 67q17 7 39 0" fill="none" stroke="#ffe190" stroke-width="3"/>
<path d="M73 57q-5-8-4-14h19l-3 14c18 5 16 19 5 26H67q-14-17 6-26" fill="#ffcf89"/>
<path d="M85 59c23-23 29 18 8 15" fill="none" stroke="#ffcf89" stroke-width="6"/>
<path d="M82 44Q75 23 62 8m18 32q5-14 17-23" stroke="#412e22" fill="none" stroke-width="2.2"/>
<path fill="#45331f" d="M75 27Q59 29 57 16q12 1 18 11Zm9 5q5-13 19-10-6 10-19 10ZM72 20Q65 6 74 3q7 8-2 17Z"/>`,
`<path fill="#a4d9bc" d="M0 0h120v100H0z"/><circle cx="70" cy="28" r="18" fill="#ffe492"/>
<path d="M0 71Q50 25 120 44v56H0Z" fill="#4f9c78"/>
<path d="M0 48Q42 37 120 80v20H0Z" fill="#236a50"/>
<path fill="#103f37" d="M0 0h32Q58 36 22 40l5 37H14l2-37Q0 51 0 60ZM120 7Q94-1 95 29q-12 16 11 19l-3 26h8l1-25 8-3Z"/>
<path d="M32 72V56a31 31 0 0 1 62 0v16" fill="#e2d78e"/>
<path d="M39 72V56a24 24 0 0 1 48 0v16" fill="#69ab78"/>
<path d="M46 72V56a17 17 0 0 1 34 0v16" fill="#18493b"/>
<path d="M24 71h76v5H24z" fill="#e2d78e"/>
<path d="M0 79q36-13 86 7l34-8v22H0Z" fill="#83b955"/>
<path d="M0 90q52-12 96 10H0Zm120-24q-28 1-36 34h36Z" fill="#0f523e"/>
<path d="M11 98Q1 89 4 70q18 9 14 26 6-22 21-28 0 23-23 31m86 0Q92 77 105 64q8 12 1 26 8-18 14-18v28" fill="#123d30"/>`,
`<path fill="#a5c6ef" d="M0 0h120v100H0z"/>
<circle cx="85" cy="26" r="18" fill="#fff1b2"/>
<path d="M0 60V41l15-7v17h14V29h14v39h42V48h20V30l15 5v65H0Z" fill="#648dc4"/>
<path d="M0 67 57 42l50 12v46H0Z" fill="#152f64"/>
<path d="M18 57h78v43H18z" fill="#5d82c7"/>
<path d="M29 54a28 28 0 1 1 56 0Z" fill="#284787"/>
<path d="M56 26v-9m-4 6h8" stroke="#173164" stroke-width="3"/>
<path d="M57 27Q37 35 40 55m17-28q-9 10-8 27m8-27q11 12 9 27m-9-27q22 10 18 27" stroke="#89b1e1" stroke-width="2" fill="none"/>
<path d="M10 60 57 38l47 22v4H10Z" fill="#e7dbbd"/>
<path d="M24 59 57 44l32 15Z" fill="#34599e"/>
<circle cx="57" cy="52" r="3.5" fill="#ffe4a5"/>
<path d="M18 64h79v28H18z" fill="#1a326a"/>
<path stroke="#fff0c5" stroke-width="6" d="M23 64v26m17-26v26m17-26v26m17-26v26m17-26v26"/>
<path d="M15 90h85v4H15Zm-4 6h93v4H11Z" fill="#b4ceef"/>
<path d="M0 100V56q19-2 12 20l6 24Zm120 0V55q-15-5-11 12-17 13-4 21l-2 12Z" fill="#192f59"/>`,
`<path fill="#f4b6ca" d="M0 0h120v100H0z"/>
<path d="M0 10 77 1l13 83L0 95Z" fill="#ca4774"/>
<path d="m29 8 80 9-10 81-80-9Z" fill="#ffe2ce"/>
<path d="M58 89Q51 81 53 57Q29 51 31 31q25 6 26 30 1-15 24-22-8 24-22 25l4 25" fill="#692743"/>
<path d="M58 88Q42 85 34 67q20 1 24 21Zm4-4q-1-18 25-22-7 20-25 22" fill="#692743"/>
<g transform="translate(65,40)"><path d="M0 0C-41-28-41 16-7 7-39 40 5 46 3 11 27 47 43 6 10 2 52-16 12-45 4-8 7-49-37-33 0 0Z" fill="#df3971"/><circle r="8" fill="#f29843"/></g>
<path d="m7 43 22 2m-14 5L8 91" stroke="#762443" stroke-width="6"/><path d="m9 23 15 2-2 25-15-2Z" fill="#ffa878"/><circle cx="94" cy="79" r="4" fill="#ce5072"/>`]
export function poster(i){
 return `<svg class="poster" viewBox="0 0 120 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${posters[i]}<path d="M0 0h120v100H0z" fill="url(#speckle)" opacity=".35"/></svg>`
}
export const grain=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="speckle" width="23" height="23" patternUnits="userSpaceOnUse">${Array.from({length:110},(_,i)=>`<circle cx="${Math.sin(i*23)*11+11}" cy="${Math.cos(i*11)*11+11}" r="${.25+(i%5)/10}" fill="${i%2?'#fff':'#142723'}" opacity=".55"/>`).join('')}</pattern></defs></svg>`

const skin=['#efb276','#ad6644','#f1b589','#d49766','#ac6042','#f9c592','#7c422f','#dca376','#ef9873','#cb8d63','#e4a672','#ab6b41']
const hairs=['#232b35','#332527','#803827','#222731','#302329','#bc5829','#332332','#59382a','#432e29','#141e32','#b35c38','#663421']
const bgs=['#f9d99d','#b7dbc9','#ffcebc','#b8d1f2','#ecc0da','#f3d691','#c5c3ee','#a0d4be','#d0cef3','#a2c6e1','#f6ccb0','#e7c998']
const shirts=['#225e54','#e69a3f','#c84d3d','#396193','#e69236','#275544','#d36e72','#303e6b','#975552','#204348','#427484','#8c3e56']
const styles=[
'M12 32Q2 6 23 6q19 0 14 27l-3-11q-7 0-12-8-3 6-10 7Z',
'M12 24Q4 20 9 15q-2-6 4-6 1-6 7-4 4-6 9-1 8-2 8 5 7 2 3 9l-4 6-3-9q-10 4-19 0Z',
'M9 28Q5 10 18 6q18-6 22 12l-3 15-4-10q-10-5-13-11-1 8-9 12Z',
'M11 26Q2 8 15 9q2-9 20-3 6 3 3 19l-4-6-2-6Q24 21 13 18Z',
'M10 26Q4 15 12 9q7-8 13-3 16-1 14 21l-5-5q-8-1-10-11-2 8-11 10Z',
'M11 24Q4 15 10 11q1-6 6-5 4-5 9-2 6-4 9 2 9-1 5 8l-3 10-3-11-5 4-2-3-6 4-6-3Z',
'M11 26Q3 10 18 7q17-6 22 10l-3 9-4-9-3 3-3-6-3 4-4-4-4 5-2-3Z']
export function face(i){
 const s=skin[i],h=hairs[i],style=i%7
 return `<svg aria-hidden="true" class="face" viewBox="0 0 48 48"><path fill="${bgs[i]}" d="M0 0h48v48H0z"/>
 ${[0,2,4].includes(style)?`<path fill="${h}" d="M7 41Q12 36 9 22Q7 6 25 6q15 0 14 19l2 16Z"/>`:''}
 ${[0,6].includes(style)?`<circle cx="26" cy="9" r="9" fill="${h}"/>`:''}
 ${[2,6].includes(style)?`<g fill="${h}"><circle cx="10" cy="17" r="6"/><circle cx="36" cy="14" r="7"/><circle cx="14" cy="10" r="5"/><circle cx="34" cy="9" r="5"/></g>`:''}
 <path d="M3 50Q5 36 23 36T45 50" fill="${shirts[i]}"/>
 <path fill="${s}" d="M19 32v6q4 6 10 0v-6"/><path fill="#873b2d" opacity=".4" d="M19 32v4l10 2v-6"/>
 <ellipse cx="12" cy="24" rx="3" ry="4" fill="${s}"/><ellipse cx="36" cy="24" rx="3" ry="4" fill="${s}"/>
 <path fill="${s}" d="M12 20Q12 9 24 9t12 11q1 15-12 16Q11 35 12 20Z"/>
 <path d="${styles[style]}" fill="${h}"/>
 ${[1,5].includes(style)?`<path d="M12 24q1 14 12 13 11-1 12-14l-5 6q-6-4-14 0Z" fill="${h}"/>`:''}
 <path d="M18 23v1m12-1v1" stroke="#261e22" stroke-width="2.4" stroke-linecap="round"/>
 <path d="M23 23l-1 4h2" stroke="#803d30" stroke-width=".85" stroke-linecap="round" fill="none"/>
 <path d="M21 30q3 2.5 6-.5" stroke="${[1,5].includes(style)?'white':'#592822'}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
 ${[3,5].includes(style)?'<g fill="none" stroke="#282534" stroke-width="1.45"><circle cx="17.5" cy="23" r="5"/><circle cx="30" cy="23" r="5"/><path d="M22.5 23h2.5"/></g>':''}
 ${[2,4,6].includes(style)?'<g fill="#ffda70"><circle cx="11" cy="29" r="1.8"/><circle cx="37" cy="29" r="1.8"/></g>':''}</svg>`
}
