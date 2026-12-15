// 小晴 is a single articulated portrait, also used at the hall entrance.
function eye(x,y,side){
  return `<g transform="translate(${x} ${y})">
    <g class="sunnyEye">
      <ellipse rx="17" ry="21" fill="#fff"/>
      <ellipse cx="3" cy="-1" rx="13" ry="19" fill="url(#jadeIris)" stroke="#302241" stroke-width="2"/>
      <path d="M-7 8Q3 18 13 8Q10 18 3 18T-7 8" fill="#94fff0"/>
      <ellipse cx="3" cy="-4" rx="7" ry="12" fill="#221735"/>
      <circle cx="8" cy="-10" r="5" fill="white"/>
      <circle cx="-4" cy="5" r="2.8" fill="#e5fff9"/>
      <g transform="scale(${side} 1)">
        <path d="M-16 -4Q-17 -21 3 -21Q13 -21 21 -27L18 -20L25 -21L18 -13L18 6Q12 -22 -5 -14Q-12 -13 -16 -4" fill="#211434"/>
        <path d="M10 17Q14 15 16 11" stroke="#6e3341" stroke-width="2.5"/>
      </g>
    </g>
    <path d="M-16 -29Q-3 -38 12 -32" stroke="#502943" stroke-width="3.5"/>
  </g>`
}
function sparkle(x,y,r){
  return `<path transform="translate(${x} ${y}) scale(${r/10})" fill="#fff8a8" stroke="#f99536" stroke-width="1.6" d="M0 -13Q2 -2 10 0Q2 2 0 13Q-2 2 -10 0Q-2 -2 0 -13"/>`
}
export function sunny(){
  return `<svg class="sunny" viewBox="0 0 272 282" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round" fill="none">
    <defs>
      <linearGradient id="jadeIris" x2="0" y2="1">
        <stop stop-color="#1d1639"/><stop offset=".53" stop-color="#155779"/><stop offset="1" stop-color="#16d0c0"/>
      </linearGradient>
      <linearGradient id="violetInk" x2=".38" y2="1">
        <stop stop-color="#75458a"/><stop offset=".3" stop-color="#452754"/><stop offset="1" stop-color="#251b42"/>
      </linearGradient>
      <linearGradient id="silk" x2="0" y2="1">
        <stop stop-color="#6affd9"/><stop offset="1" stop-color="#07828d"/>
      </linearGradient>
      <linearGradient id="coral" x2=".22" y2="1">
        <stop stop-color="#ff9773"/><stop offset=".46" stop-color="#ff5261"/><stop offset="1" stop-color="#bd265a"/>
      </linearGradient>
    </defs>
    <g stroke="#201633" stroke-width="5">
      <g class="sunnyTail">
        <path fill="url(#violetInk)" d="M89 43C53 1 14 33 18 89C21 131 47 158 7 178Q22 190 40 177Q38 201 18 211C77 229 114 177 97 95Z"/>
        <path fill="#8c5ca4" stroke="none" d="M65 34Q19 29 27 96C31 61 36 46 65 34M30 110Q55 161 27 174Q66 165 30 110"/>
        <path fill="url(#coral)" d="M63 71Q38 77 26 52L8 43L36 39L23 13Q59 10 71 44L90 23L83 65L56 98L40 87Z"/>
        <path fill="#ffcf63" d="M44 42Q34 60 61 72L75 58L58 41Z"/>
      </g>
      <path fill="url(#violetInk)" d="M54 145C17 70 77 12 139 22C208 24 220 89 205 150L215 173L190 168L193 183Q112 212 54 145Z"/>
      <path fill="#ffce99" d="M108 158L102 195L131 215L157 184L152 160Z"/>
      <path fill="url(#silk)" d="M24 277Q28 208 69 192L101 181L130 207L155 180L192 193Q221 204 231 277Z"/>
      <path fill="#0b526c" stroke="none" d="M36 271L64 228L72 272L76 251L96 272H136L161 254L162 273L183 227L217 272Z"/>
      <path fill="#fff4d6" d="M93 173L142 205L160 172L180 192L129 244L75 193Z"/>
      <path fill="url(#coral)" d="M34 275L48 215Q35 232 30 251Q18 210 71 185L93 179L133 212L167 178Q202 178 210 214L179 223L151 270L141 275L163 210L128 234L78 205L93 275H67L57 240L53 275Z"/>
      <path stroke="#ffd772" stroke-width="5" d="M37 219Q46 198 76 193L126 226L172 192M82 263L70 219"/>
      <path fill="#ffce43" d="M130 213L136 224L150 226L140 235L142 247L130 241L118 247L120 235L110 226L124 224Z"/>
      <path fill="#fff9b8" stroke="none" d="M130 219L133 227L141 229L133 230L129 237L128 230L118 228L127 226Z"/>
      <path stroke="#ffed9d" d="M106 261H144"/>
      <circle cx="124" cy="261" r="4.5" fill="#ffb930" stroke-width="3"/>
      <path fill="#ffbb8e" d="M77 126Q46 109 49 139Q54 159 77 152"/>
      <path fill="#ffe0b3" d="M67 128Q60 49 145 57Q202 63 201 129C203 164 176 184 136 186Q80 183 67 128Z"/>
      <path fill="#f69771" opacity=".56" stroke="none" d="M69 136L83 156L80 116L109 104L110 87L126 91L143 72L183 100L196 130L199 87L130 40L66 92Z"/>
      <path fill="#ff9c87" stroke="none" d="M79 151a14 7 0 1 1 28 0a14 7 0 1 1-28 0M171 148a11 6 0 1 1 22 0a11 6 0 1 1-22 0"/>
    </g>
    ${eye(105,126,-1)}${eye(170,122,1)}
    <path stroke="#ce6e58" stroke-width="2.5" d="M139 139l3 1"/>
    <g transform="translate(141 155) rotate(-4)">
      <g class="sunnySmile">
        <path fill="#8d2542" stroke="#50213a" stroke-width="3" d="M-14 -1Q0 5 14 -1Q11 14 0 15Q-11 14 -14 -1Z"/>
        <path fill="#ff8b84" d="M-8 8Q-2 2 8 9Q1 18 -8 8"/>
      </g>
    </g>
    <g stroke="#201633" stroke-width="4.5">
      <path fill="url(#violetInk)" d="M55 110Q32 40 106 24Q109 14 92 7Q117 2 127 20C179 15 216 51 208 112Q196 83 180 79L186 95Q162 90 146 65L129 90L127 74Q111 97 88 103L97 82Q67 108 84 161Q52 147 55 110Z"/>
      <path stroke="#9d6bab" stroke-width="5" d="M73 61Q92 35 126 35M140 34L154 37M38 54L50 57"/>
      <path fill="#c784b5" stroke="none" d="M69 72L83 58L80 66L98 55L91 66L72 77ZM174 46L199 67L190 68L176 56L182 66Z"/>
      <path fill="#efb6bc" stroke="none" d="M89 46L98 39L111 38L99 43ZM165 38L174 41L169 45Z"/>
      <path fill="#ffce4c" stroke-width="3" d="M71 63L77 71L88 67L85 79L97 84L86 90L89 101L77 98L70 109L65 98L53 102L56 91L44 86L56 79L53 68L64 71Z"/>
      <circle cx="71" cy="85" r="11.5" fill="#ff7c52" stroke-width="3"/>
      <circle cx="68" cy="82" r="4" fill="#fff7b6" stroke="none"/>
      <path stroke="#6bf1cd" stroke-width="5" d="M192 77L207 67M197 86L210 78"/>
      <circle cx="62" cy="152" r="7" fill="#ffdd72" stroke-width="3"/>
    </g>
    <g class="sunnyBrush" stroke="#201633" stroke-width="4.5">
      <path d="M192 272L231 126L244 128L204 275Z" fill="#fcaf43"/>
      <path d="M228 128C214 99 248 100 251 67C274 101 257 122 246 132Z" fill="#fff4d2"/>
      <path d="M225 109Q250 87 250 67Q269 92 258 113L245 108L241 116L235 108Z" fill="#332043" stroke-width="3"/>
      <path d="M222 137L226 120L250 127L245 144Z" fill="#32dccc"/>
      <path d="M183 205Q177 194 187 184L203 170Q213 168 215 178Q239 172 240 189Q246 199 234 208Q234 217 213 222L200 234Z" fill="#ffdaab"/>
      <path d="M213 178L205 189M213 191L239 195M218 203L232 207" stroke="#ba584c" stroke-width="3"/>
      <path d="M159 231L183 198L220 225L198 259Z" fill="#fff2c8"/>
      <path d="M134 275L172 217L222 248L211 275Z" fill="url(#silk)"/>
      <path d="M172 232L207 254" stroke="#ffe07c" stroke-width="6"/>
    </g>
    ${sparkle(235,48,11)}${sparkle(258,32,6)}${sparkle(26,131,8)}
  </svg>`
}
