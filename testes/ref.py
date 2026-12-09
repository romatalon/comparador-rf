"""Recalculo independente (primeiros principios) dos casos do app.
Convencao: dias corridos/365, pre-fixados, reinvestimento pre 10% a.a. tributado (tabela regressiva por aplicacao)."""
import json, datetime as dt, calendar
D=dt.date
def P(s): return D.fromisoformat(s)
def months(d,n):
    y,m=divmod(d.month-1+n,12); y+=d.year; m+=1
    return D(y,m,min(d.day,calendar.monthrange(y,m)[1]))
def days(a,b): return (b-a).days
def ir(d): return .225 if d<=180 else .2 if d<=360 else .175 if d<=720 else .15
def grow(r,a,b): return (1+r)**(days(a,b)/365) if b>a else 1.0
RE=.10
def reinv(net,a,t):
    if t<=a: return net
    g=net*grow(RE,a,t); return g-max(0,g-net)*ir(days(a,t))
def sched_back(m,t0,mat):
    out=[];k=0
    while True:
        d=months(mat,-k*m)
        if d<=t0: break
        out.insert(0,d); k+=1
    return out
def last_before(m,t0,mat):
    k=0
    while True:
        d=months(mat,-k*m)
        if d<=t0: return d
        k+=1

def bullet(capital,cost,r,t0,mat,T,irstart,exempt):
    """valor liquido em T de um titulo sem fluxo; se T>mat, liquido reinvestido."""
    def net_at(t):
        g=capital*grow(r,t0,t); return g-(0 if exempt else max(0,g-cost)*ir(days(irstart,t)))
    if T<=mat: return net_at(T),[]
    n=net_at(mat); return reinv(n,mat,T),[dict(date=mat.isoformat(),gross=capital*grow(r,t0,mat),net=n)]

def flows(principal,accr_from,cost,r,t0,mat,T,irstart,exempt):
    """titulo com juros semestrais e amortizacao anual (parcelas iguais do saldo de hoje).
    principal = saldo de principal hoje; juros do 1o cupom correm desde accr_from (ultimo cupom)."""
    J=sched_back(6,t0,mat); A=sched_back(12,t0,mat); fr=1/len(A)
    dates=sorted(set(J)|set(A)); out=1.0; prev=accr_from; ev=[]; pot=0
    for d in dates:
        if d>T: break
        jur=out*principal*(grow(r,prev,d)-1); am=fr*principal if d in A else 0
        tax=0 if exempt else (jur+max(0,am-fr*cost if d in A else 0))*ir(days(irstart,d))
        net=jur+am-tax; ev.append(dict(date=d.isoformat(),juros=jur,amort=am,ir=tax,net=net))
        pot+=reinv(net,d,T); out-= fr if d in A else 0; prev=d
    if out>1e-12:
        rem=out*principal*grow(r,prev,T); pot+=rem-(0 if exempt else max(0,rem-out*cost)*ir(days(irstart,T)))
    return pot,ev

cases=json.load(open('/tmp/audit/app.json')); res=[]
for c in cases:
    t0,TP,T2,T1=P(c['t0']),P(c['TP']),P(c['T2']),P(c['T1']); app=P(c['appDate'])
    rH,rD=c['rH']/100,c['rD']/100; cost=100000.0; curve=c['curve']; sale=c['sale']
    exitIR=0 if c['hEx'] else max(0,sale-cost)*ir(days(app,t0)); rein=sale-exitIR
    if c['hFlow']:
        Lc=max(last_before(6,t0,TP),app)
        hold,hev=flows(100000.0,Lc,cost,rH,t0,TP,T1,app,c['hEx'])
    else: hold,hev=bullet(curve,cost,rH,t0,TP,T1,app,c['hEx'])
    if c['dFlow']: swap,sev=flows(rein,t0,rein,rD,t0,T2,T1,t0,c['dEx'])
    else: swap,sev=bullet(rein,rein,rD,t0,T2,T1,t0,c['dEx'])
    res.append(dict(id=c['id'],exitIR=exitIR,reinvested=rein,hold=hold,swap=swap,diff=swap-hold,holdEv=hev,swapEv=sev,
        dHold=c['hold']-hold,dSwap=c['swap']-swap,dExit=c['exitIR']-exitIR))
json.dump(res,open('/tmp/audit/ref.json','w'),indent=1,default=str)
for r,c in zip(res,cases):
    flag='' if abs(r['dHold'])<0.01 and abs(r['dSwap'])<0.01 and abs(r['dExit'])<0.01 else '  <<'
    print(f"{c['id']:>2} H{'F' if c['hFlow'] else 'B'}{'i' if c['hEx'] else 't'} D{'F' if c['dFlow'] else 'B'}{'i' if c['dEx'] else 't'} {c['mk'][:14]:14} {c['mode']:4} hold app {c['hold']:12.2f} ref {r['hold']:12.2f} d {r['dHold']:9.2f} | swap app {c['swap']:12.2f} ref {r['swap']:12.2f} d {r['dSwap']:9.2f} | exit d {r['dExit']:.2f}{flag}")
