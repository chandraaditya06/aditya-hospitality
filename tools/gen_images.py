#!/usr/bin/env python3
"""Generates 100 original colourful SVG illustrations (10 categories x 10) into ../images"""
import colorsys, math, random, pathlib
OUT = pathlib.Path(__file__).resolve().parent.parent / "images"
OUT.mkdir(exist_ok=True)
W, H = 800, 600

def hx(h, s, l):
    r, g, b = colorsys.hls_to_rgb((h % 360) / 360, l, s)
    return "#%02x%02x%02x" % (int(r*255), int(g*255), int(b*255))

def palette(r):
    h = r.random() * 360
    return dict(
        a=hx(h, .75, .55), b=hx(h+40, .8, .6), c=hx(h+180, .7, .55),
        d=hx(h+300, .75, .6), light=hx(h+20, .6, .93), dark=hx(h+220, .5, .18),
        sky1=hx(h+190, .7, .72), sky2=hx(h+30, .85, .8))

def svg(body, defs=""):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice"><defs>{defs}</defs>{body}</svg>'

def grad(id_, c1, c2, vertical=True):
    x2, y2 = ("0", "1") if vertical else ("1", "0")
    return f'<linearGradient id="{id_}" x1="0" y1="0" x2="{x2}" y2="{y2}"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>'

def sun(r, p, x=None, y=None, rad=None):
    x = x or r.randint(120, 680); y = y or r.randint(70, 200); rad = rad or r.randint(40, 80)
    return f'<circle cx="{x}" cy="{y}" r="{rad*1.8}" fill="{p["b"]}" opacity=".25"/><circle cx="{x}" cy="{y}" r="{rad}" fill="#fff4b8"/>'

def rooms(r, p):
    pillow = "".join(f'<rect x="{250+i*140}" y="330" width="120" height="50" rx="20" fill="{p["light"]}"/>' for i in range(r.randint(2, 3)))
    frames = "".join(f'<rect x="{60+i*60}" y="90" width="44" height="{r.randint(44,70)}" fill="{r.choice([p["b"],p["c"],p["d"]])}" stroke="#fff" stroke-width="5"/>' for i in range(r.randint(1, 3)))
    return svg(f'''<rect width="800" height="600" fill="url(#w)"/><rect y="470" width="800" height="130" fill="{p["dark"]}" opacity=".85"/>
<rect x="520" y="70" width="210" height="220" fill="url(#sky)" stroke="#fff" stroke-width="10"/>{sun(r,p,625,150,34)}
<line x1="625" y1="70" x2="625" y2="290" stroke="#fff" stroke-width="6"/><line x1="520" y1="180" x2="730" y2="180" stroke="#fff" stroke-width="6"/>
{frames}
<rect x="200" y="290" width="420" height="70" rx="12" fill="{p["dark"]}"/><rect x="170" y="340" width="480" height="150" rx="22" fill="{p["a"]}"/>
<rect x="170" y="400" width="480" height="90" rx="14" fill="{p["b"]}"/>{pillow}
<rect x="130" y="380" width="40" height="100" rx="8" fill="{p["dark"]}"/><circle cx="110" cy="330" r="34" fill="#ffd54a"/><rect x="104" y="364" width="12" height="100" fill="{p["dark"]}"/>
<ellipse cx="690" cy="500" rx="60" ry="14" fill="{p["c"]}"/>''',
        grad("w", p["light"], p["sky2"]) + grad("sky", p["sky1"], p["sky2"]))

def pool(r, p):
    waves = "".join(f'<path d="M0 {y} q 50 -22 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0 t 100 0" stroke="#fff" stroke-opacity=".5" stroke-width="4" fill="none" transform="translate({r.randint(-40,0)},0)"/>' for y in range(400, 560, 28))
    lounge = "".join(f'<g transform="translate({90+i*210},{r.randint(335,360)})"><rect width="130" height="18" rx="8" fill="{r.choice([p["d"],p["a"],p["b"]])}"/><rect x="0" y="-40" width="26" height="46" rx="8" transform="rotate(-25 0 0)" fill="{p["d"]}"/></g>' for i in range(3))
    return svg(f'''<rect width="800" height="600" fill="url(#sky)"/>{sun(r,p)}
<rect x="60" y="200" width="680" height="120" fill="{p["light"]}"/>{"".join(f'<rect x="{90+i*80}" y="225" width="46" height="60" fill="{p["c"]}"/>' for i in range(8))}
<rect y="320" width="800" height="280" fill="#f6e9d2"/><rect x="40" y="380" width="720" height="190" rx="40" fill="url(#pw)"/>{waves}
{lounge}<line x1="690" y1="250" x2="690" y2="360" stroke="{p["dark"]}" stroke-width="6"/><path d="M610 255 q80 -80 160 0z" fill="{p["d"]}"/>''',
        grad("sky", p["sky1"], p["sky2"]) + grad("pw", "#5fe0ff", p["c"]))

def dining(r, p):
    plates = "".join(f'<circle cx="{x}" cy="{y}" r="85" fill="#fff"/><circle cx="{x}" cy="{y}" r="60" fill="{r.choice([p["b"],p["d"],p["a"]])}"/><circle cx="{x}" cy="{y}" r="30" fill="{r.choice(["#7bd389","#ff8a5c","#ffd54a"])}"/><rect x="{x-120}" y="{y-60}" width="8" height="120" rx="4" fill="#ccc"/><rect x="{x+112}" y="{y-60}" width="8" height="120" rx="4" fill="#ccc"/>' for x, y in [(220,190),(580,190),(220,430),(580,430)])
    return svg(f'''<rect width="800" height="600" fill="{p["dark"]}"/><rect x="20" y="20" width="760" height="560" rx="30" fill="url(#t)"/>
{plates}<circle cx="400" cy="310" r="46" fill="{p["c"]}"/>{"".join(f'<ellipse cx="400" cy="310" rx="46" ry="16" fill="{p["d"]}" transform="rotate({a} 400 310)"/>' for a in range(0,180,45))}<circle cx="400" cy="310" r="10" fill="#ffd54a"/>
<circle cx="345" cy="300" r="22" fill="#ffffff55" stroke="#fff" stroke-width="3"/><circle cx="455" cy="320" r="22" fill="#ffffff55" stroke="#fff" stroke-width="3"/>''',
        grad("t", p["a"], p["d"]))

def spa(r, p):
    stones = "".join(f'<ellipse cx="400" cy="{470-i*58}" rx="{150-i*24}" ry="30" fill="{r.choice([p["dark"],p["c"],p["b"],"#8a8d91"])}"/>' for i in range(r.randint(3, 5)))
    petals = "".join(f'<ellipse cx="{150+k}" cy="470" rx="22" ry="62" fill="{r.choice([p["d"],"#ffb3d1",p["a"]])}" transform="rotate({a} {150+k} 500)"/>' for a in range(-70, 80, 28) for k in [0])
    cand = "".join(f'<rect x="{x}" y="430" width="34" height="60" rx="6" fill="{p["light"]}"/><ellipse cx="{x+17}" cy="415" rx="8" ry="16" fill="#ffb300"/>' for x in (590, 650, 710))
    rip = "".join(f'<ellipse cx="400" cy="520" rx="{110+i*50}" ry="{20+i*8}" fill="none" stroke="#fff" stroke-opacity="{.6-i*.12}" stroke-width="4"/>' for i in range(4))
    return svg(f'<rect width="800" height="600" fill="url(#g)"/><rect y="470" width="800" height="130" fill="{p["c"]}" opacity=".5"/>{rip}{stones}{petals}{cand}<circle cx="400" cy="90" r="50" fill="#fff" opacity=".6"/>', grad("g", p["sky2"], p["light"]))

def beach(r, p):
    boat = f'<path d="M{(bx:=r.randint(120,560))} 380 h120 l-20 30 h-80z" fill="{p["d"]}"/><path d="M{bx+60} 380 v-80 l50 70z" fill="#fff"/>'
    palm = f'<path d="M660 600 q-20 -150 20 -260" stroke="{p["dark"]}" stroke-width="16" fill="none"/>' + "".join(f'<path d="M680 340 q{dx} {dy} {dx*2} {dy+40}" stroke="#2fbf71" stroke-width="14" fill="none" stroke-linecap="round"/>' for dx, dy in [(-90,-50),(-60,-20),(80,-50),(60,-20),(0,-80)])
    return svg(f'''<rect width="800" height="600" fill="url(#sky)"/>{sun(r,p)}<rect y="360" width="800" height="140" fill="url(#sea)"/>
{"".join(f'<path d="M0 {y} q50 -18 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0" stroke="#fff" stroke-opacity=".5" stroke-width="4" fill="none"/>' for y in (390,430,470))}
{boat}<path d="M0 500 q400 -70 800 0 v100 h-800z" fill="#f6dca5"/>{palm}''', grad("sky", p["sky1"], p["sky2"]) + grad("sea", p["c"], p["a"]))

def mountains(r, p):
    layers = ""
    for i in range(4):
        y = 250 + i * 80; pts = [(0, 600), (0, y)]; x = 0
        while x < 800:
            x += r.randint(70, 150); pts.append((min(x, 800), y - r.randint(40, 130 - i*15)))
        pts.append((800, 600)); col = [p["d"], p["b"], p["a"], p["c"]][i]
        layers += f'<polygon points="{" ".join(f"{a},{b}" for a, b in pts)}" fill="{col}" opacity="{.55+i*.15}"/>'
    stars = "".join(f'<circle cx="{r.randint(0,800)}" cy="{r.randint(0,200)}" r="{r.random()*2+1}" fill="#fff"/>' for _ in range(25))
    return svg(f'<rect width="800" height="600" fill="url(#sky)"/>{stars}{sun(r,p)}{layers}', grad("sky", p["dark"], p["sky2"]))

def city(r, p):
    b = ""; x = 0
    while x < 800:
        w = r.randint(50, 110); h = r.randint(140, 380); col = r.choice([p["dark"], p["a"], p["c"], p["d"]])
        b += f'<rect x="{x}" y="{600-h}" width="{w}" height="{h}" fill="{col}"/>'
        for wy in range(600-h+18, 585, 30):
            for wx in range(x+10, x+w-14, 22):
                if r.random() > .4: b += f'<rect x="{wx}" y="{wy}" width="10" height="14" fill="#ffe38a"/>'
        x += w
    return svg(f'<rect width="800" height="600" fill="url(#sky)"/><circle cx="{r.randint(100,700)}" cy="110" r="46" fill="#fff6c9"/>{b}', grad("sky", p["dark"], p["b"]))

def lobby(r, p):
    arches = "".join(f'<path d="M{x} 470 v-210 a70 70 0 0 1 140 0 v210z" fill="url(#ar)"/>' for x in (60, 330, 600))
    floor = "".join(f'<rect x="{x}" y="{470+y}" width="50" height="{30 if y<60 else 40}" fill="{p["light"] if (x//50+y//30)%2 else p["dark"]}" opacity=".9"/>' for x in range(0, 800, 50) for y in (0, 30, 60, 90))
    plant = lambda x: f'<rect x="{x}" y="440" width="40" height="40" fill="{p["d"]}"/>' + "".join(f'<ellipse cx="{x+20}" cy="{405}" rx="12" ry="40" fill="#2fbf71" transform="rotate({a} {x+20} 440)"/>' for a in (-40, 0, 40))
    return svg(f'''<rect width="800" height="600" fill="{p["light"]}"/>{arches}{floor}
<line x1="400" y1="0" x2="400" y2="100" stroke="{p["dark"]}" stroke-width="4"/><path d="M330 100 h140 l-30 50 h-80z" fill="#ffd54a"/>{"".join(f'<circle cx="{x}" cy="165" r="8" fill="#ffd54a"/>' for x in range(345, 460, 28))}
<rect x="250" y="380" width="300" height="100" rx="8" fill="{p["a"]}"/><rect x="240" y="368" width="320" height="22" fill="{p["dark"]}"/>{plant(90)}{plant(670)}''', grad("ar", p["b"], p["d"]))

def garden(r, p):
    fl = ""
    for _ in range(r.randint(14, 22)):
        x, y, s = r.randint(30, 770), r.randint(300, 560), r.randint(14, 28); col = r.choice([p["a"], p["b"], p["d"], "#ff6b9a", "#ffd54a"])
        fl += f'<line x1="{x}" y1="{y}" x2="{x}" y2="{y+60}" stroke="#2f9e5f" stroke-width="5"/>' + "".join(f'<circle cx="{x+s*math.cos(a)}" cy="{y+s*math.sin(a)}" r="{s*.6}" fill="{col}"/>' for a in [i*math.pi/3 for i in range(6)]) + f'<circle cx="{x}" cy="{y}" r="{s*.45}" fill="#fff0a8"/>'
    return svg(f'''<rect width="800" height="600" fill="url(#sky)"/>{sun(r,p)}<path d="M0 300 q200 -60 400 0 t400 0 v300 h-800z" fill="#4cc77a"/><path d="M0 380 q200 -40 400 0 t400 0 v220 h-800z" fill="#2fbf71"/>
<path d="M330 600 q40 -140 140 -220 l30 20 q-80 90 -90 200z" fill="#f1dcb0"/>
<rect x="590" y="300" width="130" height="14" rx="6" fill="{p["c"]}"/><rect x="640" y="250" width="30" height="50" fill="{p["c"]}"/><ellipse cx="655" cy="245" rx="40" ry="12" fill="#7fe3ff"/>{fl}''', grad("sky", p["sky1"], p["sky2"]))

def events(r, p):
    balloons = "".join(f'<ellipse cx="{x}" cy="{y}" rx="38" ry="48" fill="{r.choice([p["a"],p["b"],p["c"],p["d"],"#ffd54a"])}"/><path d="M{x} {y+48} q-10 60 {r.randint(-30,30)} 130" stroke="#fff" stroke-opacity=".7" stroke-width="3" fill="none"/>' for x, y in [(r.randint(60,740), r.randint(110,300)) for _ in range(9)])
    confetti = "".join(f'<rect x="{r.randint(0,790)}" y="{r.randint(0,590)}" width="10" height="{r.randint(10,22)}" fill="{r.choice([p["a"],p["b"],p["c"],p["d"],"#ffd54a","#fff"])}" transform="rotate({r.randint(0,180)} 400 300)"/>' for _ in range(70))
    lights = '<path d="M0 60 q200 70 400 0 t400 0" stroke="#fff" stroke-width="3" fill="none"/>' + "".join(f'<circle cx="{x}" cy="{60+math.sin(x/400*math.pi*2)*0+ (35*math.sin(x/200*math.pi))}" r="7" fill="#ffe38a"/>' for x in range(20, 800, 40))
    return svg(f'<rect width="800" height="600" fill="url(#bg)"/>{lights}{confetti}{balloons}<rect y="500" width="800" height="100" fill="{p["dark"]}"/><rect x="200" y="470" width="400" height="40" rx="6" fill="{p["b"]}"/>', grad("bg", p["dark"], p["d"]))

CATS = [("rooms", rooms), ("pool", pool), ("dining", dining), ("spa", spa), ("beach", beach),
        ("mountains", mountains), ("city", city), ("lobby", lobby), ("garden", garden), ("events", events)]
for ci, (name, fn) in enumerate(CATS):
    for n in range(1, 11):
        r = random.Random(ci * 1000 + n * 17); p = palette(r)
        (OUT / f"{name}-{n:02d}.svg").write_text(fn(r, p), encoding="utf-8")
print("generated", len(list(OUT.glob("*.svg"))), "images")
