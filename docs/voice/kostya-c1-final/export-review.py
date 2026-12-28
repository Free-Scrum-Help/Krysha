#!/usr/bin/env python3
"""Export the complete Kostya review set into a new, separate staging directory.
Requires ffmpeg and numpy. This script never writes to voice/ or modifies the repo.
Usage: python docs/voice/kostya-c1-final/export-review.py --repo-root . --out /tmp/kostya-review
"""
import argparse, collections, concurrent.futures, json, pathlib, subprocess
import numpy as np
RATE=24000; FRAME=240
def decode(p):
    return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-xerror','-i',str(p),'-ar',str(RATE),'-ac','1','-f','f32le','-']),np.float32)
def envelope(x):
    n=len(x)//FRAME
    return np.sqrt(np.mean(x[:n*FRAME].reshape(n,FRAME)**2,axis=1)+1e-12) if n else np.array([])
def gain_for_take(x):
    r=envelope(x)
    if not len(r): raise ValueError('empty take')
    active=r[r>max(.00025,np.percentile(r,95)*.15)]
    if not len(active): raise ValueError('silent take')
    level=float(np.sqrt(np.mean(active**2)))
    return min(.105/max(level,1e-8),.91/max(float(np.max(np.abs(x))),1e-8))
def export_group(root,out,source,rows):
    x=decode(root/source);g=gain_for_take(x);results=[]
    for r in rows:
        a=max(0,round(r['start']*RATE));b=min(len(x),round(r['end']*RATE))
        if b<=a:raise ValueError(f"bad time interval {r['id']}")
        y=x[a:b];e=envelope(y);on=np.flatnonzero(e>max(.00025,np.percentile(e,95)*.015)) if len(e) else []
        flags=list(r['flags'])
        if len(on):
            lo=max(0,round(on[0]*FRAME-.07*RATE));hi=min(len(y),round((on[-1]+1)*FRAME+.14*RATE))
        else:
            raise ValueError(f"no detected speech in line {r['id']}")
        if on[0]<2 or on[-1]>=len(e)-2:flags.append('edge_boundary_review')
        y=(y[lo:hi]*g).copy()
        if len(y)<.2*RATE:flags.append('short_clip_review')
        f=min(72,len(y)//2);y[:f]*=np.linspace(0,1,f);y[-f:]*=np.linspace(1,0,f)
        name=f"lines/{r['id']:03}.mp3";p=out/name
        subprocess.run(['ffmpeg','-v','error','-n','-f','f32le','-ar',str(RATE),'-ac','1','-i','-','-codec:a','libmp3lame','-b:a','48k','-write_xing','0','-id3v2_version','0','-map_metadata','-1',str(p)],input=y.astype(np.float32).tobytes(),check=True)
        results.append({'id':r['id'],'pack':r['pack'],'who':r['who'],'ru':r['ru'],'file':name,'source':source,'duration':round(len(y)/RATE,3),'take_gain_db':round(20*np.log10(g),2),'flags':flags})
    return results
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--repo-root',type=pathlib.Path,default=pathlib.Path('.'));p.add_argument('--out',required=True,type=pathlib.Path);p.add_argument('--workers',type=int,default=4);a=p.parse_args();root=a.repo_root.resolve();out=a.out.resolve()
    if out==root or out==root/'voice' or root/'voice' in out.parents:raise ValueError('choose a separate review output, never voice/')
    if out.exists() and any(out.iterdir()):raise ValueError('output directory must be empty')
    rows=json.loads((root/'docs/voice/kostya-c1-final/review-source-manifest.json').read_text())
    if len(rows)!=472 or len({(r['who'],r['ru']) for r in rows})!=472:raise ValueError('expected 472 unique exact-text lines')
    groups=collections.defaultdict(list)
    for r in rows:groups[r['source']].append(r)
    (out/'lines').mkdir(parents=True,exist_ok=True)
    res=[]
    with concurrent.futures.ThreadPoolExecutor(max_workers=min(4,max(1,a.workers))) as pool:
        for job in concurrent.futures.as_completed([pool.submit(export_group,root,out,s,rr) for s,rr in groups.items()]):res+=job.result()
    res.sort(key=lambda r:r['id'])
    (out/'review-report.json').write_text(json.dumps(res,ensure_ascii=False,indent=2))
    (out/'review-only-replace-manifest.json').write_text(json.dumps([{k:r[k] for k in ('who','ru','file')} for r in res],ensure_ascii=False,indent=2))
    print(f'Exported {len(res)} mono 24 kHz review clips from {len(groups)} takes; {sum(bool(r["flags"]) for r in res)} flagged. No runtime changes.')
if __name__=='__main__':main()
