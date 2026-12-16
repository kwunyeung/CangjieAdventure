// Optional refresh of the Kai and Ming subsets. See signboard.py for the original lettering.
import {execFileSync} from 'node:child_process'
import {codes} from '../public/codes.js'
import {pieces,roots} from '../public/content.js'
import {cues,extras,families} from '../public/academy.js'

const parts=Object.values({...pieces,...extras}).map(([,a,b])=>a+b)
const forms=families.map(([a,b])=>a+b)
const chars=[...new Set([...Object.keys(codes),roots,...parts,...Object.values(cues),...forms].join('').replaceAll(' ',''))].join('')
const fonts=['LXGWWenKaiTC-Medium.ttf','NotoSerifCJKhk-Black.otf']
for(const [i,name] of ['kai','ming'].entries()){
  execFileSync('pyftsubset',[process.argv[i+2]||fonts[i], '--text='+chars,'--flavor=woff2',
    '--no-hinting','--no-ignore-missing-unicodes','--layout-features=','--name-IDs=0,1,2,3,4,5,6,13,14',
    '--output-file=public/'+name+'.woff2'],{stdio:'inherit'})
}
