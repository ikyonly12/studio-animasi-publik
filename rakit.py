# Periksa kelengkapan frame, buat suara, lalu gabung jadi mp4.
import json,glob,subprocess,sys,os
gagal=0
for k in 'bara porselen badai gerhana arkade'.split():
    n=round(json.load(open(f'out/{k}.json'))['dur']*24);ada={int(os.path.basename(p)[:4]) for p in glob.glob(f'out/frames/{k}/*.jpg')}
    hilang=[i for i in range(n) if i not in ada];print(k,n,'frame, hilang',hilang,flush=True)
    if hilang:gagal=1;continue
    subprocess.run([sys.executable,'bunyi.py',k],check=True)
    subprocess.run(['ffmpeg','-y','-v','error','-framerate','24','-i',f'out/frames/{k}/%04d.jpg','-i',f'out/{k}.wav','-c:v','libx264','-preset','slow','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-movflags','+faststart',f'out/{k}.mp4'],check=True)
sys.exit(gagal)
