"""Conform a real MediaRecorder stream to its wall-clock timestamps.

Headless Chromium can deliver just 60 ms of Opus in 70-80 ms under load.
Don't let the muxer alternate short gaps with overlapping AAC packets.
Use a pitch-preserving stereo time map. No sounds are added or replaced.
"""
from ctypes import CDLL,c_void_p,c_double,c_uint,c_int,c_float,POINTER
import json,subprocess,wave
import numpy as np

def conform(source, output):
    def run(cmd):
        return subprocess.check_output(cmd)
    rate=48000
    packets=json.loads(run(['ffprobe','-v','error','-select_streams','a:0','-show_packets','-show_entries','packet=pts_time,duration_time','-of','json',str(source)]))['packets']
    pts=np.array([float(p['pts_time']) for p in packets])
    durations=np.array([float(p['duration_time']) for p in packets])
    raw=run(['ffmpeg','-v','error','-i',str(source),'-vn','-ac','2','-ar',str(rate),'-f','f32le','-'])
    samples=np.frombuffer(raw,'<f4').reshape(-1,2)
    n=len(samples)
    end=round((pts[-1]+durations[-1])*rate)
    print('Audio samples/clock',round(n/rate,3),round(end/rate,3),flush=True)
    # Median over a few packets rejects timestamp jitter. Markers about half a second apart.
    frames=np.cumsum(durations)-durations
    keys=np.arange(8,len(pts)-5,8)
    a=np.rint(frames[keys]*rate).astype('uint32')
    b=np.rint([np.median(pts[k-2:k+3])*rate for k in keys]).astype('uint32')
    assert (np.diff(b.astype('i8'))>0).all()
    rb=CDLL('librubberband.so.2')
    rb.rubberband_new.restype=c_void_p
    state=c_void_p(rb.rubberband_new(rate,2,0x10000000,c_double(end/n),c_double(1)))
    if not state:raise RuntimeError('rubberband initialization failed')
    rb.rubberband_set_expected_input_duration(state,n)
    rb.rubberband_set_key_frame_map(state,len(a),c_void_p(a.ctypes.data),c_void_p(b.ctypes.data))
    def channels(block):
        return (POINTER(c_float)*2)(*[x.ctypes.data_as(POINTER(c_float)) for x in block])
    result=[]
    for render in [False,True]:
        process=rb.rubberband_process if render else rb.rubberband_study
        for i in range(0,n,4096):
            block=np.ascontiguousarray(samples[i:i+4096].T)
            process(state,channels(block),block.shape[1],int(i+4096>=n))
            while render:
                count=rb.rubberband_available(state)
                if count<=0:break
                buf=np.empty((2,count),dtype='f4')
                got=rb.rubberband_retrieve(state,channels(buf),count)
                if got<=0:break
                result.append(buf[:,:got].T)
    rb.rubberband_delete(state)
    stereo=np.concatenate(result)
    print('Conformed',round(len(stereo)/rate,3),'peak',round(np.abs(stereo).max(),3),flush=True)
    assert abs(len(stereo)-end)<rate*.1
    with wave.open(str(output),'wb') as f:
        f.setparams((2,2,rate,0,'NONE','NONE'))
        f.writeframes(np.rint(np.clip(stereo,-1,1)*32767).astype('<i2').tobytes())

if __name__=="__main__":
    import sys
    conform(*sys.argv[1:3])
