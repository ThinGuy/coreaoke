// Original stage costumes for Obi. The same character rig is used throughout.
export const wardrobe = Object.freeze({
    elvobis: { title: 'ELVOBIS', subtitle: '', sleeve: '#f4eddf', trousers: '#eeece4', shoes: '#f5f2ea', glow: '#ff3e1d', accent: '#ffc275', background: '#090707' },
    gaga: { title: 'LADY ObOb', subtitle: 'PORTS THIS WAY', sleeve: '#dddbea', trousers: '#1a172a', shoes: '#e1e2f0', glow: '#ff59cf', accent: '#f5d7ff', background: '#10091b' },
    mercury: { title: 'OBI MERCURY', subtitle: '', sleeve: '#f4c42e', trousers: '#f4f1eb', shoes: '#f7f5e9', glow: '#feba42', accent: '#fff2b0', background: '#180c08' },
    stardust: { title: 'OBI STARDUST', subtitle: '', sleeve: '#51b6df', trousers: '#d4d8ff', shoes: '#ff7079', glow: '#43bfff', accent: '#ffd2f2', background: '#080e24' },
    powers: { title: 'OBehave!', subtitle: 'OBI POWERS', sleeve: '#1c35ab', trousers: '#171c64', shoes: '#fff3dc', glow: '#f42678', accent: '#ffe2b4', background: '#390c31' }
});

function facets() {
    const colours = ['#deddf3', '#8f8fb8', '#fff9ff', '#b3bcda', '#7f6db5', '#f1b9ef'];
    let tiles = '';
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 7; col++) {
            const x = 91 + col * 20, y = 162 + row * 15;
            const c = colours[(col * 3 + row * 5) % colours.length];
            tiles += `<path d="M${x} ${y}h20v15h-20z" fill="${c}" stroke="#332b47" stroke-width="1"/>
            <path d="M${x} ${y}l20 15v-15z" fill="#fff" opacity=".28"/>`;
        }
    }
    return tiles;
}

export function costume(name) {
    if (name === 'powers') {
        return `<path d="M91 165L122 160L160 174L200 160L232 165L241 222L185 226L160 213L134 226L82 222Z" fill="#1b2894" stroke="#0d165c" stroke-width="2"/>
        <path d="M124 161L98 172L126 180L115 191L153 209L160 174M200 161L226 172L198 180L209 191L171 209L160 174" fill="#283fba" stroke="#fae5b6" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M148 163Q160 158 172 163L178 185Q177 191 169 188Q176 197 171 201Q161 206 150 201Q144 197 150 190Q139 193 140 185Z" fill="#fff6e7" stroke="#d3b8b2" stroke-width="1.5"/>
        <path d="M155 166L147 183M160 165V185M165 166L172 183M151 189Q160 193 169 189M151 198Q160 202 169 198" stroke="#d3b8b2" fill="none" stroke-width="1.5"/>
        ${[185,201,216].map(y=>`<circle cx="113" cy="${y}" r="4" fill="#fbd185" stroke="#9b6a35"/><circle cx="208" cy="${y}" r="4" fill="#fbd185" stroke="#9b6a35"/>`).join('')}
        <path d="M66 99H83M237 99H257M146 96Q160 88 174 96" stroke="#19171b" stroke-width="8" stroke-linecap="round"/>
        <rect x="78" y="77" width="72" height="52" rx="11" fill="#ffffff" fill-opacity=".035" stroke="#19171b" stroke-width="8"/>
        <rect x="170" y="77" width="72" height="52" rx="11" fill="#ffffff" fill-opacity=".035" stroke="#19171b" stroke-width="8"/>
        <path d="M86 86L99 82M178 86L191 82" stroke="#fff" opacity=".6" stroke-width="3" stroke-linecap="round"/>`;
    }
    if (name === 'gaga') {
        return `<defs><clipPath id="disco-suit"><path d="M91 162L125 157L160 174L196 157L232 162L221 219H101Z"/></clipPath></defs>
        <path d="M85 170L66 137L125 158L160 174L196 158L253 137L238 170L221 219H101Z" fill="#c7c9e4" stroke="#f7f3ff" stroke-width="2"/>
        <g clip-path="url(#disco-suit)">${facets()}</g>
        <path d="M100 188H223L219 202H104Z" fill="#222035" stroke="#fce3ff" stroke-width="2"/>
        <circle cx="160" cy="195" r="10" fill="#e7e4f9" stroke="#6d507c" stroke-width="2"/>
        <path d="M70 85L151 90L160 102L169 90L251 85L235 117L174 120L160 108L146 120L86 117Z" fill="#0f0e20" stroke="#e9e7ff" stroke-width="3"/>
        <path d="M81 91L136 96L116 112H90Z M180 96L239 91L229 112H196Z" fill="#9c7bdb" opacity=".9"/>
        <path d="M159 45Q119 8 87 21Q83 48 106 67L158 53Q198 78 230 49Q234 19 210 19L159 45Z" fill="#f9dfa3" stroke="#ba8b53" stroke-width="2.5"/>
        <rect x="148" y="38" width="25" height="20" rx="6" fill="#ffebbe" stroke="#ba8b53" stroke-width="2"/>`;
    }
    if (name === 'mercury') {
        return `<path d="M91 164L120 160H202L232 164V218H91Z" fill="#f4c42e" stroke="#a66b13" stroke-width="1.5"/>
        <path d="M122 162L144 184H178L201 162M160 162V218" fill="none" stroke="#fff4d2" stroke-width="5"/>
        ${[178,190,202].map(y=>`<path d="M101 ${y}H153 M167 ${y}H221" stroke="#f9e8bb" stroke-width="5"/><circle cx="151" cy="${y}" r="3" fill="#66452a"/><circle cx="169" cy="${y}" r="3" fill="#66452a"/>`).join('')}
        <path d="M93 211H229" stroke="#292323" stroke-width="9"/><rect x="152" y="206" width="17" height="11" rx="2" fill="#e2d9ab"/>
        <path d="M262 162L277 266" stroke="#c9c9c9" stroke-width="5" stroke-linecap="round"/>`;
    }
    if (name === 'stardust') {
        return `<path d="M91 164L112 158L142 173L168 162L198 157L232 164V218H91Z" fill="#48acd5" stroke="#b6e6ef" stroke-width="2"/>
        <path d="M93 166L141 217H175L115 158Z M177 166L216 218H231V203L196 158Z" fill="#f34462"/>
        <path d="M91 212H232" stroke="#eed4a2" stroke-width="7"/>
        <path d="M209 58L169 110L193 107L169 146L235 88L212 91L230 59Z" fill="#54d7f1" stroke="#171728" stroke-width="3"/>
        <path d="M201 58L161 110L185 107L161 146L227 88L204 91L222 59Z" fill="#ff4c65" stroke="#171728" stroke-width="2"/>
        <path d="M101 52L105 25L119 37L134 10L147 39L169 15L183 42L197 18L210 46L232 33L244 52Z" fill="#ff7449" stroke="#b64437" stroke-width="2"/>
        ${Array.from({length:20},(_,i)=>`<circle cx="${101+(i*37)%121}" cy="${170+(i*19)%39}" r="1.6" fill="#fff" opacity=".8"/>`).join('')}`;
    }
    return `<path d="M91 164L124 161L160 186L190 161L232 164V219H91Z" fill="#fff8e9" stroke="#c8c0b1" stroke-width="1.5"/>
    <path d="M124 163L160 185L143 205L111 168M190 163L160 185L177 205L204 168" fill="#e6dfd0" stroke="#c2baae" stroke-width="1.5"/>
    <path d="M155 179H165L168 200L160 211L152 200Z" fill="#282828"/>
    <circle cx="160" cy="214" r="3" fill="#b4ada0"/>`;
}

function modStage(time) {
    const colours = ['#ed2671','#ff6b16','#ffe2b4','#2448aa','#7f255e'];
    const rings = Array.from({length: 8}, (_,i) => {
        const rx = 620-i*65, ry = 490-i*52;
        return `<ellipse cx="640" cy="432" rx="${rx}" ry="${ry}" fill="${colours[i%colours.length]}"/>`;
    }).join('');
    const sides = [0,1].map(i=>`<g transform="translate(${i?1280:0} 0) scale(${i?-1:1} 1)">
      <path d="M0 130Q260 105 300 300Q325 453 175 455Q70 450 110 350Q139 284 192 331Q212 363 180 378" fill="none" stroke="#ff6b16" stroke-width="48"/>
      <path d="M0 550Q290 560 340 365Q365 239 225 222" fill="none" stroke="#2448aa" stroke-width="70"/>
      <path d="M0 600Q110 440 235 535Q285 584 390 619" fill="none" stroke="#ed2671" stroke-width="55"/>
      </g>`).join('');
    const sweep=40*Math.sin(time*1.4);
    return `<rect width="1280" height="720" fill="#390c31"/>
    ${rings}${sides}
    <path d="M130 0L${50+sweep} 580H${580+sweep}Z M1150 0L${700-sweep} 580H${1240-sweep}Z" fill="#ffe2b4" opacity=".13"/>
    <g font-family="DejaVu Serif, serif" font-weight="bold" text-anchor="middle">
      <text x="640" y="163" font-size="140" fill="#ff6b16" stroke="#ff6b16" stroke-width="15" transform="translate(4 6)">OBehave!</text>
      <text x="640" y="163" font-size="140" fill="#ffe2b4" stroke="#390c31" stroke-width="4">OBehave!</text>
      <rect x="478" y="187" width="324" height="55" rx="27" fill="#390c31" stroke="#ff6b16" stroke-width="3"/>
      <text x="640" y="225" font-size="31" fill="#ffe2b4">OBI POWERS</text>
    </g>
    <rect y="579" width="1280" height="141" fill="#5c164d"/>
    ${[0,1,2].map(i=>`<ellipse cx="640" cy="650" rx="${530-i*120}" ry="${83-i*22}" fill="${colours[i]}"/>`).join('')}`;
}

export function stageBackdrop(name, time) {
    if (name === 'powers') return modStage(time);
    const { title, subtitle, glow, accent, background } = wardrobe[name];
    const stars = Array.from({length: 32}, (_, i) => {
        const x = 58+(i*193+i*i*29)%1160, y=64+(i*89+i*i*43)%480;
        const opacity = .28+.25*(1+Math.sin(time*1.3+i*2.4));
        return `<path d="M${x-5} ${y}H${x+5}M${x} ${y-5}V${y+5}" stroke="${accent}" stroke-width="1.5" opacity="${opacity}"/>`;
    }).join('');
    return `<rect width="1280" height="720" fill="${background}"/>
    <ellipse cx="640" cy="460" rx="620" ry="470" fill="url(#spot)" opacity=".6"/>
    <path d="M150 0L45 605H595Z M1130 0L685 605H1235Z" fill="${glow}" opacity=".075"/>
    ${name==='gaga' ? `<circle cx="640" cy="296" r="208" fill="none" stroke="${glow}" stroke-width="4" opacity=".22"/>
      <circle cx="640" cy="296" r="179" fill="none" stroke="${accent}" stroke-width="2" stroke-dasharray="4 12" opacity=".4"/>` : ''}
    ${stars}
    <text x="640" y="200" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="${name==='gaga'?132:116}" font-weight="bold" letter-spacing="2"
      fill="none" stroke="${glow}" stroke-width="9" filter="url(#glow)">${title}</text>
    <text x="640" y="200" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="${name==='gaga'?132:116}" font-weight="bold" letter-spacing="2"
      fill="#17101f" stroke="${glow}" stroke-width="2.8">${title}</text>
    <text x="640" y="200" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="${name==='gaga'?132:116}" font-weight="bold" letter-spacing="2"
      fill="none" stroke="${accent}" stroke-width="1">${title}</text>
    ${subtitle ? `<text x="640" y="252" text-anchor="middle" font-family="DejaVu Sans, sans-serif" letter-spacing="9" font-size="24" fill="${accent}">${subtitle}</text>` : ''}
    <path d="M0 580H1280" stroke="${glow}" stroke-width="2" opacity=".3"/>
    <ellipse cx="640" cy="640" rx="510" ry="75" fill="${glow}" opacity=".1" filter="url(#glow)"/>`;
}
