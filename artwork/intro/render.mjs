import fs from 'node:fs';
import { costume, stageBackdrop, wardrobe } from './wardrobe.mjs';

const asset = name => 'data:image/' + (name.endsWith('.svg') ? 'svg+xml' : name.endsWith('.jpg') ? 'jpeg' : 'png') +
    ';base64,' + fs.readFileSync(new URL(name, import.meta.url)).toString('base64');
const out = process.argv[2];
if (!out) throw new Error('Specify a frame output directory');
fs.mkdirSync(out, { recursive: true });
const performer = process.argv[3] || 'elvobis';
if (!Object.hasOwn(wardrobe, performer)) throw new Error('Unknown performer: ' + performer);
const stageOnly = process.argv[4] === '--stage-only';
const powersCard = performer === 'powers' ? asset('obehave-stage.jpg') : null;

const logo = asset('ubuntu-core-white.svg');
const wink = asset('obi-wink.png');
const laugh = asset('obi-laugh.png');
const clamp = n => Math.max(0, Math.min(1, n));
const ease = n => { n = clamp(n); return n * n * (3 - 2 * n); };
const mix = (a, b, t) => a + (b - a) * t;
const orange = '#e95420';
const image = (href, opacity = 1) => `<image width="320" height="271" opacity="${opacity}" xlink:href="${href}"/>`;
const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="14" fill="#202020" stroke="#515151" stroke-width="1.5"/>`;
const arm = (x1, y1, x2, y2, bend = 0) =>
    `<path d="M${x1} ${y1} Q${(x1+x2)/2+bend} ${(y1+y2)/2-12} ${x2} ${y2}" fill="none" stroke="${orange}" stroke-width="13" stroke-linecap="round"/>${hand(x2,y2)}`;
const can = (x, y) => `<g transform="translate(${x} ${y}) rotate(-32)">
    <rect x="-10" y="-24" width="20" height="42" rx="4" fill="#ddd" stroke="#222" stroke-width="2"/>
    <rect x="-5" y="-31" width="10" height="8" rx="2" fill="#ddd"/>
    <rect x="3" y="-29" width="6" height="4" fill="#555"/>
    <rect x="-9" y="-6" width="18" height="10" fill="${orange}"/>
    </g>`;
const mic = (x, y) => `<g transform="translate(${x} ${y}) rotate(30)">
    <rect x="-7" y="8" width="14" height="57" rx="5" fill="#242424" stroke="#bbb" stroke-width="2"/>
    <ellipse cy="0" rx="13" ry="15" fill="#bdbdbd" stroke="white" stroke-width="2"/>
    <path stroke="#777" stroke-width="1.5" d="M-10 -5H10 M-11 0H11 M-10 5H10"/>
    </g>`;

function back(painting, cover, wave, stride) {
    const rightX = mix(271, 177, cover);
    const rightY = mix(painting ? 112 + wave : 223, 205, cover);
    const leftX = mix(42, 142, cover);
    const leftY = mix(226, 205, cover);
    return `<g>
    <path d="M130 54V21 M190 54V21" stroke="#222" stroke-width="9" stroke-linecap="round"/>
    <circle cx="130" cy="20" r="11" fill="#252525" stroke="#555"/>
    <circle cx="190" cy="20" r="11" fill="#252525" stroke="#555"/>
    <path d="M132 218 Q125 238 ${115+stride} 254 M189 218 Q190 240 ${205-stride} 254" stroke="#1d1d1d" stroke-width="23" stroke-linecap="round"/>
    <ellipse cx="${111+stride}" cy="257" rx="23" ry="10" fill="#181818" stroke="#454545"/>
    <ellipse cx="${209-stride}" cy="257" rx="23" ry="10" fill="#181818" stroke="#454545"/>
    <rect x="90" y="160" width="142" height="62" rx="12" fill="${orange}"/>
    <rect x="56" y="52" width="212" height="102" rx="27" fill="${orange}" stroke="#bd3f15" stroke-width="2"/>
    <rect x="67" y="61" width="190" height="84" rx="20" fill="#d4491d" stroke="#f27749" stroke-width="1.5"/>
    <path d="M99 78H223 M99 86H223 M99 94H223 M99 102H223" stroke="#a83a1a" stroke-width="3" stroke-linecap="round"/>
    <circle cx="80" cy="73" r="3" fill="#8c321c"/><circle cx="244" cy="73" r="3" fill="#8c321c"/>
    <circle cx="80" cy="132" r="3" fill="#8c321c"/><circle cx="244" cy="132" r="3" fill="#8c321c"/>
    <rect x="100" y="174" width="122" height="39" rx="5" fill="#292929" stroke="#a83410" stroke-width="2"/>
    <rect x="108" y="183" width="23" height="20" rx="2" fill="#c6c6c6"/>
    <path d="M112 188H127V197H124V201H115V197H112Z" fill="#262626"/>
    <circle cx="109" cy="178" r="2" fill="#86d453"/><circle cx="127" cy="178" r="2" fill="#ffc44e"/>
    <rect x="137" y="181" width="23" height="10" rx="1" fill="#bdbdbd"/><rect x="140" y="183" width="17" height="6" fill="#327da5"/>
    <rect x="137" y="195" width="23" height="10" rx="1" fill="#bdbdbd"/><rect x="140" y="197" width="17" height="6" fill="#327da5"/>
    <path d="M167 185H190L187 195H170Z" fill="#c6c6c6"/><path d="M170 187H187L185 193H172Z" fill="#161616"/>
    <circle cx="205" cy="194" r="9" fill="#bbb"/><circle cx="205" cy="194" r="5" fill="#242424"/>
    ${arm(92,191,leftX,leftY,-4)}
    ${arm(232,191,rightX,rightY,5)}
    ${painting ? can(rightX,rightY-12) : ''}
    </g>`;
}

function front(shy = 0, stage = 0, beat = 0, stride = 0) {
    const outfit = wardrobe[performer];
    const leftX = stage ? (performer === 'mercury' ? 58 + 9*Math.sin(beat) :
        performer === 'powers' ? 42 + 12*Math.sin(beat) : performer === 'gaga' ? 33 + 12*Math.sin(beat) : 43 + Math.sin(beat)*10) : 43;
    const leftY = stage ? (performer === 'mercury' ? 91 + 24*Math.sin(beat) :
        performer === 'powers' ? 120 + 18*Math.sin(beat) : performer === 'gaga' ? 176 + 21*Math.sin(beat) : 211+Math.sin(beat)*8) : 224;
    const rightX = stage ? 240 : 277;
    const rightY = stage ? 145+Math.sin(beat)*5 : 225;
    return `<g>
    <path d="M130 54V21 M190 54V21" stroke="#252525" stroke-width="9" stroke-linecap="round"/>
    <circle cx="130" cy="20" r="11" fill="#242424" stroke="#555"/>
    <circle cx="190" cy="20" r="11" fill="#242424" stroke="#555"/>
    <path d="M132 218 Q125 238 ${115+stride} 254 M189 218 Q190 240 ${205-stride} 254" stroke="${stage?outfit.trousers:'#242424'}" stroke-width="23" stroke-linecap="round"/>
    <ellipse cx="${111+stride}" cy="257" rx="23" ry="10" fill="${stage?outfit.shoes:'#181818'}" stroke="#555"/>
    <ellipse cx="${209-stride}" cy="257" rx="23" ry="10" fill="${stage?outfit.shoes:'#181818'}" stroke="#555"/>
    <g clip-path="url(#sprite)">${image(stage && Math.sin(beat)>0 ? laugh : wink)}</g>
    ${shy ? `<g opacity="${shy}">
      <rect x="64" y="59" width="196" height="88" rx="23" fill="#262626"/>
      <ellipse cx="111" cy="97" rx="16" ry="20" fill="#fff"/>
      <ellipse cx="209" cy="97" rx="16" ry="20" fill="#fff"/>
      <ellipse cx="116" cy="102" rx="6" ry="9" fill="#333"/>
      <ellipse cx="204" cy="102" rx="6" ry="9" fill="#333"/>
      <path d="M145 132 Q160 120 175 132" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="94" cy="133" rx="11" ry="5" fill="#f09a85"/>
      <ellipse cx="226" cy="133" rx="11" ry="5" fill="#f09a85"/>
    </g>` : ''}
    ${stage ? costume(performer) : ''}
    ${stage ? `<path d="M92 188Q67 194 ${leftX} ${leftY}" fill="none" stroke="${outfit.sleeve}" stroke-width="14" stroke-linecap="round"/>${performer==='powers'? `<g transform="translate(${leftX} ${leftY+11})"><circle r="12" fill="#fff6e7" stroke="#d3b8b2" stroke-width="1.5"/><path d="M-12 3Q-5 12 0 6Q5 12 12 3" fill="none" stroke="#d3b8b2" stroke-width="1.5"/></g>` : ''}${hand(leftX,leftY)}
    <path d="M231 190Q265 185 ${rightX} ${rightY}" fill="none" stroke="${outfit.sleeve}" stroke-width="14" stroke-linecap="round"/>${hand(rightX,rightY)}${mic(rightX-1,rightY-20)}` :
     arm(92,191,leftX,leftY)+arm(232,191,rightX,rightY)}
    </g>`;
}

const paintPaths = [
    'M56 48 C34 31 12 52 12 83 S34 115 54 92 L66 46 L58 105 L76 104',
    'M118 45 C84 38 78 82 91 100 S132 103 138 72 S136 42 118 45Z',
    'M166 11 L151 105 M157 77 L192 44 M158 76 L193 105',
    'M214 75 Q252 69 251 51 Q248 37 229 46 Q205 57 205 83 Q205 112 250 100'
];
const marquee = [
    'M136 164 Q136 88 212 88 H340 Q416 88 416 164 V474 Q416 550 340 550 H212 Q136 550 136 474 Z M220 182 Q220 170 234 170 H318 Q332 170 332 184 V454 Q332 468 318 468 H234 Q220 468 220 454 Z',
    'M490 88 H660 Q762 88 762 206 Q762 271 716 308 Q779 349 779 423 Q779 550 669 550 H490 Z M574 169 H650 Q678 169 678 218 Q678 266 650 266 H574 Z M574 347 H659 Q694 347 694 406 Q694 468 659 468 H574 Z',
    'M851 88 H1105 V171 H1022 V466 H1105 V550 H851 V466 H934 V171 H851 Z'
].join(' ');

function lights(level) {
    return `<g opacity="${level}"><path d="${marquee}" fill="none" stroke="#4e0d08" stroke-width="25" stroke-linejoin="round"/>
    <path d="${marquee}" fill="none" stroke="#fa3214" stroke-width="17" stroke-linecap="round" stroke-dasharray="0.5 20" filter="url(#glow)"/>
    <path d="${marquee}" fill="none" stroke="#ff3e1d" stroke-width="14" stroke-linecap="round" stroke-dasharray="0.5 20"/>
    <path d="${marquee}" fill="none" stroke="#ffc275" stroke-width="6" stroke-linecap="round" stroke-dasharray="0.5 20"/></g>`;
}

for (let i=stageOnly?240:0; i<348; i++) {
    const t=i/24;
    const paint=clamp((t-2.2)/3.0);
    let scene='';
    if (t<10) {
        let x=-330,y=310,s=.79,turn=1,rotation=0,body='';
        const flight=ease((t-.75)/1.25);
        x=mix(-330,690,flight); y=315-120*Math.sin(Math.PI*flight);
        if(t>=2 && t<2.2) turn=Math.max(.12,1-ease((t-2)/.2));
        if(t<2.1) body=front();
        else if(t<5.2) {
            x=690+paint*246; y=320+12*Math.sin(paint*14);
            turn=t<2.2?Math.max(.12,ease((t-2.1)/.1)):1;
            const wave=19*Math.sin(paint*32);
            body=back(true,0,wave,0);
        } else if(t<6.25) {
            const q=ease((t-5.2)/.75);
            x=mix(936,470,q); y=mix(320,408,q); s=mix(.79,1.03,q);
            body=back(false,ease((t-5.95)/.24),0,0);
        } else if(t<7.25) {
            x=470;y=408;s=1.03;
            const q=ease((t-6.45)/.4);
            turn=Math.max(.12,Math.abs(1-2*q));
            body=q<.5?back(false,1,0,0):front(1);
            rotation=5*Math.sin((t-6.25)*6);
        } else {
            const q=ease((t-7.25)/1.4);
            x=mix(470,1380,q);y=408-5*Math.abs(Math.sin((t-7.25)*20));s=1.03;
            rotation=-8*Math.sin(q*Math.PI);
            body=back(false,1,0,13*Math.sin((t-7.25)*23));
        }
        const particles=t>2.2&&t<5.2?Array.from({length:26},(_,j)=>{
            const q=((j*37)%99)/99;
            return `<circle cx="${x+220+q*35}" cy="${y+67+Math.sin(j*91+t*17)*26}" r="${1+q*1.5}" opacity="${.13+.5*(1-q)}" fill="${orange}"/>`;
        }).join(''):'';
        const fade=1-ease((t-9.2)/.8);
        scene=`<g opacity="${fade}">
          <rect width="1280" height="720" fill="url(#wall)"/>
          <image x="100" y="220" width="780" height="196" xlink:href="${logo}"/>
          <defs><clipPath id="paint"><rect x="0" y="0" width="${paint*290}" height="140"/></clipPath></defs>
          <g transform="translate(873 291)" clip-path="url(#paint)" fill="none" stroke="${orange}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round">
          ${paintPaths.map(d=>`<path d="${d}"/>`).join('')}
          <path d="M13 119 Q125 113 257 116" stroke-width="3" opacity=".7"/></g>
          ${particles}
          <ellipse cx="${x+160*s}" cy="688" rx="${93*s}" ry="10" fill="#141414" opacity="${.5*ease((t-5.2)/.7)}"/>
          <g transform="translate(${x} ${y}) scale(${s}) rotate(${rotation} 160 135) translate(160 0) scale(${turn} 1) translate(-160 0)">${body}</g>
        </g>`;
    } else {
        const q=ease((t-10)/.65);
        const entry=ease((t-10.25)/.9);
        const beat=(t-11.15)*4.2;
        const x=mix(-360,449,entry) + (performer==='gaga'?Math.sin(beat)*15:0);
        const y=363+Math.sin(beat)*6;
        const lean=performer==='stardust'?Math.sin(beat)*11+4:performer==='powers'?Math.sin(beat)*9:Math.sin(beat)*5;
        scene=`<g opacity="${q*(1-ease((t-14.15)/.35))}">
        ${performer==='elvobis'? `<rect width="1280" height="720" fill="#090707"/>
        <ellipse cx="640" cy="450" rx="630" ry="480" fill="url(#spot)"/>
        <g>${lights(.95)}</g>
        <g clip-path="url(#floor)" opacity=".32" transform="translate(0 1)">
          <g transform="translate(0 1120) scale(1 -1)" filter="url(#reflection)">${lights(1)}</g>
        </g>` : stageBackdrop(performer,t)}
        <ellipse cx="640" cy="665" rx="235" ry="27" fill="#110b09"/>
        <g transform="translate(${x} ${y}) scale(1.14) rotate(${lean} 160 135)">${front(0,1,beat,Math.sin(beat)*9)}</g>
        </g>`;
        if (powersCard && t>=12.65) {
            const reveal=ease((t-12.65)/.5)*(1-ease((t-14.15)/.35));
            scene+=`<g opacity="${reveal}"><image width="1280" height="720" preserveAspectRatio="xMidYMid meet" xlink:href="${powersCard}"/></g>`;
        }
    }
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1280" height="720" viewBox="0 0 1280 720">
    <defs>
      <radialGradient id="wall"><stop stop-color="#353131"/><stop offset="1" stop-color="#202020"/></radialGradient>
      <radialGradient id="spot"><stop stop-color="#352522"/><stop offset="1" stop-color="#090707"/></radialGradient>
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
      <filter id="reflection"><feGaussianBlur stdDeviation="3 1"/></filter>
      <clipPath id="floor"><rect x="0" y="560" width="1280" height="160"/></clipPath>
      <clipPath id="sprite"><rect x="55" y="50" width="214" height="105" rx="27"/><rect x="90" y="160" width="142" height="63" rx="12"/></clipPath>
    </defs>
    <rect width="1280" height="720" fill="#080707"/>
    ${scene}</svg>`;
    fs.writeFileSync(out+'/'+String(stageOnly?i-240:i).padStart(4,'0')+'.svg',svg);
}
