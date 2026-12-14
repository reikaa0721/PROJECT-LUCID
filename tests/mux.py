"""Align the master audio tap with the first red-to-blue iris recorded on screen."""
from pathlib import Path
import sys,json,subprocess
import numpy as np
folder=Path(sys.argv[1])
data=json.loads((folder/'events.json').read_text())
video=folder/'screen.webm'
sound=folder/'audio.webm'
from clock_audio import conform
conform(sound,folder/"clock.wav")
sound=folder/"clock.wav"
delay=[]
# Use a 24px sample inside the aperture, before the particles obscure the rim.
for n,blue in [(1,True),(2,False),(3,True)]:
    offset=(data['visits'][n][0]-data['soundAt'])/1000
    frames=subprocess.check_output(['ffmpeg','-v','error','-threads','1','-ss',str(offset),'-i',str(video),'-t','6','-vf','crop=24:24:628:305,fps=25','-pix_fmt','rgb24','-f','rawvideo','-'])
    pixels=np.frombuffer(frames,dtype=np.uint8).reshape(-1,24,24,3).mean((1,2))
    mask=(pixels[:,0]<pixels[:,2]) if blue else (pixels[:,0]>pixels[:,2])
    indices=np.where(mask[:-1]&mask[1:])[0]
    if len(indices) and indices[0]: delay.append(int(indices[0])*40)
print('iris offsets in ms',delay)
if not delay:raise ValueError("Inspect alignment manually")
ms=round(np.median(delay))
print('master audio start in ms',ms)
subprocess.run(['ffmpeg','-y','-v','error','-i',str(video),'-i',str(sound),'-af',f'adelay={ms}:all=1,apad','-shortest','-ss',str(max(0,ms/1000-1.62)),'-c:v','libx264','-threads','2','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',sys.argv[2]],check=True)
