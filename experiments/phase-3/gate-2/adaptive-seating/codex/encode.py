"""Encode every source frame at authored cadence, with one-pixel padding for compatible gameplay playback."""
from pathlib import Path
import subprocess,sys,json
out=Path(sys.argv[1])
for view in ('close','game'):
    files=sorted((out/view).glob('frame-*.png'))
    assert len(files)==241 and files[-1].name=='frame-0241.png'
    target=out/(view+'.mp4')
    args=['ffmpeg','-hide_banner','-loglevel','error','-y','-framerate','24','-start_number','1','-i',str(out/view/'frame-%04d.png'),'-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2:0:0','-c:v','libx264','-threads','2','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',str(target)]
    subprocess.run(args,check=True)
    r=subprocess.check_output(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=width,height,r_frame_rate,nb_read_frames,duration','-of','json',str(target)])
    stream=json.loads(r)['streams'][0]
    assert stream['nb_read_frames']=='241' and stream['r_frame_rate']=='24/1'
    print(view,stream)
