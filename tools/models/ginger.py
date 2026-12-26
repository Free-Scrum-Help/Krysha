"""Dyes a head's hair red and gives him freckles.  python tools/models/ginger.py models/h-SM04-c.webp models/h-SM04-ginger.webp"""
import sys; import cv2, numpy as np
a=cv2.imread(sys.argv[1]).astype(np.float32)/255; h,w=a.shape[:2]; L=a@np.array([.114,.587,.299],np.float32); k=h/1024
m=np.clip((.40-L)/.16,0,1); y,x=np.mgrid[0:h,0:w]; m[y>500*k]=0
for cx in (438,582): m[((x/k-cx)/44)**2+((y/k-287)/17)**2<1]=0          # not his eyes
m[((x/k-512)/26)**2+((y/k-355)/14)**2<1]=0; m[((x/k-512)/62)**2+((y/k-411)/15)**2<1]=0   # or his nose and mouth
m=cv2.GaussianBlur(m,(0,0),1.6*k)[...,None]; t=np.clip(L*1.55+.07,0,1)[...,None]; red=np.concatenate([t*.20,t*.56,t*1.28],2); o=a*(1-m)+np.clip(red,0,1)*m
pale=np.clip(o*np.array([1.10,1.05,1.02],np.float32),0,1); s=((1-m[...,0])*(L>.42)*np.clip((500-y/k)/110,0,1))[...,None]; o=o*(1-s)+pale*s
r=np.random.default_rng(4); f=np.zeros((h,w),np.float32)
for _ in range(520):
    X=r.normal(512,86)*k; Y=r.normal(352,34)*k; cv2.circle(f,(int(X),int(Y)),max(1,int(r.uniform(.8,2.2)*k)),float(r.uniform(.2,.6)),-1,cv2.LINE_AA)
f=cv2.GaussianBlur(f,(0,0),.7*k)[...,None]*s; o=o*(1-f)+o*np.array([.35,.55,.80],np.float32)*f
cv2.imwrite(sys.argv[2],(np.clip(o,0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
