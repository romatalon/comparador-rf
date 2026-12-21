"""Refaz por fora do app a conta do início na liquidação (rode liquidacao.js antes).
Regra: venda de hoje x rendimento contratado do título atual até a liquidação, menos o IR dessa data, entra no título novo."""
import json,datetime as dt
D=dt.date;P=lambda s:D.fromisoformat(s[:10])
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

maior=n=venc=0
for d in json.load(open('/tmp/liquidacao-app.json')):
    t0,L,T2=P(d['base']),P(d['liq']),P(d['venc'])
    for x in d['itens']:
        T1=P(x['T1'])
        if P(x['TP'])<=L:net=x['manterNaLiq'];venc+=1  # vence antes: paga o contratado (motor conferido em motor-atual.py)
        else:
            v=x['sale']*G(x['taxa'],t0,L);lucro=max(0,v-x['custo']);dias=(L-P(x['app'])).days if x['app'] else 9999
            iof=lucro*(IOF[dias-1]/100 if 1<=dias<30 else 0);net=v-iof-(0 if x['isento'] else (lucro-iof)*ir(dias))
            maior=max(maior,abs(x['inicio']-x['hoje']))
        e=min(T1,T2);g=net*G(d['taxa'],L,e);fim=g-(0 if d['isento'] else max(0,g-net)*ir((e-L).days));fim=reinv(fim,e,T1)
        maior=max(maior,abs(net-x['net']),abs(fim-x['trocar']));n+=1
print(n,'trocas,',venc,'com vencimento antes da liquidação, maior diferença R$',f'{maior:.2e}')
