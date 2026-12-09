import json,datetime as dt,sys
sys.path.insert(0,'/tmp/audit')
from ref import months,days,ir,reinv,sched_back,P
cs=json.load(open('/tmp/audit/app2.json'))
for c in cs:
    t0,TP=P(c['t0']),P(c['TP']);rein=c['reinvested'];y=.13;cp=c['cup']/100
    J=sched_back(6,t0,TP);prev=months(J[0],-6);units=[]
    for d in J:
        m=max(0,round(days(prev,d)/30.4375));cu=(1+cp)**(m/12)-1;am=1 if d==TP else 0;units.append((d,cu,am));prev=d
    pv=sum((cu+am)/(1+y)**(days(t0,d)/365) for d,cu,am in units);N=rein/pv;pot=0;ev=[]
    for d,cu,am in units:
        jur=N*cu;amt=N*am;tax=0 if c['dEx'] else max(0,jur+amt-(rein if am else 0))*ir(days(t0,d));net=jur+amt-tax;pot+=reinv(net,d,TP);ev.append((d,jur,tax))
    print(f"cupom {c['cup']}% {'isento' if c['dEx'] else 'tribut.'}: PU {pv*100:.4f}% app {c['swap']:.2f} ref {pot:.2f} dif {c['swap']-pot:.4f}")
