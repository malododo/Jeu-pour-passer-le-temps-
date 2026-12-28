# fiches_trains.py : ce que le jeu sait de chaque train. Periode de fabrication (fin = derniere annee ou on peut l'acheter neuf), et rames toutes faites :
# rames = les compositions possibles entre les deux tetes ; mil = voiture qui n'existe que dans sa rame ; seul = combien d'autorails peuvent s'accrocher.
FIN={'crampton':1901,'bourb':1908,'ta030':1912,'for120':1906,'v220':1909,'t020':1928,'t222':1914,'zpousse':1912,'t030':1935,'mallet':1932,'v230':1914,'cv230':1911,'pacific':1931,'sel':1924,'zbat':1930,'atl221':1912,'t131':1926,'mikado':1935,'c140':1921,
'dion':1935,'zmaurz':1932,'zcoquil':1946,'chap231':1939,'micheline':1939,'t141':1936,'bugatti':1939,'d2d5500':1944,'vh':1938,'zdecapod':1952,'zchasse':1946,'mistralc':1941,'abj':1951,'bb2d':1950,'zcaren':1943,'a80d':1950,'zfuseau':1948,'zgarratt':1951,'bb300':1952,'zverne':1948,'a150':1951,'s232':1950,'p240':1951,'r141':1952,'a242':1952,
'a1a62000':1958,'p241':1954,'zligne':1955,'u232':1953,'x3800':1962,'d2d9100':1955,'x2400':1957,'cc7107':1958,'bb12000':1962,'cc14100':1959,'rgp':1964,'z5100':1966,'bb9004':1960,'bb9200':1971,'cc65000':1964,'zcol':1976,'bb16500':1972,'y7100':1977,'x4200':1965,'bb66000':1976,'bb67000':1981,'x4630':1976,'bb25500':1981,'cc40100':1976,'cc72':2006,'cc6500':1981,
'etg':1975,'rtg':1978,'tgv001':1980,'bb22200':1989,'y8000':1995,'z2':1992,'tgv':1988,'tgvpost':1995,'z5600':1998,'x2200':1998,'bb26000':1999,'tgva':1992,'tgvr':1998,'eurostar':1999,'tgvdx':2006,'thalys':2001,'bb36000':2003,'x72500':2003,'ter2n':2004,'x73500':2006,'bb27000':2024,'ter2nng':2012,'agc':2013,'tgvpos':2010,'bb75000':2022,'dualis':2024,'tgv2n2':2025,'agv':2024}
i_=lambda k,*n:[[k+'_i']*a for a in n]
RAMES={'z5100':i_('z5100',1),'rgp':[[]],'x4630':[[]],'etg':i_('etg',2),'rtg':[['vrtg']*3],'z2':[[]],'z5600':i_('z5600',2,4),'x72500':i_('x72500',0,1),'ter2n':[[]],'ter2nng':i_('ter2nng',1,2,3),'agc':i_('agc',1,2),'dualis':i_('dualis',2,3),'regiolis':i_('regiolis',2,4),
'regio2n':[['regio2n_'+x for x in s] for s in('ijji','ijijji')],'tgv001':[['v001']*3],'tgv':[['vt']*4,['vt']*6,['vt']*8],'tgvpost':[['vtpost']*4,['vtpost']*8],'tgva':[['vta']*n for n in(4,6,8,10)],'tgvr':[['vr']*n for n in(4,6,8)],'eurostar':[['veuro']*n for n in(4,8,14)],
'tgvdx':[['vdd','vdd','vbar','vdd'],['vdd']*3+['vbar']+['vdd']*2,['vdd']*4+['vbar']+['vdd']*3],'thalys':[['vthal']*n for n in(4,6,8)],'tgvpos':[['vpos']*n for n in(4,6,8)],'v150':[['v150v']*3],'tgv2n2':[['v2n2']*n for n in(4,6,8)],'agv':[['vagv']*n for n in(5,9)],'tgvm':[['vtgvm']*n for n in(4,7,9)]}
NOMS={'tgv001':'TGV 001 à turbine','tgv':'TGV Sud-Est','tgva':'TGV Atlantique','tgvr':'TGV Réseau','eurostar':'Eurostar','tgvdx':'TGV Duplex','thalys':'Thalys PBKA','tgvpos':'TGV POS','tgv2n2':'TGV Euroduplex','agv':'AGV','tgvm':'TGV M'}
def fiches(J,R,formes=True):
    V=J['veh'];F={v['id']:v for v in V}
    def neuf(id_,mod,apres,**q):
        if id_ not in F:v={**F[mod],'id':id_,**q};v.pop('fin',None);V.insert(V.index(F[apres])+1,v);F[id_]=v
    neuf('tgvpost','tgv','tgv',y=1984,n='TGV Postal',col='#f0bf1e')
    neuf('vpos','vr','vr',y=2006,n='Voiture TGV POS',vmax=320);neuf('v001','vt','vt',y=1972,n='Voiture TGV 001',vmax=280);neuf('v150v','vdd','vdd',y=2007,n='Voiture V150',vmax=360)
    F['v150']['reg']=9
    for k,c in(('zchasse',24),('zfuseau',48),('zcol',80)):F[k].update(cap=c,cg='pax')
    for k,m_ in(('zgarratt','steam3'),('zcaren','steam'),('zcoquil','diesel2'),('zverne','diesel2')):F[k]['mod']=m_
    for k,n in NOMS.items():F[k]['n']=n
    for k,C in RAMES.items():
        f=F[k];f['rames']=C;tgv=f['mod']=='tgv' or k=='rtg'
        if not tgv and 'faite' not in f:      # la fiche d'avant valait pour la rame entiere : on la partage entre ses caisses
            f['faite']=1;n=len(C[0])+2;cap,p,run,wt=f.get('cap',0),f['p'],f['run'],f['wt'];f.update(pw=f['pw']/2,cap=round(cap/n),wt=round(wt*1.6/n),p=round(p*(.6 if C[0] else 1)),run=round(run*(.6 if C[0] else 1)))
            for i in{x for c in C for x in c}:
                m=max(1,len(C[0]));neuf(i,k,k,k='wag',n='Voiture '+f['n'],cap=round(cap/n),wt=round(wt*1.1/n),p=round(p*.4/m),run=round(run*.4/m));[F[i].pop(z,None) for z in('rames','faite','elec','pw')]
        for i in{x for c in C for x in c}:F[i].update(mil=k,reg=9)
    for v in V:
        k=v['id']
        if k in FIN:v['fin']=FIN[k]
        if v['k']=='loco' and v.get('cap') and 'rames' not in v:v['seul']=3 if k in('x73500','x2200') else 2 if v['y']>=1933 else 1
        if v['k']=='wag' and 'mil' not in v:
            y=v['y'];f=1926 if y<1900 else 1948 if y<1920 else 1962 if y<1945 else 1985 if y<1966 else 0
            if f:v['fin']=max(f,y+12)
        if k in R and 'X' in R[k][1] and R[k][0].__name__ in('moderne','deuxcab','tete_v','mil_v'):v['len']=round(R[k][1]['X']*1.6,2)
        if formes:J['formes'].setdefault('v_'+k,[[0,0,0,0,0,-1,0,-1,1,1,1]])
    # chaque annee doit garder un wagon par marchandise, une voiture, et une machine a vapeur ou diesel qui tire quelque chose
    for c in{v['cg'] for v in V if v['k']=='wag' and v.get('cg')}:
        W=sorted((v for v in V if v['k']=='wag' and v.get('cg')==c and not v.get('reg') and v['id'][0]!='x' and v.get('cap',0)>=10),key=lambda v:v['y'])
        for a,b in zip(W,W[1:]+[None]):
            if b is None:a.pop('fin',None)
            elif 'fin' in a and not any(w['y']<=a['fin']+1<=w.get('fin',9999) for w in W if w is not a):a['fin']=max(a['fin'],b['y']+2)
    trous=[]
    for y in range(1900,2071):
        ok=lambda v:v['y']<=y<=v.get('fin',9999) and not v.get('reg')
        if not any(ok(v) and v['k']=='loco' and not v.get('elec') and 'rames' not in v and not v.get('cap') and v['vmax']>=60 and v['pw']>=(450 if y>1910 else 0) for v in V):trous.append((y,'machine'))
        for c in{v['cg'] for v in V if v['k']=='wag' and v.get('cg')}:
            if min(v['y'] for v in V if v.get('cg')==c and v['k']=='wag')<=y and not any(ok(v) and v['k']=='wag' and v.get('cg')==c for v in V):trous.append((y,c))
    if trous:print('ANNEES SANS MATERIEL',trous[:12],len(trous))
    return J
