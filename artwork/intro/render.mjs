import fs from 'node:fs';
const asset = name => 'data:image/'+(name.endsWith('.svg')?'svg+xml':'png')+';base64,'+fs.readFileSync(new URL(name,import.meta.url)).toString('base64');
const out=process.argv[2]; if (!out) throw new Error('Specify a frame output directory'); fs.mkdirSync(out,{recursive:true});
const logo=asset('ubuntu-core-white.svg'), wink=asset('obi-wink.png'), laugh=asset('obi-laugh.png');
const clamp=n=>Math.max(0,Math.min(1,n)), ease=n=>{n=clamp(n);return n*n*(3-2*n)}, mix=(a,b,t)=>a+(b-a)*t;
for(let i=0;i<192;i++){
 const t=i/24;let x,y,s,r=0,paint=clamp((t-2.05)/2.2);
 if(t<1.1){x=-330;y=580;s=.75;}
 else if(t<2.05){const q=ease((t-1.1)/.95);x=mix(-330,650,q);y=mix(580,81,q)-100*Math.sin(Math.PI*q);s=.75;r=-15*Math.sin(Math.PI*q);}
 else if(t<4.25){x=mix(650,903,paint);y=81+10*Math.sin(paint*8);s=.75;}
 else if(t<5.6){const q=ease((t-4.25)/1.35);x=mix(903,480,q);y=mix(81,405,q)-45*Math.sin(Math.PI*q);s=mix(.75,1,q);r=12*Math.sin(Math.PI*q);}
 else{x=480;y=405;s=1;}
 const mic=ease((t-5.5)/.6), face=ease((t-5.6)/.3), can=1-ease((t-4.25)/.3);
 const particles=t>2.05&&t<4.25?Array.from({length:60},(_,j)=>{const p=((j*37)%99)/99;return '<circle cx="'+(878+paint*273+(p-.5)*32)+'" cy="'+(340+Math.sin(j*91+t*15)*47)+'" r="'+(1+1.5*p)+'" opacity="'+(.15+.45*(1-p))+'" fill="#e95420"/>'}).join(''):'';
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1280" height="720" viewBox="0 0 1280 720">
 <rect width="1280" height="720" fill="#262626"/>
 <image x="100" y="220" width="780" height="196" xlink:href="${logo}"/>
 <defs><clipPath id="paint"><rect x="0" y="0" width="${paint*290}" height="140"/></clipPath></defs>
 <g transform="translate(873 291)" clip-path="url(#paint)" fill="none" stroke="#e95420" stroke-width="11" stroke-linecap="round" stroke-linejoin="round">
 <path d="M56 48 C34 31 12 52 12 83 S34 115 54 92 L66 46 L58 105 L76 104"/>
 <path d="M118 45 C84 38 78 82 91 100 S132 103 138 72 S136 42 118 45Z"/>
 <path d="M166 11 L151 105 M157 77 L192 44 M158 76 L193 105"/>
 <path d="M214 75 Q252 69 251 51 Q248 37 229 46 Q205 57 205 83 Q205 112 250 100"/>
 <path d="M13 119 Q125 113 257 116" stroke-width="3" opacity=".7"/>
 </g>
 ${particles}
 <ellipse cx="640" cy="665" rx="130" ry="10" fill="#121212" opacity="${.55*ease((t-5)/.6)}"/>
 <g transform="translate(${x} ${y}) scale(${s}) rotate(${r} 160 135)">
 <image width="320" height="270" xlink:href="${wink}"/>
 <image width="320" height="270" opacity="${face}" xlink:href="${laugh}"/>
 <g opacity="${can}" transform="translate(270 160) rotate(-43)"><rect x="-11" y="-24" width="22" height="44" rx="4" fill="#dedede" stroke="#222" stroke-width="2"/><rect x="-6" y="-31" width="12" height="9" fill="#dedede"/><rect x="-10" y="-6" width="20" height="10" fill="#e95420"/></g>
 <g opacity="${mic}" transform="translate(264 ${mix(214,144,mic)}) rotate(34)"><rect x="-7" y="10" width="14" height="67" rx="5" fill="#202020" stroke="#eee" stroke-width="2"/><ellipse cy="0" rx="15" ry="17" fill="#bdbdbd" stroke="#fff" stroke-width="2"/><path stroke="#777" stroke-width="2" d="M-12 -5H12 M-13 0H13 M-12 5H12"/></g>
 </g></svg>`;
 fs.writeFileSync(out+'/'+String(i).padStart(4,'0')+'.svg',svg);
}
