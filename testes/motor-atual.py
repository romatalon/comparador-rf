import json,datetime as dt,calendar,collections
D=dt.date;d=json.load(open('/tmp/auditoria-app.json'));P=lambda s:D.fromisoformat(s[:10])
def easter(y):
    a=y%19;b,c=divmod(y,100);dd,e=divmod(b,4);f=(b+8)//25;g=(b-f+1)//3;h=(19*a+b-dd-g+15)%30;i,k=divmod(c,4);l=(32+2*e+2*i-h-k)%7;m=(a+11*h+22*l)//451;mo,da=divmod(h+l-7*m+114,31);return D(y,mo,da+1)
hol=set()
for y in range(2015,2105):
    for m,q in [(1,1),(4,21),(5,1),(9,7),(10,12),(11,2),(11,15),(12,25)]:hol.add(D(y,m,q))
    if y>=2024:hol.add(D(y,11,20))
    for o in(-48,-47,-2,60):hol.add(easter(y)+dt.timedelta(o))
O=D(2015,1,1);cum=[0]
for i in range(32000):
    x=O+dt.timedelta(i);cum.append(cum[-1]+(x.weekday()<5 and x not in hol))
bd=lambda a,b:cum[(b-O).days]-cum[(a-O).days]
def seg(S,a,b,fn):
    f=1;s=a
    for u,v in S:
        u=P(u) if u else D(2101,1,1)
        if u<=s:continue
        e=min(b,u);f*=fn(v/100)**(bd(s,e)/252);s=e
        if s>=b:break
    return f
def G(r,a,b):
    if b<=a:return 1
    t,v=r['type'],r['value']/100
    if t=='pre':return(1+v)**(bd(a,b)/252)
    if t=='cdi':return seg(d['segC'],a,b,lambda c:(1+v*((1+c)**(1/252)-1))**252)
    if t=='cdimais':return seg(d['segC'],a,b,lambda c:(1+c)*(1+v))
    if t=='ipca':return seg(d['segI'],a,b,lambda c:(1+c)*(1+v))
ir=lambda n:.225 if n<=180 else .2 if n<=360 else .175 if n<=720 else .15
IOF=[96,93,90,86,83,80,76,73,70,66,63,60,56,53,50,46,43,40,36,33,30,26,23,20,16,13,10,6,3,0]
RE={'type':'cdi','value':100}
def reinv(n,a,t):
    if t<=a:return n
    g=n*G(RE,a,t);return g-max(0,g-n)*ir((t-a).days)
def mon(x,n):
    y,m=divmod(x.month-1+n,12);y+=x.year;return D(y,m+1,min(x.day,calendar.monthrange(y,m+1)[1]))
def ser(m,first,t0,mat):
    if not m:return[mat]
    if first:
        a=P(first);o=[x for x in(mon(a,k*m) for k in range(900) if mon(a,k*m).year<2100) if t0<x<=mat]
        return o if o and o[-1]==mat else o+[mat]
    o=[];k=0
    while mon(mat,-k*m)>t0:o.insert(0,mon(mat,-k*m));k+=1
    return o
def last(m,first,t0,mat):
    if not m:return None
    if first:
        a=P(first)
        while a>t0:a=mon(a,-m)
        return a
    k=0
    while mon(mat,-k*m)>t0:k+=1
    return mon(mat,-k*m)
def leg(cap,cost,r,f,t0,mat,T,ex,app,frm):
    irf=lambda t:0 if ex else (.15 if app is None else ir((t-app).days))
    if not f or not(f.get('juros') or f.get('amort')):
        net=lambda t:(lambda g:g-max(0,g-cost)*irf(t))(cap*G(r,t0,t))
        return net(T) if T<=mat else reinv(net(mat),mat,T)
    J=ser(f.get('juros'),f.get('primeiraJuros'),t0,mat);A=ser(f.get('amort'),f.get('primeiraAmort'),t0,mat)
    pc=f.get('pcts')
    if isinstance(pc,str):pc=[float(x.replace(',','.').strip('%')) for x in pc.replace(';',' ').split()]
    fr=collections.defaultdict(float)
    if pc:
        left=100
        for i,x in enumerate(A):
            q=min(pc[i],left) if i<len(pc) else 0;fr[x]=q/100;left-=q
        fr[A[-1]]+=left/100
    else:
        for x in A:fr[x]=1/len(A)
    al=sorted(set(J)|set(A));isI=r['type']=='ipca'
    V=lambda a,b:seg(d['segI'],a,b,lambda c:1+c) if isI else 1
    pot=0;out=1
    cup=f.get('cupom')
    if r['type'] in('pre','ipca') and cup is not None:
        prev=mon(J[0],-f['juros']) if f.get('juros') else t0;u=[]
        for x in al:
            n=max(0,round((x-prev).days/30.4375));a=(1+cup/100)**(n/12)-1;u.append((x,out*V(t0,x)*a,fr[x]*V(t0,x),fr[x]));out-=fr[x];prev=x
        pv=lambda t:sum((c+a)/V(t,x)/(1+r['value']/100)**(bd(t,x)/252) for x,c,a,_ in u if x>t)
        N=cap/pv(t0);out=1
        for x,c,a,q in u:
            if x>T:break
            g=N*(c+a);pot+=reinv(g-max(0,g-q*cost)*irf(x),x,T);out-=q
        if out>1e-9:
            rem=N*pv(T);pot+=rem-max(0,rem-out*cost)*irf(T)
        return pot
    acc=lambda a,b:(1+r['value']/100)**(bd(a,b)/252)-1 if isI else G(r,a,b)-1
    frm=frm if frm and frm<t0 else t0;pr=cap/(1+acc(frm,t0));l=frm
    for x in al:
        if x>T:break
        v=pr*V(t0,x);j=out*v*acc(l,x);tax=max(0,j+fr[x]*(v-cost))*irf(x);pot+=reinv(j+fr[x]*v-tax,x,T);out-=fr[x];l=x
    if out>1e-9:
        rem=out*pr*V(t0,T)*(1+acc(l,T));pot+=rem-max(0,rem-out*cost)*irf(T)
    return pot
t0=P(d['base']);n=0;bad=[];mx=0;hc={}
for q in d['res']:
    a=d['pos'][q['i']];o=d['offs'][q['j']];TP=P(a['maturity']);T2=P(o['maturity']);T1=min(TP,T2) if q['m']=='first' else max(TP,T2) if q['m']=='last' else TP
    ex=bool(a.get('exempt'));app=P(a['appDate']) if a.get('appDate') else None;cost=a.get('cost') or a['applied']
    pf=a['sale']-cost;iof=max(0,pf)*(IOF[(t0-app).days-1]/100 if app and 1<=(t0-app).days<30 else 0)
    net=a['sale']-iof-max(0,pf-iof)*(0 if ex else ir((t0-app).days) if app else .15)
    f=a.get('flow');fr=None
    if f:
        c=[x for x in(last(f.get('juros'),f.get('primeiraJuros'),t0,TP),last(f.get('amort'),f.get('primeiraAmort'),t0,TP)) if x and x<=t0];fr=max(c) if c else None
        if fr and app and fr<app:fr=app
    k=(q['i'],T1)
    if k not in hc:hc[k]=leg(a['curve'],cost,a.get('rateBuy') or a['rateSell'],f,t0,TP,T1,ex,app,fr)
    h=hc[k];s=leg(net,net,q['r'],o.get('flow'),t0,T2,T1,bool(o.get('exempt')),t0,None)
    e=max(abs(h-q['h']),abs(s-q['s']),abs(net-q['rein']),abs((s-h)/G(RE,t0,T1)-q['pv']));n+=1;mx=max(mx,e)
    if e>.02 or q['T1']!=str(T1):bad.append((round(h-q['h'],2),round(s-q['s'],2),a['name'],o['label'],q['m'],json.dumps(o.get('flow'))[:150]))
print(n,'contas; dif max',mx,'; divergentes',len(bad))
for b in bad[:12]:print(b)
