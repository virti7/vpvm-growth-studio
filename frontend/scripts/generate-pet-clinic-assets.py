"""Generate fictional Pet Clinic supporting screens from the supplied cover.

Run with Pillow installed. The original cover is kept in public/work/pet-clinic.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[1] / "public"
OUT = ROOT / "work" / "pet-clinic"
cover = Image.open(OUT / "01-hero.png").convert("RGB")
photo = cover.crop((805, 105, 1580, 815))
green, ink, cream, muted = "#124e40", "#202420", "#f5eee6", "#53635c"
font_dir = Path("C:/Windows/Fonts")

def font(size, serif=False, bold=False):
    name = "georgiab.ttf" if serif and bold else "georgia.ttf" if serif else "arialbd.ttf" if bold else "arial.ttf"
    return ImageFont.truetype(str(font_dir / name), size)

def base(active):
    im = Image.new("RGB", (1586, 992), "#fffdf9")
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 1586, 100), fill=cream)
    d.text((58, 22), "Pet Clinic", font=font(40, True, True), fill=green)
    for x, label in [(550, "Home"), (700, "Services"), (875, "About"), (1030, "Contact")]:
        d.text((x, 35), label, font=font(25, bold=label == active), fill=green if label == active else ink)
    d.rounded_rectangle((1240, 17, 1535, 79), radius=30, fill=green)
    d.text((1273, 34), "Book Appointment", font=font(25, bold=True), fill="white")
    return im, d

def image_at(im, box, crop=None):
    source = photo if crop is None else photo.crop(crop)
    im.paste(ImageOps.fit(source, (box[2]-box[0], box[3]-box[1]), centering=(.5, .4)), box[:2])

def save(im, name):
    im.save(OUT / name, optimize=True)

im, d = base("Services")
d.text((70, 145), "Care for every stage", font=font(57, True, True), fill=ink)
d.text((73, 228), "Explore the care options in this veterinary website demo.", font=font(27), fill=muted)
for i, (title, desc, crop) in enumerate([
    ("Wellness checks", "Routine visits and preventive guidance.", (0, 0, 440, 500)),
    ("Diagnostics", "Support for informed care decisions.", (310, 100, 775, 640)),
    ("Preventive care", "Planning for your pet’s everyday health.", None),
]):
    x = 70 + i * 490
    d.rounded_rectangle((x, 320, x+455, 865), radius=24, fill=cream)
    image_at(im, (x+16, 336, x+439, 660), crop)
    d.text((x+25, 692), title, font=font(31, True, True), fill=green)
    d.text((x+25, 753), desc, font=font(20), fill=muted)
save(im, "02-services.png")

im, d = base("About")
d.text((70, 140), "Clinic facilities gallery", font=font(57, True, True), fill=ink)
d.text((73, 225), "A visual introduction to the care environment.", font=font(27), fill=muted)
for box, crop, title in [
    ((70, 320, 780, 800), None, "Care room"),
    ((815, 320, 1515, 800), (0, 0, 450, 610), "Clinical setting"),
]:
    image_at(im, box, crop)
    d.text((box[0], 830), title, font=font(30, True, True), fill=green)
save(im, "03-gallery.png")

im, d = base("Contact")
image_at(im, (800, 100, 1586, 992))
d.text((70, 165), "Book an appointment", font=font(52, True, True), fill=ink)
d.text((73, 250), "Tell us about your pet’s visit.", font=font(26), fill=muted)
for i, label in enumerate(["Your name", "Pet name", "Visit type", "Enquiry details"]):
    y = 330 + i * 120
    d.text((74, y), label, font=font(22, bold=True), fill=ink)
    d.rounded_rectangle((70, y+35, 735, y+91), radius=10, fill="white", outline="#c9d1c9", width=2)
d.rounded_rectangle((70, 850, 340, 914), radius=30, fill=green)
d.text((111, 868), "Send enquiry", font=font(25, bold=True), fill="white")
save(im, "04-booking.png")

im, d = base("Services")
d.text((70, 145), "Frequently asked questions", font=font(53, True, True), fill=ink)
for i, question in enumerate(["How do I request a visit?", "What should I bring?", "Can I ask about preventive care?", "How do I update an enquiry?"]):
    y = 270 + i * 148
    d.rounded_rectangle((70, y, 1515, y+118), radius=20, fill=cream)
    d.text((105, y+35), question, font=font(30, bold=True), fill=ink)
    d.text((1435, y+27), "+", font=font(40), fill=green)
save(im, "05-faq.png")

(ROOT / "bento").mkdir(exist_ok=True)
cover.resize((800, 500)).save(ROOT / "bento" / "pet-clinic-home.webp", quality=88)
Image.open(OUT / "02-services.png").resize((800, 500)).save(ROOT / "bento" / "pet-clinic-services.webp", quality=88)
photo.save(ROOT / "process" / "pet-clinic-hero.webp", quality=88)
