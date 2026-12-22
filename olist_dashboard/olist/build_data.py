"""Builds js/olist-data.js (columnar, item-grain) from the two uploaded CSVs. No rows are dropped."""
import pandas as pd, json, numpy as np
U='/mnt/user-data/uploads/'
d=pd.read_csv(U+'olist_cleaned_final_v2.csv'); r=pd.read_csv(U+'olist_order_reviews_dataset.csv')
# one review per order: latest by answer timestamp (avoids fan-out)
r=r.sort_values('review_answer_timestamp').drop_duplicates('order_id',keep='last')[['order_id','review_score']]
d=d.merge(r,on='order_id',how='left'); assert len(d)==112650
pt=pd.to_datetime(d.order_purchase_timestamp)
d['ym']=pt.dt.strftime('%Y-%m')
d['ed']=(pd.to_datetime(d.order_estimated_delivery_date)-pt).dt.total_seconds()/86400
d['first']=(~d.duplicated('order_id')).astype(int)
def idx(col):
    v=sorted(d[col].dropna().unique()); m={x:i for i,x in enumerate(v)}; return v,d[col].map(m).fillna(-1).astype(int).tolist()
months,m=idx('ym'); cats,c=idx('product_category_name_english'); sts,s=idx('customer_state'); ss_,ss=idx('seller_state'); stat,st=idx('order_status')
_,u=idx('customer_unique_id'); _,o_=idx('order_id')
valid=(d.order_status=='delivered')&d.delivery_days.notna()
def nz(col,k=1,mask=None):
    x=d[col].copy()
    if mask is not None: x=x.where(mask)
    return [None if pd.isna(v) else round(float(v),k) for v in x]
out=dict(months=months,cats=cats,states=sts,sellerStates=ss_,status=stat,
 m=m,c=c,s=s,ss=ss,st=st,u=u,o=o_,p=nz('price',2),f=nz('freight_value',2),first=d['first'].tolist(),
 dd=nz('delivery_days',1,valid),dl=nz('delay_days',1,valid),ed=nz('ed',1),
 late=[None if not v else int(d.is_late.iloc[i]==True) for i,v in enumerate(valid)],
 rv=[None if pd.isna(v) else int(v) for v in d.review_score],
 ap=nz('approval_hours',1),ch=nz('carrier_handling_days',1),tr=nz('transit_days',1))
open('js/olist-data.js','w').write('window.OLIST='+json.dumps(out,separators=(',',':'))+';')
ok=~d.order_status.isin(['canceled','unavailable'])
o=d[d['first']==1]
print('Revenue (excl canceled/unavailable) =',round(d[ok].price.sum(),2),'| all =',round(d.price.sum(),2))
print('Orders',d[ok].order_id.nunique(),'| Customers',d[ok].customer_unique_id.nunique(),'| AOV',round(d[ok].price.sum()/d[ok].order_id.nunique(),2))
print('Avg review (order-level)',round(o.review_score.mean(),3),'reviewed orders',o.review_score.notna().sum())
v=o[(o.order_status=='delivered')&o.delivery_days.notna()]
print('Delivered valid',len(v),'avg days',round(v.delivery_days.mean(),2),'late%',round((v.is_late==True).mean()*100,2))
import os;print('data.js MB',round(os.path.getsize('js/olist-data.js')/1e6,2))
