"""Original lettering for the practice cards, based on the five shop-sign sketches.

Draw each stroke within a 100 by 100 square, with y increasing downwards.
The checked-in WOFF2 keeps fontTools out of the game and the normal build.
"""
from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.areaPen import AreaPen
from fontTools.pens.reverseContourPen import ReverseContourPen
from fontTools.svgLib.path import parse_path
from fontTools.misc.transform import Transform

def compose(strokes, x=0, y=0, w=100, h=100):
    box = Transform(w/100, 0, 0, h/100, x, y)
    return [(s, box) for s in strokes]

person=[
 'M43 3 L66 11 60 16 Q45 44 10 60 L8 57 Q32 32 43 3Z',
 'M30 39 L45 27 55 34 52 39 54 89 47 98 33 91 35 50 Z'
]
tree=[
 'M3 31 L15 32 76 24 85 18 96 30 93 36 46 39 13 46Z',
 'M37 4 L60 8 57 15 57 77 59 87 50 98 37 91 40 77 41 13 Z',
 'M36 35 L51 41 Q37 73 2 83 L1 80 Q27 57 36 35Z',
 'M54 39 L60 36 Q73 55 98 66 L83 81 Q68 74 54 39Z'
]
leftTree=tree[:2]+[
 'M35 36 L53 43 Q32 74 3 82 L2 78 Q25 57 35 36Z',
 'M52 43 Q70 45 81 55 L74 69 68 69 51 50Z'
]
sun=[
 'M13 11 L32 17 32 85 25 96 16 88 17 34 Z',
 'M22 16 L68 10 75 5 90 16 86 23 86 87 77 96 67 89 68 23 23 29Z',
 'M27 44 L56 39 67 48 64 53 27 57Z',
 'M25 74 L73 69 77 82 25 87Z'
]
moon=[
 'M23 8 L41 14 39 46 Q36 81 5 96 L3 93 Q23 66 23 38Z',
 'M34 14 L67 9 76 4 92 15 87 22 88 82 Q87 93 71 99 L51 81 52 79 69 80 69 22 35 26Z',
 'M34 36 L58 31 69 39 65 44 34 49Z',
 'M31 57 L58 52 68 61 64 65 31 70Z'
]
grain=[
 'M9 21 Q53 13 72 2 L90 14 86 18 Q59 23 9 25Z',
 'M2 38 L13 38 77 32 86 27 96 38 93 42 47 44 10 51Z',
 'M38 20 L59 18 56 28 58 89 48 98 38 92 41 83 41 25Z',
 'M36 43 L51 46 Q34 72 3 80 L2 77 Q24 61 36 43Z',
 'M53 43 L60 41 Q73 56 99 64 L85 78 Q65 69 53 43Z'
]
stream=[
 'M17 6 Q45 8 59 22 L47 36 40 35 28 18 15 9Z',
 'M4 32 Q26 31 43 41 L34 55 27 55 4 35Z',
 'M5 75 L17 76 Q36 64 65 41 L67 45 32 92 32 97 21 98Z'
]
alley=[
 'M8 18 L68 13 80 8 92 16 90 20 16 27Z',
 'M22 2 L41 5 39 12 40 38 25 38 25 12Z',
 'M59 3 L78 5 75 10 72 35 58 39 60 11Z',
 'M1 35 L14 36 80 31 88 26 98 35 95 40 53 42 8 46Z',
 'M24 41 L42 42 Q24 62 1 65 L1 62 Q16 52 24 41Z',
 'M57 41 L66 38 Q79 49 99 54 L87 66 Q72 62 57 41Z',
 'M31 52 L57 50 62 47 73 55 69 70 56 71 58 59 32 61Z',
 'M28 68 L60 65 69 68 66 73 32 76Z',
 'M19 61 L36 57 35 80 Q34 85 46 85 L66 84 Q74 84 79 67 L82 67 83 78 90 87 Q87 96 67 96 L36 96 Q19 96 19 84Z'
]
# Draw a separate pair of reaching strokes for the bottom of 香.
aroma=grain[:3]+[
 'M35 42 L49 49 Q28 84 1 86 L2 82 Q22 65 35 42Z',
 'M53 42 L61 40 Q74 56 99 64 L87 84 Q67 75 53 42Z'
]
draw={
 '亻':compose(person,14,0,76,100),'木':compose(tree),'日':compose(sun,5,0,90,100),'月':compose(moon),
 '氵':compose(stream,21,0,74,100),'巷':compose(alley),'禾':compose(grain),
 '休':compose(person,-4,0,65,100)+compose(tree,29,0,71,100),
 '明':compose(sun,-2,7,47,80)+compose(moon,35,0,65,100),
 '林':compose(leftTree,1,1,46,99)+compose(tree,43,0,57,100),
 '香':compose(aroma,0,0,100,59)+compose(sun,12,48,75,52),
 '港':compose(stream,-1,0,43,100)+compose(alley,27,1,72,99),
}

# Reuse complete shapes inside compounds while keeping the same brush angles.
def fit(char, x, y, w, h):
    box = Transform(w/100, 0, 0, h/100, x, y)
    return [(path, box.transform(t)) for path,t in draw[char]]

def strokes(*paths):
    return compose(paths)

def bar(x, y, end, weight=12, rise=4):
    """Left and right ends of a horizontal, measured along its centre."""
    return f'M{x} {y-weight*.5} l{weight*.65} 1 L{end-weight*.85} {y-weight*.31-rise} l{weight*.42} {-weight*.4} L{end} {y-rise} l-2 {weight*.38} L{x+weight*.57} {y+weight*.57}Z'

def stem(x, y, end, width=15):
    d = width/2
    return f'M{x-d-2} {y} l{width+3} 3 -2 5 L{x+d} {end-6} l{-d+2} 6 {-d-1} -4 L{x-d+1} {y+8}Z'

def hook(x,y,end,width=15):
    d=width/2
    return f'M{x-d-2} {y} l{width+3} 4 -2 6 L{x+d} {end-15} q0 11 {-d-5} 15 l-15 -16 1 -2 12 2 L{x-d} {y+9}Z'

dot='M39 0 Q55 2 63 11 L55 24 50 23 37 4Z'
slash='M66 4 L85 14 78 20 Q60 68 12 96 L9 93 Q49 56 66 4Z'
sweep='M49 39 L56 34 Q69 62 99 77 L82 94 Q65 82 49 39Z'
# Full-height roots, marks and strokes
draw['一']=strokes(bar(2,55,98,18,8))
draw['丨']=strokes(stem(50,4,98,18))
draw['亅']=strokes(hook(51,3,98,18))
draw['丶']=compose([dot],-34,23,170,215)
draw['丿']=strokes(slash)
draw['十']=strokes(bar(3,45,98,16,8),stem(50,3,98,18))
draw['千']=strokes(grain[0],bar(3,46,97,15,7),stem(50,22,98,17))
draw['丁']=strokes(bar(3,24,97,17,7),hook(54,18,97,17))
draw['干']=strokes(bar(13,18,84,14),bar(3,51,97,15),stem(50,14,98,16))
draw['土']=strokes(bar(12,41,85,15),stem(50,5,90,17),bar(3,88,97,16))
draw['工']=strokes(bar(11,22,86,16),stem(50,19,86,18),bar(3,85,98,17))
draw['上']=strokes(stem(43,4,91,17),bar(43,43,82,15),bar(3,88,97,16))
draw['王']=strokes(bar(8,18,89,14),bar(15,52,82,14),stem(49,16,83,16),bar(3,87,97,15))
draw['主']=compose([dot],0,0,100,83)+fit('王',0,15,100,85)
draw['生']=strokes('M22 9 L39 17 Q27 43 5 53 L3 50 Q16 31 22 9Z',
    bar(24,31,90,13),bar(16,60,84,13),stem(53,2,88,15),bar(3,89,98,15))
draw['卜']=strokes(stem(42,3,98,18),'M48 32 Q69 34 86 51 L73 67 68 65 46 39Z')
draw['川']=strokes('M12 11 L30 16 28 47 Q29 80 6 97 L3 94 Q14 75 13 49Z',
    stem(49,15,83,15),stem(83,3,98,17))
draw['人']=strokes('M42 4 L63 10 57 20 Q54 71 4 94 L1 90 Q43 54 42 4Z',
    'M54 27 Q65 59 99 78 L82 95 Q59 76 49 35Z')
draw['大']=strokes(bar(5,39,94,15,7),
    'M41 3 L62 7 59 19 Q57 74 3 96 L1 92 Q44 60 41 3Z',sweep)
draw['太']=fit('大',0,0,100,94)+compose([dot],3,69,98,108)
draw['八']=strokes('M23 25 L42 34 Q32 70 3 87 L1 84 Q20 53 23 25Z',
    'M54 14 L70 10 Q74 48 99 70 L84 89 Q62 60 54 14Z')
draw['乂']=strokes(slash,'M12 17 L32 14 Q54 60 96 78 L78 95 Q40 70 12 17Z')
draw['火']=strokes('M12 26 Q27 37 28 52 L14 58 12 53 8 27Z',
    'M76 17 L93 31 Q79 46 60 53 L58 49Z')+fit('人',1,0,98,102)
draw['灬']=strokes('M17 34 L21 37 Q23 65 10 77 L1 64 Q12 52 17 34Z',
    'M33 37 Q47 48 46 68 L32 74 30 39Z','M55 35 Q68 43 73 64 L60 72 51 38Z',
    'M78 32 Q95 43 99 61 L86 71 74 35Z')
draw['戈']=strokes(bar(3,41,93,13,12),'M32 3 L51 7 Q50 58 80 76 L91 55 94 56 92 80 98 89 88 97 Q43 88 32 3Z',
    'M66 33 L82 44 Q54 80 5 92 L3 88 Q41 71 66 33Z')+compose([dot],38,2,66,76)
draw['弓']=strokes('M13 11 L65 7 74 3 87 14 82 21 78 44 61 46 65 19 21 25Z',
    'M16 30 L33 36 69 31 76 42 33 46 30 56 68 52 77 47 91 58 87 65 Q86 95 61 99 L40 82 42 80 62 82 Q68 82 69 65 L27 70 19 74 9 65 15 54Z')
draw['水']=strokes(hook(49,3,99,16),
    'M2 35 L24 32 30 27 43 39 Q31 73 3 83 L2 79 Q19 61 22 45 L10 50Z',
    'M78 13 L94 27 Q79 41 61 46 L58 42Z','M54 29 Q69 57 99 69 L85 86 Q64 74 50 38Z')
draw['小']=strokes(hook(50,4,98,17),'M19 31 L36 42 Q25 68 3 78 L1 75 Q17 51 19 31Z',
    'M67 29 Q89 40 98 62 L85 74 80 73 Q75 52 64 32Z')
draw['少']=strokes('M38 3 L56 6 54 50 46 60 29 47 30 45 40 46Z',
    'M17 17 L33 26 Q20 46 5 51 L3 48 Q14 31 17 17Z',
    'M64 14 Q82 19 97 34 L86 46 62 18Z',
    'M67 39 L84 51 Q55 91 5 98 L3 94 Q48 76 67 39Z')


# Enclosures have separate side strokes so their counters stay clear at phone size.
def frame(l=8,r=92,t=10,b=92,w=13):
    return [f'M{l} {t} l{w} 5 1 {b-t-11} -6 7 {-w+7} -6Z',
       f'M{l+6} {t+5} L{r-13} {t} l5 -4 10 9 -3 6 L{r-2} {b-4} l{-w+5} 6 -6 -6 L{r-w-1} {t+w-1} {l+8} {t+w+4}Z',
       f'M{l+6} {b-w} L{r-6} {b-w-3} l0 {w-2} L{l+7} {b-1}Z']

draw['口']=strokes(*frame(8,92,17,87,16))
draw['囗']=strokes(*frame(4,96,8,95,12))
draw['冂']=strokes(*frame(5,95,10,96,14)[:2])
draw['中']=strokes(*frame(4,96,20,69,15),stem(50,2,98,16))
draw['田']=strokes(*frame(5,95,10,93,14),stem(50,17,82,13),bar(14,51,87,11))
draw['曰']=compose(sun,-10,11,118,77)
draw['目']=strokes(*frame(15,86,9,95,14),bar(24,39,71,11),bar(24,62,71,11))
draw['白']=fit('日',-8,12,116,88)+strokes('M40 1 L60 8 32 32 23 28Z')
draw['昌']=fit('日',6,-1,88,50)+fit('曰',2,38,96,66)
draw['早']=fit('日',-1,0,102,57)+fit('十',0,47,100,53)
draw['車']=strokes(bar(6,19,93,11),*frame(14,85,26,66,10),bar(23,47,77,9),bar(2,79,98,12),stem(51,2,98,13))
draw['東']=strokes(bar(5,21,95,12),*frame(15,84,27,61,10),bar(22,45,79,8),stem(50,3,98,13),
    'M34 58 L48 60 Q31 86 2 93 L1 90 Q21 76 34 58Z',
    'M54 57 Q73 72 99 76 L87 92 Q63 82 51 59Z')
draw['重']=compose([grain[0]],4,-1,92,68)+strokes(
    bar(3,25,97,10),*frame(16,85,29,61,9),bar(21,46,81,8),stem(50,10,92,13),
    bar(12,74,88,10),bar(3,92,98,12))
draw['凵']=strokes(stem(15,17,91,15),stem(85,12,90,16),bar(8,82,87,14))
draw['山']=strokes(stem(14,32,90,15),stem(50,3,83,17),stem(87,26,88,16),bar(8,82,89,15))
draw['出']=fit('凵',5,7,89,49)+fit('凵',0,47,100,58)+strokes(stem(50,2,93,15))
draw['廿']=strokes(bar(2,37,98,14),stem(27,9,91,15),stem(74,4,89,16),bar(24,81,82,15))
draw['艹']=strokes(bar(3,50,98,15,6),stem(30,21,75,15),stem(71,18,73,15))
draw['亠']=compose([dot],-3,18,100,130)+strokes(bar(4,63,97,17,6))
draw['宀']=compose([dot],0,17,95,100)+strokes(
    'M14 33 L21 41 74 36 82 31 99 46 75 69 72 66 74 50 21 55 Q19 69 10 75 L1 62 Q12 49 14 33Z')
draw['己']=strokes('M10 13 L63 8 72 3 88 15 82 23 77 55 61 57 65 22 19 28Z',
    'M9 38 L25 43 73 38 69 52 27 56 27 73 Q27 81 40 80 L64 78 Q76 78 83 55 L87 56 87 75 96 84 Q91 96 64 96 L30 96 Q11 96 11 80Z')
draw['巳']=fit('己',0,0,100,100)+strokes('M9 12 L26 16 27 48 10 49Z')
draw['尸']=strokes('M19 8 L35 14 70 9 79 4 92 15 87 22 85 54 70 56 71 23 36 27 34 52 Q31 84 4 97 L2 94 Q20 70 20 40Z',bar(30,47,81,14))
draw['亡']=fit('亠',0,-12,100,82)+strokes('M17 40 L35 39 34 76 70 71 81 64 95 77 92 85 33 91 26 96 12 84 19 74Z')
draw['心']=strokes('M11 35 L16 35 Q26 61 9 79 L1 64 Q11 51 11 35Z',
    'M23 29 L43 35 40 65 Q39 77 51 77 L59 76 Q67 75 74 52 L78 53 78 72 86 83 Q81 94 58 94 L41 94 Q25 94 25 76Z',
    'M37 6 Q57 8 68 23 L57 37 52 35 34 10Z',
    'M75 24 Q93 32 99 51 L88 62 84 59 71 27Z')
draw['忄']=strokes('M29 30 L34 30 Q41 47 29 61 L21 50Z',stem(48,4,98,14),
    'M55 24 Q71 27 78 40 L69 51 55 33Z')
draw['手']=strokes(grain[0],bar(11,39,86,12),bar(1,63,99,13),hook(52,20,99,15))
draw['扌']=strokes(bar(23,34,75,13),hook(49,3,97,14),
    'M19 59 L80 42 80 47 26 77Z')
draw['寸']=strokes(bar(3,36,97,16),hook(65,4,99,16),'M13 46 Q33 48 46 63 L33 76 29 73 11 49Z')
draw['女']=strokes('M41 3 L59 10 50 20 33 52 Q72 61 95 82 L83 97 Q54 71 12 60 L14 55Z',
    'M67 26 L84 31 Q73 89 4 97 L3 93 Q57 76 67 26Z',bar(2,40,98,13,6))
draw['子']=strokes('M10 13 L68 7 75 3 90 17 51 44 44 39 59 22 18 28Z',
    'M33 31 Q63 36 63 70 Q64 91 49 99 L25 80 27 78 Q48 87 47 70 Q47 46 30 34Z',bar(3,55,97,14,6))
draw['化']=compose(person,-3,1,65,100)+strokes(
    'M42 5 L62 11 59 68 Q58 80 67 79 L73 78 Q81 78 87 53 L91 54 91 75 98 82 Q94 95 72 95 L60 95 Q43 95 43 77Z',
    'M82 13 L97 28 Q79 47 35 60 L33 56 Q65 37 82 13Z')
draw['竹']=strokes('M15 4 L32 11 Q21 40 2 53 L1 49 Q12 27 15 4Z',
    bar(15,33,48,13),stem(29,28,95,13),
    'M58 3 L76 10 Q62 39 44 51 L42 47 Q55 26 58 3Z',bar(56,31,99,13),hook(76,27,98,14))

# Denser structures use lighter crossbars.
draw['金']=strokes('M41 2 L59 7 56 12 Q38 39 2 47 L1 44 Q28 28 41 2Z',
    'M51 9 Q69 24 99 28 L88 44 Q64 35 47 16Z',
    bar(25,42,76,10),bar(13,60,87,11),stem(50,38,91,13),
    'M17 67 L23 63 39 74 30 83Z','M71 59 L85 68 62 83 60 80Z',bar(4,91,96,13))
draw['言']=compose([dot],1,0,94,72)+strokes(bar(2,25,98,11),bar(15,41,85,9),bar(15,56,85,9),*frame(15,85,61,96,11))
draw['吾']=strokes(bar(10,12,89,11),'M34 10 L48 12 36 54 23 55Z',
    'M13 28 L64 24 71 20 82 29 77 53 63 52 66 34 19 38Z',bar(3,53,98,11),*frame(15,87,60,96,12))
draw['共']=compose(alley[:4],0,0,100,136)+strokes(
    'M29 60 L45 70 Q26 90 4 96 L2 94Z','M62 58 Q88 67 96 85 L83 96 57 63Z')
draw['至']=strokes(bar(6,15,94,13), 'M35 16 L51 21 33 39 71 35 77 42 21 55 11 43 20 39Z',
    'M59 25 Q77 26 90 41 L80 52 55 28Z',stem(49,45,88,14),bar(14,66,86,12),bar(3,90,97,14))
# Keep the full top edge of the roof, but leave room underneath for 至.
draw['屋']=strokes('M14 5 L28 10 74 6 83 2 95 11 91 31 79 33 79 16 29 19 27 48 Q25 82 3 97 L1 94 Q16 65 14 5Z',bar(21,32,87,9))+fit('至',23,31,77,69)
draw['公']=fit('八',0,-6,100,65)+strokes('M41 37 L58 48 33 78 75 71 80 79 24 95 10 80 20 75Z',
    'M62 57 Q85 60 96 84 L82 96 59 60Z')
draw['同']=fit('冂',0,-1,100,102)+strokes(bar(22,35,76,10),*frame(26,74,43,80,10))
draw['辶']=strokes('M7 11 Q24 12 35 24 L24 36 5 15Z','M3 43 L25 38 35 46 25 56 32 64 17 81 10 78 19 65 14 56 19 49 8 53Z',
    'M2 83 L15 73 Q38 73 56 78 L99 77 86 94 58 93 Q36 89 20 84 L8 96Z')


# Paired and stacked characters
side = {
    '亻': compose(person,-4,0,61,100),
    '氵': compose(stream,-1,0,46,100),
    '忄': fit('忄',-12,0,62,100),
    '扌': fit('扌',-10,0,60,100),
}
for char, left, right in (
    ('沐','氵','木'), ('汁','氵','十'), ('江','氵','工'),
    ('怕','忄','白'), ('忙','忄','亡'), ('打','扌','丁'),
    ('扣','扌','口'), ('拍','扌','白'), ('仙','亻','山')
):
    draw[char]=side[left]+fit(right,33,4,67,94)

for char, left, right, split in (
    ('朋','月','月',49), ('肚','月','土',47), ('吐','口','土',42),
    ('如','女','口',51), ('和','禾','口',54), ('針','金','十',48),
    ('好','女','子',48), ('計','言','十',47), ('語','言','吾',40),
    ('討','言','寸',42), ('記','言','己',43)
):
    draw[char]=fit(left,0,2,split,97)+fit(right,split,0,100-split,100)

draw['相']=compose(leftTree,0,0,55,100)+fit('目',39,4,64,94)
draw['品']=fit('口',24,-5,52,57)+fit('口',-2,39,52,64)+fit('口',48,35,54,68)
draw['森']=fit('木',15,0,69,50)+fit('木',0,44,49,55)+fit('木',49,40,51,59)
draw['炎']=fit('火',10,1,80,50)+fit('火',0,43,100,57)
draw['圭']=fit('土',7,0,86,48)+fit('土',0,46,100,54)
draw['杏']=fit('木',0,-1,100,58)+fit('口',12,45,76,59)
draw['安']=fit('宀',0,-8,100,65)+fit('女',1,27,98,73)
draw['字']=fit('宀',0,-8,100,63)+fit('子',10,31,80,69)
draw['尖']=fit('小',5,0,89,49)+fit('大',0,39,100,61)
draw['想']=fit('相',2,0,96,60)+fit('心',2,57,96,43)
draw['茶']=fit('艹',0,-9,100,55)+fit('人',0,19,100,46)+fit('木',3,42,94,58)
for char,lower in [('苗','田'),('草','早'),('花','化')]:
    draw[char]=fit('艹',0,-9,100,55)+fit(lower,5,27,90,73)
for char,inside in [('回','口'),('困','木'),('因','大'),('囚','人')]:
    draw[char]=draw['囗']+fit(inside,19,21,62,58)

draw['門']=strokes(stem(11,6,99,13), 'M10 10 L34 7 40 3 49 10 46 46 34 48 35 16 13 21Z',
    bar(13,29,39,8,2),bar(12,46,43,9,3),
    stem(59,5,49,11),'M57 10 L81 6 87 2 98 12 94 19 95 82 Q95 94 81 99 L67 84 68 82 81 83 81 15 57 20Z',
    bar(58,29,86,8,2),bar(56,46,87,9,3))
for char,inside in [('問','口'),('間','日'),('閃','人')]:
    draw[char]=draw['門']+fit(inside,23,49,51,46)



# Characters with crowded counters and long tails
draw['鳥']=strokes(
    'M42 0 L58 4 43 15 31 14Z',
    'M17 8 L29 12 66 9 73 5 84 13 81 19 80 44 68 46 68 17 30 20 30 69 18 73Z',
    bar(23,29,69,7,2),bar(24,42,76,8,2),bar(21,54,95,8,3),
    'M20 62 L78 59 85 55 96 64 92 70 Q91 97 71 99 L59 88 59 86 74 87 Q79 85 79 68 L21 71Z'
)+fit('灬',0,55,71,54)
draw['齊']=compose([dot],7,0,80,51)+strokes(
    bar(4,19,97,9,3),
    # The three groups above the two short horizontals.
    'M5 29 L26 27 31 24 40 30 36 47 Q35 53 25 56 L19 48 25 48 28 34 24 34 Q20 53 2 59 L1 56 Q11 46 12 36 L9 37Z',
    'M38 21 L43 19 51 26 58 17 66 23 55 33 55 48 Q54 56 44 56 L35 46 44 47 44 33Z',
    'M83 19 L94 26 72 33 73 45 82 42 83 46 65 56 60 49 62 28Z',
    'M76 29 L85 27 Q88 39 99 43 L91 54 Q80 48 76 29Z',
    'M20 55 L34 58 32 72 Q29 96 4 98 L3 96 Q21 83 20 55Z',
    stem(71,53,98,12),bar(25,65,73,8,2),bar(25,82,73,9,2))
leftHard=[
    bar(1,14,97,10),stem(30,2,29,15),stem(68,1,29,15),
    *frame(9,91,30,53,11),bar(7,63,91,8,2),bar(2,75,95,8,2),
    'M39 31 L57 30 55 68 Q49 94 1 99 L0 96 Q41 85 39 64Z',
    'M54 77 Q77 76 91 90 L79 99 51 80Z']
birdSide=[
    'M21 1 L40 8 Q26 30 0 45 L0 40 Q15 19 21 1Z',stem(19,25,99,16),
    'M48 2 Q74 4 77 17 L59 23 44 6Z',
    bar(19,24,96,11),stem(55,21,88,16),bar(21,46,91,10),
    bar(20,67,91,10),bar(19,89,99,12)]
draw['難']=compose(leftHard,1,1,49,98)+compose(birdSide,46,1,54,98)

# Extra practice targets from the training hall
draw['北']=strokes(
    stem(36,8,95,15),bar(2,42,40,15),'M1 77 L50 57 49 63 11 93Z',
    'M52 5 L71 10 68 21 68 74 Q68 82 78 79 L85 58 89 59 90 76 98 84 Q94 94 74 94 L65 94 Q53 94 53 81Z',
    'M86 19 L99 36 62 53 61 49Z')
draw['角']=strokes(
    'M30 1 L47 6 Q28 32 3 38 L2 35 Q20 20 30 1Z',
    'M30 12 L58 9 64 5 77 16 49 36 41 34 53 20 28 22Z',
    'M18 30 L33 34 32 61 Q30 89 3 98 L2 95 Q20 76 18 30Z',
    'M22 33 L72 28 79 23 92 33 89 40 90 86 Q89 96 76 99 L57 85 59 83 75 85 75 38 28 43Z',
    bar(29,54,79,10,3),bar(24,74,79,10,2),stem(52,33,74,12))
draw['光']=strokes(stem(50,3,52,15),
    'M9 15 Q25 18 35 35 L22 43 7 18Z', 'M77 9 L94 21 64 40 61 37Z',bar(4,51,96,13),
    'M30 50 L45 52 Q42 89 2 98 L1 95 Q30 76 30 50Z',
    'M55 49 L70 48 69 78 Q70 83 80 81 L87 60 90 60 92 77 98 84 Q95 96 72 96 Q54 96 54 83Z')
draw['之']=compose([dot],2,1,105,97)+strokes(
    'M10 30 L65 25 73 19 90 33 81 38 Q55 63 18 76 L16 73 Q45 54 58 39 L19 45Z',
    'M2 79 L21 68 Q54 81 99 74 L84 95 Q48 94 23 79 L12 96Z')
draw['星']=fit('日',2,-1,96,49)+fit('生',0,43,100,57)
draw['夜']=fit('亠',0,-10,100,60)+strokes(
    'M24 26 L37 32 Q22 59 2 64 L1 61 Q16 45 24 26Z',
    stem(24,49,99,12),
    'M53 24 L68 31 Q53 55 32 62 L31 59 Q45 44 53 24Z',
    'M56 39 L77 36 83 31 95 41 89 46 Q72 87 32 99 L31 96 Q62 75 73 46 L54 49Z',
    'M55 49 L68 55 60 64 50 53Z','M42 52 Q60 76 99 82 L88 97 Q55 86 37 56Z')
draw['風']=strokes(
    'M12 6 L27 12 68 7 76 2 89 14 84 20 Q81 71 90 75 L95 55 98 56 97 81 99 93 Q96 100 83 94 Q69 85 71 18 L27 23 26 51 Q25 83 3 97 L1 94 Q16 66 12 6Z',
    'M28 31 L59 20 70 29 28 35Z',
    *frame(29,68,39,67,8),stem(49,29,84,9),
    'M23 81 L66 74 68 80 29 93Z','M57 69 Q73 74 77 88 L67 92 55 71Z')
draw['晨']=fit('日',3,-2,94,42)+strokes(
    'M14 38 L29 42 28 66 Q26 91 2 99 L1 96 Q15 78 14 38Z',
    bar(21,45,93,8,3),bar(31,56,85,7,3),bar(19,68,98,9,4),
    'M35 69 L48 69 47 85 64 80 65 83 40 99 31 90 35 86Z',
    'M53 68 L62 66 68 73 82 65 93 73 74 78 Q84 85 99 86 L86 98 Q63 91 53 68Z')
boat=[
    'M37 1 L62 5 37 21 20 20Z',
    'M16 11 L36 16 65 12 76 8 93 17 87 24 88 85 Q86 94 68 98 L43 84 64 85 64 23 37 27 36 57 Q32 87 4 97 L1 94 Q19 71 16 11Z',
    'M39 30 Q59 32 60 41 L44 44Z','M40 60 Q59 62 60 71 L45 75Z',bar(1,52,99,11)]
draw['船']=compose(boat,0,0,49,99)+strokes(
    'M57 8 L71 11 Q70 40 43 49 L42 46 Q56 34 57 8Z',
    'M74 7 L88 9 87 31 93 30 96 22 98 39 87 42 Q75 43 75 35Z',*frame(49,96,48,94,11))
draw['環']=fit('王',-1,1,37,96)+strokes(
    *frame(37,95,6,30,8),stem(57,10,26,6),stem(74,10,26,6),bar(31,39,99,9,3),
    *frame(40,91,44,64,8),
    'M57 61 L70 64 Q54 79 28 86 L28 83 Q49 71 57 61Z',
    'M52 73 L64 69 62 84 75 80 76 84 54 99 46 89 51 85Z',
    'M64 63 L71 60 77 71 88 62 98 71 82 76 99 85 87 96 Q71 86 64 63Z')
horse=[
    'M12 5 L35 9 28 64 9 68Z',bar(16,14,97,11),bar(18,30,89,9),bar(19,46,89,9),
    stem(55,10,60,16),'M12 56 L79 52 87 48 99 58 94 62 Q95 98 68 99 L53 86 73 86 76 63 12 68Z']
draw['碼']=strokes(bar(1,22,45,14),'M15 20 L31 22 Q23 56 1 72 L0 68Z',
    *frame(10,43,41,90,9))+compose(horse,43,0,57,100)+fit('灬',40,49,45,58)
draw['頭']=strokes(bar(1,18,47,12),*frame(5,43,27,54,10),
    'M8 60 L15 58 24 70 14 77Z','M31 56 L44 61 28 80 25 77Z',
    'M0 81 L45 69 45 75 8 94Z',bar(42,15,99,12),'M62 14 L77 15 62 34 54 33Z',
    *frame(48,94,26,76,10),bar(54,46,87,8,2),bar(54,59,87,8,2),
    'M57 75 L72 82 Q53 96 31 98 L30 95Z','M78 74 Q94 79 99 90 L91 99 74 78Z')
draw['醋']=strokes(bar(2,15,47,11),*frame(4,45,27,92,8),
    'M16 13 L24 13 22 45 Q21 57 12 62 L11 59 Q17 48 16 13Z','M25 12 L32 11 32 49 38 47 38 57 Q26 58 26 53Z',bar(9,71,40,8,2),
    bar(49,23,97,11),stem(61,4,44,10),stem(84,2,44,10),bar(44,46,100,11)
    )+fit('日',45,46,55,52)


def glyph(components):
    pen = TTGlyphPen(None)
    em = Transform(10, 0, 0, -10, 0, 880)
    for path,placement in components:
        lines = RecordingPen()
        parse_path(path, TransformPen(lines, em.transform(placement)))
        # Match contour directions so intersecting brush strokes remain solid.
        area = AreaPen()
        lines.replay(area)
        lines.replay(ReverseContourPen(pen) if area.value > 0 else pen)
    return pen.glyph()

def build():
    glyphs = {'.notdef':glyph([]), **{c:glyph(paths) for c,paths in sorted(draw.items())}}
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(list(glyphs))
    fb.setupCharacterMap({ord(c):c for c in draw})
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics({c:(1000,getattr(g,'xMin',0)) for c,g in glyphs.items()})
    fb.setupHorizontalHeader(ascent=880, descent=-120)
    fb.setupNameTable({'familyName':'Adventure Signboard','styleName':'Regular',
                       'uniqueFontIdentifier':'AdventureSignboard-1',
                       'psName':'AdventureSignboard','fullName':'Adventure Signboard'})
    fb.setupOS2(sTypoAscender=880,sTypoDescender=-120,usWinAscent=880,usWinDescent=120)
    fb.setupPost(keepGlyphNames=False)
    fb.font.flavor='woff2'
    fb.font.recalcTimestamp=False
    fb.font['head'].created=fb.font['head'].modified=3880224000
    fb.save(Path(__file__).resolve().parents[1]/'public'/'signboard.woff2')

if __name__ == '__main__':
    build()
