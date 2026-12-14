"""Build the illustrated METI closing film and its original instrumental score."""
from pathlib import Path
from tempfile import TemporaryDirectory
import math
import subprocess
import wave

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
WIDTH, HEIGHT, FPS = 960, 540, 24
SCENES = [
    ("fuji-night.webp", "Japan, Together", "METI CONNECT 2026", 5),
    ("journal-group.webp", "A weekend with friends", "WINTER IN SAPPORO", 5),
    ("journal-festival.webp", "Under the winter lights", "TOKYO AFTER DARK", 5),
    ("journal-temple.webp", "The long way home", "A QUIET MORNING IN KYOTO", 5),
    ("journal-colleagues.webp", "One more night together", "AROUND THE TABLE IN OSAKA", 5),
    ("fuji-night.webp", "Until we meet again", "MERRY CHRISTMAS & HAPPY NEW YEAR", 6),
]
DURATION = sum(scene[-1] for scene in SCENES)
SAMPLE_RATE = 44100


def font(*names, size):
    for name in names:
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default(size=size)


TITLE = font("georgiab.ttf", "DejaVuSerif-Bold.ttf", size=54)
SMALL = font("arial.ttf", "DejaVuSans.ttf", size=18)


def score(path):
    beat = 0.69
    stereo = np.zeros((DURATION * SAMPLE_RATE, 2), dtype=np.float32)
    chords = [(55,59,62),(54,57,62),(52,55,59),(48,52,55),
              (55,59,62),(54,57,62),(52,55,59),(48,52,55),
              (53,57,60),(50,54,57),(55,59,62)]
    melody = [[74,71,69],[69,66,62],[67,71,74],[76,74,71],
              [74,79,78],[74,69,66],[67,71,74],[72,71,67],
              [69,72,77],[76,74,69],[71,74,79]]

    def note(midi,start,seconds,volume,pan,soft=False):
        position = int(start*SAMPLE_RATE)
        length = min(int(seconds*SAMPLE_RATE),len(stereo)-position)
        if length <= 0:
            return
        t = np.arange(length)/SAMPLE_RATE
        phase = 2*np.pi*440*2**((midi-69)/12)*t
        signal = np.sin(phase)+0.25*np.sin(phase*2.001)+0.1*np.sin(phase*3)
        attack = 0.09 if soft else 0.021
        envelope = np.minimum(t/attack,1)*np.exp(-t*(1.05 if soft else 2.6))
        envelope *= np.minimum((seconds-t)/0.22,1).clip(0,1)
        values = signal*envelope*volume
        stereo[position:position+length,0] += values*math.sqrt(1-pan)
        stereo[position:position+length,1] += values*math.sqrt(pan)

    for i,(chord,line) in enumerate(zip(chords,melody)):
        start = i*4*beat
        note(chord[0]-12,start,2.8,0.16,0.38,True)
        for j,tone in enumerate(chord):
            note(tone,start+j*0.14,2.7,0.065,0.2+j*0.29,True)
        for j,(tone,offset) in enumerate(zip(line,(0.5,1.5,2.55))):
            note(tone,start+offset*beat,1.9,0.16,0.42+j*0.07)
            note(tone+12,start+offset*beat+0.02,1.1,0.018,0.77)
    tail = np.arange(len(stereo))/SAMPLE_RATE
    stereo *= np.minimum((DURATION-tail)/2.6,1)[:,None]
    shift = int(SAMPLE_RATE*0.19)
    stereo[shift:] += stereo[:-shift,::-1]*0.17
    with wave.open(str(path),"wb") as out:
        out.setparams((2,2,SAMPLE_RATE,0,"NONE","not compressed"))
        out.writeframes(np.asarray(stereo.clip(-1,1)*32767,dtype="<i2").tobytes())


def frames():
    gradient = Image.new("RGBA",(WIDTH,HEIGHT))
    alpha = np.linspace(36,154,HEIGHT,dtype=np.uint8)
    gradient.putalpha(Image.fromarray(np.repeat(alpha[:,None],WIDTH,axis=1)))
    for file,title,kicker,length in SCENES:
        source = Image.open(ASSETS/file).convert("RGB")
        for i in range(length*FPS):
            seconds = i/FPS
            scale = max(WIDTH/source.width,HEIGHT/source.height)*(1.02+0.07*seconds/length)
            width,height = WIDTH/scale,HEIGHT/scale
            x = (source.width-width)*0.5
            y = (source.height-height)*(0.43+seconds/length*0.07)
            frame = source.transform((WIDTH,HEIGHT),Image.Transform.EXTENT,(x,y,x+width,y+height),Image.Resampling.BICUBIC).convert("RGBA")
            frame = Image.alpha_composite(frame,gradient)
            painter = ImageDraw.Draw(frame)
            painter.text((WIDTH//2,HEIGHT//2+18),title,font=TITLE,anchor="mm",fill="#fff1e7",stroke_width=1,stroke_fill="#271326")
            painter.line((WIDTH//2-23,HEIGHT//2+58,WIDTH//2+23,HEIGHT//2+58),fill="#e9b186",width=1)
            painter.text((WIDTH//2,HEIGHT//2+85),kicker,font=SMALL,anchor="mm",fill="#f5ceb5")
            fade = min(1,seconds/0.6,(length-seconds)/0.55)
            if fade < 1:
                frame = Image.blend(Image.new("RGBA",frame.size,"#120d16"),frame,fade)
            yield frame.convert("RGB").tobytes()


def main():
    with TemporaryDirectory(prefix="meti-score-") as temp:
        audio = Path(temp)/"score.wav"
        score(audio)
        cmd = [
            imageio_ffmpeg.get_ffmpeg_exe(),"-hide_banner","-loglevel","error","-y",
            "-f","rawvideo","-pixel_format","rgb24","-video_size",f"{WIDTH}x{HEIGHT}","-framerate",str(FPS),"-i","pipe:0",
            "-i",str(audio),"-c:v","libx264","-crf","22","-preset","fast","-pix_fmt","yuv420p",
            "-c:a","aac","-b:a","128k","-movflags","+faststart",str(ASSETS/"farewell.mp4"),
        ]
        with subprocess.Popen(cmd,stdin=subprocess.PIPE) as process:
            try:
                for frame in frames():
                    process.stdin.write(frame)
            finally:
                process.stdin.close()
            if process.wait():
                raise RuntimeError("FFmpeg could not encode the farewell film")
    marks = ["WEBVTT",""]
    elapsed = 0
    for _,title,kicker,length in SCENES:
        end = elapsed+length
        timestamp = lambda value: f"00:{value//60:02d}:{value%60:02d}.000"
        marks += [f"{timestamp(elapsed)} --> {timestamp(end)}",title,f"{kicker} · Original instrumental music",""]
        elapsed = end
    (ASSETS/"farewell.vtt").write_text("\n".join(marks),encoding="utf-8")


if __name__ == "__main__":
    main()
