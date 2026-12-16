"""Render axonometric views of checked-in Atlas block faces, in the model's local frame."""
import gzip
import json
import struct
from pathlib import Path
from PIL import Image, ImageDraw

def render(mesh, output):
    data = gzip.decompress(mesh.read_bytes())
    length, = struct.unpack_from('<I', data)
    header = json.loads(data[4:4 + length])
    offset = 4 + length
    faces = []
    colors = ['ffffff','ae9575','ab9b85','e6dac4','c4ae8d','e8e2cc','987557','caba9f','82916b','826b55','91a276','998e80']
    for group in header['groups']:
        end = offset + 12 * group['quads']
        for direction, plane, u0, v0, u1, v1 in struct.iter_unpack('<6H', data[offset:end]):
            face = direction & 7
            if face % 2:
                continue
            axis = face // 2
            points, depths = [], []
            for u, v in [(u0,v0),(u1,v0),(u1,v1),(u0,v1)]:
                x,y,z = [(plane,v,u),(u,plane,v),(u,v,plane)][axis]
                y *= header['half'] / header['size']
                points.append((x-z, (x+z)*0.48-y))
                depths.append(x+z+y)
            tint = bytes.fromhex(colors[group['material']])
            shade = [0.85,1,0.72][axis] * (0.77+0.23*(direction>>3)/15)
            faces.append((sum(depths)/4, points, tuple(round(c*shade) for c in tint)))
        offset = end
    assert offset == len(data)
    xs, ys = zip(*(point for _, points, _ in faces for point in points))
    scale = min(1020/(max(xs)-min(xs)), 680/(max(ys)-min(ys)))
    x0,y0 = min(xs),min(ys)
    im = Image.new('RGB',(int((max(xs)-x0)*scale)+16,int((max(ys)-y0)*scale)+16),'#fcfaf4')
    draw = ImageDraw.Draw(im)
    for _,points,color in sorted(faces,key=lambda f:f[0]):
        draw.polygon([((x-x0)*scale+8,(y-y0)*scale+8) for x,y in points],fill=color)
    im.thumbnail((680,450), Image.Resampling.LANCZOS)
    output.parent.mkdir(parents=True,exist_ok=True)
    im.save(output)

if __name__ == '__main__':
    atlas = Path(__file__).resolve().parents[1] / 'atlas'
    approved = json.loads((atlas / 'app/atlas-public-models.json').read_text())
    for plan in sorted({key for keys in approved.values() for key in keys}):
        render(atlas / 'public/minecraft' / f'{plan}.bin.gz',
               atlas / 'public/register-models' / f'{plan}.png')
