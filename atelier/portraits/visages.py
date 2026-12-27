# portraits : quatre personnages, trois humeurs. Formes rondes, peu de couleurs, comme le jeu.
def oeil(x,y,h,iris):
    if h=='content': return f'<path d="M{x-9} {y+2}q9 -12 18 0" fill="none" stroke="#2b2320" stroke-width="5" stroke-linecap="round"/>'
    pau='' if h!='fache' else ''
    return f'<ellipse cx="{x}" cy="{y}" rx="9" ry="10.5" fill="#fff"/><circle cx="{x+(1 if x<150 else -1)}" cy="{y+1.5}" r="6" fill="{iris}"/><circle cx="{x+(1 if x<150 else -1)}" cy="{y+1.5}" r="3" fill="#2b2320"/><circle cx="{x+3}" cy="{y-2}" r="2" fill="#fff"/>'
def sourcils(h,c,y,ep=6):
    d={'content':(-4,-4,-9),'parle':(0,0,-5),'fache':(-7,6,0)}[h]
    e,i,m=d
    return f'<path d="M112 {y+e}Q126 {y+m} 139 {y+i}" fill="none" stroke="{c}" stroke-width="{ep}" stroke-linecap="round"/><path d="M188 {y+e}Q174 {y+m} 161 {y+i}" fill="none" stroke="{c}" stroke-width="{ep}" stroke-linecap="round"/>'
def bouche(h,y,lev='#a8483a'):
    if h=='content': return f'<path d="M131 {y}q19 6 38 0q-3 21 -19 21t-19 -21z" fill="#7a2620" stroke="#7a2620" stroke-width="3" stroke-linejoin="round"/><path d="M135 {y+2.5}q15 4 30 0l-1.500 5.500q-13 3 -27 0z" fill="#fff"/><path d="M141 {y+16}q9 -6 18 0q-9 6 -18 0z" fill="#e07a6c"/>'
    if h=='parle': return f'<path d="M136 {y+7}q14 6 28 0" fill="none" stroke="{lev}" stroke-width="5" stroke-linecap="round"/>'
    return f'<path d="M135 {y+13}q15 -11 30 0" fill="none" stroke="{lev}" stroke-width="5" stroke-linecap="round"/>'
def joues(c): return f'<circle cx="113" cy="163" r="10" fill="{c}" opacity=".55"/><circle cx="187" cy="163" r="10" fill="{c}" opacity=".55"/>'
def tete(p,l=48,b=62,y=142): return f'<rect x="135" y="185" width="30" height="42" rx="14" fill="{p[1]}"/><circle cx="{150-l}" cy="{y+4}" r="11" fill="{p[0]}"/><circle cx="{150+l}" cy="{y+4}" r="11" fill="{p[0]}"/><path d="M{150-l} {y-12}q0 -50 {l} -50t{l} 50v12q0 {b-8} -{l} {b-8}t-{l} -{b-8}z" fill="{p[0]}"/>'
def nez(c,g=0): return f'<path d="M150 145q{8+g} 12 {2+g} 16q-6 3 -10 -1" fill="none" stroke="{c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
def josephine(h):
    p=('#f2c8a2','#dea983')
    return ('#8fb8b4',f'''<path d="M88 150q-14 -92 62 -92t62 92q4 26 -10 34q-52 22 -104 0q-14 -8 -10 -34z" fill="#6b3f22"/><circle cx="150" cy="222" r="0"/>
<path d="M52 300q4 -78 62 -84q36 18 72 0q58 6 62 84z" fill="#23415f"/><path d="M122 214l28 34 28 -34q-28 14 -56 0z" fill="#fff"/><path d="M150 246l-9 12 9 40 9 -40z" fill="#b5382a"/><g fill="#e9b949"><circle cx="128" cy="268" r="5"/><circle cx="172" cy="268" r="5"/><circle cx="126" cy="290" r="5"/><circle cx="174" cy="290" r="5"/></g><path d="M74 236q14 -10 30 -12M226 236q-14 -10 -30 -12" stroke="#e9b949" stroke-width="6" stroke-linecap="round" fill="none"/>
{tete(p)}{joues('#e88f7a')}<path d="M103 132q4 -34 47 -36q43 2 47 36q-20 -20 -47 -20t-47 20z" fill="#6b3f22"/>
<path d="M98 100q-2 -46 52 -46t52 46q-52 -16 -104 0z" fill="#23415f"/><path d="M96 104q54 -20 108 0l-3 12q-51 -18 -102 0z" fill="#b5382a"/><path d="M103 116q47 -16 94 0q-4 12 -16 11q-31 -8 -62 0q-12 1 -16 -11z" fill="#1a2e44"/><circle cx="150" cy="82" r="10" fill="#e9b949"/><path d="M144 82h12M150 76v12" stroke="#23415f" stroke-width="3" stroke-linecap="round"/>
{sourcils(h,'#5a3318',133,5)}{oeil(130,149,h,'#4f7a4a')}{oeil(170,149,h,'#4f7a4a')}{nez('#d2966e')}{bouche(h,173,'#b5483c')}''')
def emile(h):
    p=('#e8b48a','#cf9770')
    return ('#e7b76a',f'''<path d="M46 300q2 -72 62 -82q42 14 84 0q60 10 62 82z" fill="#e8dcc0"/><path d="M96 222v78h108v-78l-18 -6v34h-72v-34z" fill="#2f5d8c"/><rect x="118" y="262" width="64" height="38" rx="10" fill="#264c74"/><circle cx="110" cy="252" r="6" fill="#e9b949"/><circle cx="190" cy="252" r="6" fill="#e9b949"/><path d="M168 256l14 -20q-8 -10 2 -18l4 10 9 -2 1 -10q12 6 6 18l-20 30z" fill="#a9b4b8" stroke="#7d898e" stroke-width="3" stroke-linejoin="round"/>
{tete(p,52,66)}{joues('#dd7f62')}<path d="M98 128q2 -18 10 -24v28zM202 128q-2 -18 -10 -24v28z" fill="#3a2c22"/>
<path d="M92 108q-4 -50 58 -50q66 0 60 44q-60 -14 -118 6z" fill="#4d6b52"/><path d="M92 110q50 -24 118 -8q22 6 18 16q-50 -10 -134 2q-6 -4 -2 -10z" fill="#3c5641"/>
{sourcils(h,'#3a2c22',134,8)}{oeil(129,150,h,'#6a4526')}{oeil(171,150,h,'#6a4526')}<path d="M150 146q12 16 4 21q-9 4 -15 -2" fill="none" stroke="#c98a60" stroke-width="6" stroke-linecap="round"/>
{bouche(h,180,'#8f3f30')}<path d="M150 170q-10 -4 -20 3q-12 8 -20 0q6 18 26 12q8 -2 14 -7q6 5 14 7q20 6 26 -12q-8 8 -20 0q-10 -7 -20 -3z" fill="#3a2c22"/>''')
def delmas(h):
    p=('#f0cbb0','#d9ab8c')
    return ('#b7a3c4',f'''<path d="M42 300q4 -76 66 -84h84q62 8 66 84z" fill="#3b2f4a"/><path d="M118 214l32 40 32 -40v86h-64z" fill="#f7f1e3"/><path d="M118 214l-16 24 40 62h8v-46zM182 214l16 24 -40 62h-8v-46z" fill="#2c2238"/><path d="M150 236l-18 -9v20zM150 236l18 -9v20z" fill="#c58a2a"/><circle cx="150" cy="237" r="6" fill="#a8721c"/><path d="M206 262q12 -3 22 2" stroke="#f7f1e3" stroke-width="7" stroke-linecap="round"/>
{tete(p,45,70)}{joues('#e49a86')}<path d="M104 140q-6 -30 6 -44h80q12 14 6 44q-4 -18 -12 -24h-68q-8 6 -12 24z" fill="#8d8a86"/>
<rect x="104" y="22" width="92" height="82" rx="16" fill="#2b2630"/><rect x="104" y="78" width="92" height="17" fill="#c58a2a"/><rect x="80" y="93" width="140" height="17" rx="8.500" fill="#221e27"/><path d="M118 34v36" stroke="#4a4452" stroke-width="7" stroke-linecap="round"/>
{sourcils(h,'#7a7672',133,7)}{oeil(130,149,h,'#5b7f9c')}{oeil(170,149,h,'#5b7f9c')}<circle cx="170" cy="150" r="17" fill="none" stroke="#c58a2a" stroke-width="4.500"/><path d="M186 156q10 26 4 58" fill="none" stroke="#c58a2a" stroke-width="2.500"/>{nez('#cf9676',2)}{bouche(h,181,'#a8483a')}
<path d="M150 171q-12 -5 -24 5q-10 6 -17 -4q2 14 16 14q14 0 25 -8q11 8 25 8q14 0 16 -14q-7 10 -17 4q-12 -10 -24 -5z" fill="#8d8a86"/>''')
def ministre(h):
    p=('#eec3a0','#d5a27c')
    return ('#a9b98a',f'''<path d="M36 300q4 -80 72 -86h84q68 6 72 86z" fill="#22303a"/><path d="M120 212l30 34 30 -34v88h-60z" fill="#fff"/><path d="M120 212l-14 26 36 62h8v-54zM180 212l14 26 -36 62h-8v-54z" fill="#182229"/><path d="M150 244l-10 10 6 46h8l6 -46z" fill="#7a2a24"/>
<path d="M70 232l128 68h-34l-108 -56z" fill="#2f5fa8"/><path d="M62 238l118 62h-10l-112 -58z" fill="#fff"/><path d="M58 243l108 57h-14l-98 -50z" fill="#c4362a"/>
{tete(p,54,68)}<path d="M104 176q46 44 92 0q4 32 -46 34q-50 -2 -46 -34z" fill="{p[0]}"/>{joues('#e58c74')}
<path d="M94 146q-10 -34 8 -54q0 26 -2 54zM206 146q10 -34 -8 -54q0 26 2 54z" fill="#e7e2d8"/><path d="M104 104q10 -24 46 -24t46 24q-18 -10 -46 -10t-46 10z" fill="#e7e2d8"/>
{sourcils(h,'#d8d2c6',131,8)}{oeil(129,149,h,'#5a4632')}{oeil(171,149,h,'#5a4632')}<g fill="none" stroke="#33302b" stroke-width="4.500"><circle cx="129" cy="150" r="18"/><circle cx="171" cy="150" r="18"/><path d="M147 147q3 -3 6 0M111 147l-12 -4M189 147l12 -4"/></g>{nez('#cc9068',1)}{bouche(h,178,'#a8483a')}''')
V={'jo':'38 40 224 224','em':'36 44 228 228','de':'26 10 248 248','mi':'34 56 232 232'}
F={'jo':josephine,'em':emile,'de':delmas,'mi':ministre}
# les generations : la fille puis la petite-fille de Josephine, le fils de Delmas, et un ministre par epoque
G={'jo1':('jo',{}),'jo2':('jo',{'#6b3f22':'#c4873f','#5a3318':'#9a6428','#23415f':'#2f5a4c','#1a2e44':'#234438','#8fb8b4':'#d9b98f'}),'jo3':('jo',{'#6b3f22':'#2b211f','#5a3318':'#2b211f','#23415f':'#6b2f45','#1a2e44':'#4d2032','#b5382a':'#e2b04a','#8fb8b4':'#9db3d1'}),
'em1':('em',{}),'em2':('em',{'#3a2c22':'#b9b3a8','#4d6b52':'#3f5a7a','#3c5641':'#2f4560','#e7b76a':'#a9c39a'}),
'em3':('em',{'#3a2c22':'#a2552a','#4d6b52':'#8f3b33','#3c5641':'#6d2a25','#e7b76a':'#b9c7d6'}),
'de1':('de',{}),'de2':('de',{'#8d8a86':'#4a3324','#7a7672':'#4a3324','#2b2630':'#4c5560','#221e27':'#3a424b','#4a4452':'#6b7683','#c58a2a':'#9b3b34','#b7a3c4':'#a3b7c4','#3b2f4a':'#33424f','#2c2238':'#26323c'}),
'mi1':('mi',{}),'mi2':('mi',{'#e7e2d8':'#5a4030','#d8d2c6':'#5a4030','#a9b98a':'#c9ad84'}),'mi3':('mi',{'#e7e2d8':'#2e2724','#d8d2c6':'#2e2724','#a9b98a':'#93aec0','#33302b':'#7a5a34'}),'mi4':('mi',{'#e7e2d8':'#a98652','#d8d2c6':'#a98652','#a9b98a':'#c9a3a0','#22303a':'#3a3350','#182229':'#29243a'})}
if __name__=='__main__':
    o='<meta charset=utf8><style>body{margin:0;width:1080px}svg{width:360px;height:360px;display:block;float:left}</style>';n=0
    for g,(k,R) in G.items():
        for h in('content','parle','fache'):
            fond,s=F[k](h);t=f'<rect width="300" height="300" fill="{fond}"/><circle cx="150" cy="150" r="128" fill="#fff" opacity=".18"/>{s}'
            # remplacements simultanes
            for i,(a,b) in enumerate(R.items()):t=t.replace(a,f'@{i}@')
            for i,(a,b) in enumerate(R.items()):t=t.replace(f'@{i}@',b)
            o+=f'<svg viewBox="{V[k]}">{t}</svg>'
    open('/tmp/por/g.html','w').write(o)
