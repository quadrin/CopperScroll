# Terrarium (Mapzen/AWS; SRTM-derived in this area) at zoom 10 over the AOI, as in deep_analysis/dem.py
import io,math,urllib.request,numpy as np
from PIL import Image
Z=10; S,N,W,E=29.0,33.8,33.5,36.5
URL='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
def tile(lat,lon):
    n=2**Z; x=(lon+180)/360*n; y=(1-math.log(math.tan(math.radians(lat))+1/math.cos(math.radians(lat)))/math.pi)/2*n
    return int(x),int(y)
tx0,ty0=tile(N,W); tx1,ty1=tile(S,E)
dem=np.zeros(((ty1-ty0+1)*256,(tx1-tx0+1)*256),dtype=np.float32)
for ty in range(ty0,ty1+1):
    for tx in range(tx0,tx1+1):
        a=np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(URL.format(z=Z,x=tx,y=ty)).read())).convert('RGB'),dtype=float)
        dem[(ty-ty0)*256:(ty-ty0+1)*256,(tx-tx0)*256:(tx-tx0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
np.savez_compressed('/home/user/s3b/dem_terrarium_z10.npz',dem=dem,Z=Z,tx0=tx0,ty0=ty0)
print((tx1-tx0+1)*(ty1-ty0+1),'tiles',dem.min(),dem.max())
