"""Build the organizer's PDF. The PDF and real participant data stay outside the website."""
import argparse
from io import BytesIO
import json
from pathlib import Path

import pymupdf as fitz
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
CONTENT = json.loads((ROOT / "content.js").read_text(encoding="utf-8-sig").split("=", 1)[1].strip().rstrip(";"))
PREFS = {pref["id"]: pref for pref in json.loads((ASSETS / "japan-data.js").read_text(encoding="utf-8-sig").split("=", 1)[1].strip().rstrip(";"))}
W, H = 595, 842
INK = (0.98,0.94,0.91)
MUTED = (0.78,0.72,0.78)
ACCENT = (0.97,0.63,0.68)
GOLD = (0.92,0.75,0.59)
BG = (0.075,0.055,0.093)
SOFT = (0.135,0.105,0.155)


def font_file(names):
    for name in names:
        path = Path(name)
        if path.is_file():
            return str(path)
    return None


SERIF = font_file(["C:/Windows/Fonts/georgiab.ttf","/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"])
SANS = font_file(["C:/Windows/Fonts/arial.ttf","/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"])
DISPLAY = fitz.Font(fontfile=SERIF) if SERIF else fitz.Font("Times-Bold")
BODY = fitz.Font(fontfile=SANS) if SANS else fitz.Font("Helvetica")
CJK = fitz.Font("cjk")


def measure(text,font,size):
    return sum((font if font.has_glyph(ord(ch)) else CJK).glyph_advance(ord(ch))*size for ch in text)


def text(page,x,y,string,size=12,color=INK,font=BODY):
    writer = fitz.TextWriter(page.rect)
    groups = []
    for ch in string:
        chosen = font if font.has_glyph(ord(ch)) else CJK
        if groups and groups[-1][0] is chosen:
            groups[-1][1] += ch
        else:
            groups.append([chosen,ch])
    for chosen,part in groups:
        writer.append((x,y),part,font=chosen,fontsize=size)
        x += measure(part,chosen,size)
    writer.write_text(page,color=color)


def lines(page,x,y,string,width,size=12,color=MUTED,font=BODY,leading=1.35):
    current = ""
    for word in string.split():
        joined = current+" "+word if current else word
        if measure(joined,font,size)>width and current:
            text(page,x,y,current,size,color,font)
            y += size*leading
            current = word
        else:
            current = joined
        while measure(current,font,size)>width and len(current)>1:
            divider = max(i for i in range(1,len(current)) if measure(current[:i],font,size)<=width)
            text(page,x,y,current[:divider],size,color,font)
            current = current[divider:]
            y += size*leading
    if current:
        text(page,x,y,current,size,color,font)
        y += size*leading
    return y


def box(page,rect,color):
    page.draw_rect(rect,color=None,fill=color)


def photo(page,rect,path,align=(0.5,0.39)):
    rect=fitz.Rect(rect)
    with Image.open(path) as image:
        cropped=ImageOps.fit(image.convert("RGB"),(round(rect.width*2),round(rect.height*2)),Image.Resampling.LANCZOS,centering=align)
        stream=BytesIO()
        cropped.save(stream,"JPEG",quality=91)
    page.insert_image(rect,stream=stream.getvalue())


def rule(page,x1,y,x2,color=GOLD):
    page.draw_line((x1,y),(x2,y),color=color,width=0.8)


def footer(page,label,number,sample):
    rule(page,42,789,553,ACCENT)
    text(page,42,812,label.upper(),9,MUTED)
    text(page,553-measure(str(number),BODY,10),812,str(number),10,GOLD)
    if sample:
        text(page,225,812,"ILLUSTRATED PREVIEW",9,GOLD)


def base(document,kicker,heading,number,sample):
    page=document.new_page(width=W,height=H)
    box(page,page.rect,BG)
    text(page,42,56,kicker.upper(),11,GOLD)
    text(page,42,106,heading,38,INK,DISPLAY)
    footer(page,"METI Connect 2026",number,sample)
    return page


def path_for(member,data_dir):
    path=Path(member.get("photo",""))
    return path if path.is_absolute() else data_dir/path


def cover(document,sample):
    page=document.new_page(width=W,height=H)
    box(page,page.rect,BG)
    photo(page,(0,0,W,600),ASSETS/"fuji-night.webp",(0.73,0.4))
    box(page,(0,470,W,842),BG)
    box(page,(42,440,553,468),(0.52,0.15,0.25))
    text(page,57,459,"METI CONNECT 2026   /   NOVEMBER 4 - DECEMBER 20",11,INK)
    text(page,42,539,"Japan Internship",49,INK,DISPLAY)
    text(page,42,598,"Yearbook.",53,ACCENT,DISPLAY)
    text(page,43,656,"Different Nations. One Journey. Lifelong Connections.",16,MUTED)
    text(page,43,683,"A participant-run record of the second in-person term.",12,MUTED)
    footer(page,"The winter edition",1,sample)


def placement_map(document,members,sample):
    page=base(document,"Placements across Japan","Internship map",2,sample)
    lines(page,42,137,"Host placements by prefecture. Reference points are used when a public office coordinate is unavailable.",500)
    svg=(ASSETS/"chapter-map.svg").read_text(encoding="utf-8")
    map_area=fitz.Rect(36,168,559,583)
    with fitz.open("svg",svg.encode()) as graphic:
        with fitz.open("pdf",graphic.convert_to_pdf()) as vector:
            box(page,map_area,SOFT)
            page.show_pdf_page(map_area,vector,0)
    points={}
    for member in members:
        pref=PREFS.get(member.get("prefecture"))
        if not pref:
            continue
        x,y=pref["x"],pref["y"]
        if pref["inset"]:
            x,y=x*(34/29)-138.793103,y*1.16+99.96
        try:
            lat,lon=float(member.get("latitude","")),float(member.get("longitude",""))
            projected=((lon-128)*34+125,(46.2-lat)*29+35)
            if -102<=projected[0]<=768 and 11<=projected[1]<=701:
                x,y=projected
        except (TypeError,ValueError):
            pass
        points[pref["id"]]=(pref,x,y)
    for pref,x,y in points.values():
        px=map_area.x0+(x+102)*(map_area.width/870)
        py=map_area.y0+(y-11)*(map_area.height/690)
        page.draw_circle((px,py),4.5,color=INK,fill=(0.65,0.16,0.3),width=1.1)
    text(page,42,613,"PREFECTURES WITH PROFILES IN THIS EDITION",10,GOLD)
    locations=", ".join(pref["name"] for pref,_,_ in sorted(points.values(),key=lambda value:value[0]["id"]))
    lines(page,42,640,locations or "No published placements in this edition.",500,14,INK)
    text(page,42,742,"Prefecture boundaries derived from Natural Earth.",9,MUTED)


def roster(document,members,data_dir,sample):
    batches=[members[i:i+4] for i in range(0,len(members),4)] or [[]]
    for offset,batch in enumerate(batches):
        page=base(document,"The November-December cohort","Meet the interns",3+offset,sample)
        if not batch:
            lines(page,42,149,"There are no approved profiles with PDF consent in this edition.",495)
        for i,member in enumerate(batch):
            x=42+i%2*260
            y=131+i//2*320
            box(page,(x,y,x+245,y+305),SOFT)
            picture=path_for(member,data_dir)
            box(page,(x+14,y+12,x+231,y+153),(0.94,0.9,0.87))
            if picture.is_file():
                photo(page,(x+66,y+12,x+179,y+153),picture,(0.5,0.33))
            cursor=lines(page,x+14,y+175,member["name"],217,16,INK,DISPLAY,1.12)
            if member.get("japaneseName"):
                cursor=lines(page,x+14,cursor+1,member["japaneseName"],217,10,ACCENT,leading=1.2)
            cursor=lines(page,x+14,cursor+3,member["role"],217,10,MUTED,leading=1.2)
            place=PREFS.get(member.get("prefecture"),{}).get("name","")
            company=" / ".join(value for value in [member.get("company"),member.get("city") or place] if value)
            cursor=lines(page,x+14,cursor+2,company,217,10,GOLD,leading=1.2)
            quote=member.get("quote")
            if quote:
                lines(page,x+14,cursor+7,'"'+quote+'"',217,10,INK,leading=1.2)
    return 3+len(batches)


def adventures(document,number,sample):
    stories=CONTENT["stories"]
    next_page=number
    for offset in range(0,len(stories),3):
        page=base(document,"A winter journal","Beyond the office",next_page,sample)
        for i,story in enumerate(stories[offset:offset+3]):
            top=135+i*201
            photo(page,(42,top,220,top+175),ROOT/story["image"])
            text(page,240,top+30,story["place"][0]+" / "+story["topic"][0].upper(),10,GOLD)
            next_line=lines(page,240,top+62,story["title"][0],309,24,INK,DISPLAY,1.16)
            lines(page,240,next_line+11,story["text"][0],300,12,MUTED)
        if CONTENT.get("illustrated"):
            text(page,42,764,"Illustrated chapters prepared for the cohort's field notes.",9,MUTED)
        next_page+=1
    return next_page


def closing(document,number,sample):
    page=base(document,"The cohort in motion","Japan, Together",number,sample)
    photo(page,(42,150,553,492),ASSETS/"fuji-night.webp",(0.68,0.38))
    text(page,42,565,"Merry Christmas",40,INK,DISPLAY)
    text(page,42,620,"& Happy New Year.",39,ACCENT,DISPLAY)
    lines(page,42,677,"To the interns, colleagues and hosts who shared this winter in Japan, thank you.",470,14,MUTED)
    text(page,42,737,"Program information  /  internshipprogram.go.jp/english/",10,GOLD)
    page.insert_link({"kind":fitz.LINK_URI,"from":fitz.Rect(41,722,400,745),"uri":"https://internshipprogram.go.jp/english/"})


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--profiles",type=Path,help="Private JSON array of approved records that have opted into the PDF")
    parser.add_argument("--output",type=Path,default=ROOT/"output/pdf/METI-Connect-2026-Illustrated-Preview.pdf")
    args=parser.parse_args()
    sample=args.profiles is None
    if sample:
        members, data_dir = CONTENT["sampleProfiles"], ROOT
    else:
        data_dir=args.profiles.resolve().parent
        raw=json.loads(args.profiles.read_text(encoding="utf-8-sig"))
        members=[member for member in raw if member.get("status")=="approved" and member.get("pdf") is True]
    document=fitz.open()
    document.set_metadata({"title":"METI Connect 2026 • Japan Internship Yearbook","author":"METI Connect 2026","subject":"November–December 2026 cohort"})
    cover(document,sample)
    placement_map(document,[] if sample else members,sample)
    number=roster(document,members,data_dir,sample)
    closing(document,adventures(document,number,sample),sample)
    args.output.parent.mkdir(parents=True,exist_ok=True)
    document.save(args.output,garbage=4,deflate=True)
    print(f"{len(document)} pages · {args.output}")


if __name__=="__main__":
    main()
