import cv2,numpy as np,sys,os
def pl(d,noms,s,w=900,col=2):
    I=[]
    for n in noms:
        i=cv2.imread(f'{d}/{n}.jpg')
        if i is None:print('absent',n);continue
        h=int(i.shape[0]*w/i.shape[1]);i=cv2.resize(i,(w,h),interpolation=cv2.INTER_AREA);cv2.putText(i,n,(8,h-10),0,.6,(0,0,255),2);I.append(i)
    while len(I)%col:I.append(np.zeros_like(I[0]))
    cv2.imwrite(s,np.vstack([np.hstack(I[k:k+col]) for k in range(0,len(I),col)]))
pl(sys.argv[1],sys.argv[3:],sys.argv[2])
