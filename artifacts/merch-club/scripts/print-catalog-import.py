#!/usr/bin/env python3
"""Import public Soardist product facts. Cost never goes into the public snapshot.
Run with an optional downloaded products.json array, or fetch the public catalog.
The API rechecks supplier prices when a buyer requests an estimate.
"""
import datetime, html, json, pathlib, re, sys, urllib.request
from decimal import Decimal, ROUND_HALF_UP
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parents[1]
class Facts(HTMLParser):
    def __init__(self):
        super().__init__(); self.lines=[]; self.buf=[]; self.links=[]; self.href=None; self.ignore=0
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag in ('script','style'): self.ignore+=1
        if tag in ('p','li','h2','h3','h4','tr','br'): self.flush()
        if tag=='a': self.href=a.get('href')
    def handle_endtag(self,tag):
        if tag in ('script','style'): self.ignore=max(0,self.ignore-1)
        if tag=='a' and self.href:
            if re.search(r'template|instruction|assembly|\.pdf(?:\?|$)',self.href+' '+''.join(self.buf),re.I):
                self.links.append({'label':' '.join(self.buf).strip() or 'Artwork template','url':self.href})
            self.href=None
        if tag in ('p','li','h2','h3','h4','tr'): self.flush()
    def handle_data(self,data):
        if not self.ignore:self.buf.append(data)
    def flush(self):
        s=re.sub(r'\s+',' ',html.unescape(' '.join(self.buf))).strip();self.buf=[]
        if len(s)>12 and '$' not in s and not re.search(r'soardist|b2sign|download template|warranty|factory.s discretion',s,re.I):self.lines.append(s)

def money(value):return int((Decimal(str(value))*100/Decimal('.60')).quantize(Decimal('1'),rounding=ROUND_HALF_UP))
def category(p):
    t=(p['title']+' '+p['handle']).lower()
    if 'yardsigns' in p['tags'] or 'yard-sign' in t:return 'Yard Signs'
    if re.search(r'tradeshow.kit|booth.solution|tradeshow-kit|trade.show.kit',t):return 'Booth Kits'
    if re.search(r'table|throw|runner',t):return 'Table Covers'
    if re.search(r'tent|canopy|gazebo|umbrella',t):return 'Tents & Canopies'
    if re.search(r'flag|feather|teardrop',t):return 'Flags'
    if re.search(r'backlit|back-lit|lightbox|led|seg.',t):return 'Lightboxes & SEG'
    if re.search(r'backdrop|backwall|back.wall|fabric.display|popup|pop.up|tension.fabric',t):return 'Backdrops & Displays'
    if re.search(r'banner',t):return 'Banners & Stands'
    if re.search(r'podium|counter|literature|brochure|rack|shelf',t):return 'Counters & Accessories'
    if re.search(r'sticker|label|decal|adhesive|vinyl|wrap',t):return 'Stickers & Graphics'
    if re.search(r'frame|sign|coroplast|board|aluminum|styrene|pvc|gatorfoam|canvas|poster',t):return 'Signs & Prints'
    return 'Event Essentials'

BENEFITS={
 'Yard Signs':('Put your name on the map.','Turn a job well done, a grand opening or a local campaign into a reason to remember your brand. Clear messaging puts your name where your next customer is already looking.'),
 'Booth Kits':('Walk in with a presence.','Give your team a coordinated setup that makes your brand easier to spot and your space easier to approach. Choose a configuration that fits your floor plan and the way you meet customers.'),
 'Table Covers':('Your table. Your territory.','Turn an ordinary event table into a clear point of contact for your brand. Carry a consistent look from recruiting fairs and community events to your next trade show.'),
 'Tents & Canopies':('Give your brand a home base.','Create a recognizable gathering spot at outdoor events, pop-ups and community activations. Bring your brand above the crowd and make it easier for visitors to find your team.'),
 'Flags':('Catch an eye. Start a conversation.','Make your location or event space easier to find with a branded display that reads from a distance. Build a coordinated look around the message you want people to remember.'),
 'Lightboxes & SEG':('Put your brand in the spotlight.','Give your message a defined place in your event space. Pair a display configuration with artwork that helps visitors understand who you are before the first conversation.'),
 'Backdrops & Displays':('Make the background work harder.','Set the scene for better brand moments. Create a recognizable backdrop for conversations, photographs and presentations, with artwork built around your message.'),
 'Banners & Stands':('A bigger stage for your message.','Help people find the point, and your people. Put the right message in the right place at events, in your lobby or wherever your next conversation starts.'),
 'Counters & Accessories':('Every detail pulls its weight.','Bring more purpose to your event setup. Choose the supporting pieces that help your team welcome visitors, present information and keep your brand looking considered.'),
 'Stickers & Graphics':('Make more surfaces say your name.','Carry a consistent brand into the details people see and touch. Match the format and material to the surface, setting and job you need it to do.'),
 'Signs & Prints':('Give your message a place to land.','Turn the space around your business into a useful brand touchpoint. Choose a print format that makes your message clear and helps people take the next step.'),
 'Event Essentials':('Small details. Complete presence.','Build a more considered event experience with supporting pieces selected around your brand, your team and the people you want to reach.'),
}

def convert(p):
    cat=category(p);f=Facts();f.feed(p.get('body_html') or '');f.flush()
    unconfigured = len(p['variants']) == 1 and p['variants'][0]['title'] == 'Default Title'
    requires_quote = bool(re.search(r'per\s*ft|per\s*sq|ft[²2]', p['title'], re.I)) or (unconfigured and bool(re.search(r'minimum size|maximum size|custom sizes?',p.get('body_html',''),re.I))) or p['product_type']=='PD Custom Product'
    options=[{'name':o['name'],'values':o['values']} for o in p['options'] if o['name']!='Title']
    variants=[]
    for i,v in enumerate(p['variants']):
        values=[v.get('option'+str(n+1)) or '' for n in range(len(options))]
        qty=1;fixed=False;basis='item'
        for o,val in zip(options,values):
            sheet=re.search(r'\((\d+)\s+per\s+sheet\)',val,re.I)
            if sheet:qty=int(sheet[1]);basis='sheet'
            if re.fullmatch(r'qty|quantity',o['name'],re.I) and re.fullmatch(r'\d+',val):qty=int(val);fixed=True;basis='bundle'
        # Explicit box/pack quantities belong to the whole product, not one piece.
        pack=re.search(r'(?:box\s*\(\s*|box\s+of\s+|pack\s+of\s+)(\d+)',p['title'],re.I)
        if pack and qty==1:qty=int(pack[1]);basis='pack'
        cents=money(v['price']) if Decimal(v.get('price','0'))>0 and not requires_quote else None
        variants.append({'id':str(v['id']),'label':v['title'],'values':values,'packSize':qty,'fixedQuantity':fixed,
            'unitLabel':'sign' if cat=='Yard Signs' and 'stake' not in p['title'].lower().replace('h-stake','') else 'item',
            'basis':basis,'sellingPackCents':cents,'available':bool(v.get('available')),
            'image':(v.get('featured_image') or {}).get('src')})
    title=re.sub(r'\s*#\s*\w+\s*$','',p['title']).strip()
    title=re.sub(r'\s*[–—-]\s*24.Hour Printing','',title,flags=re.I)
    title=re.sub(r'\s+',' ',title)
    links=[]
    mismatched = p['handle'] == 'yard-sign-and-h-stake-24-x-36'
    if mismatched: f.lines=[line for line in f.lines if not re.search(r'24[\"\'’ ]*\s*x\s*18', line, re.I)]
    for l in f.links:
        if l['url'].startswith('//'):l['url']='https:'+l['url']
        if mismatched and re.search(r'24x18', l['url'], re.I): continue
        if l['url'].startswith('https://') and l['url'] not in [x['url'] for x in links]:links.append(l)
    return {'id':'soardist:'+p['handle'],'handle':p['handle'],'title':title,'supplier':'soardist','category':cat,'requiresQuote':requires_quote,
        'section':'yard-signs' if cat=='Yard Signs' else 'trade-show','sku':next((v.get('sku') for v in p['variants'] if v.get('sku')),''),
        'headline':BENEFITS[cat][0],'description':BENEFITS[cat][1],
        'facts':list(dict.fromkeys(f.lines))[:24], 'templates':links[:12],
        'images':[{'src':i['src'],'alt':title,'width':i.get('width',1200),'height':i.get('height',1200)} for i in p['images'][:12]],
        'options':options,'variants':variants}

def main():
    if len(sys.argv)>1:raw=json.loads(pathlib.Path(sys.argv[1]).read_text())
    else:
        raw=[]
        for page in range(1,20):
            batch=json.load(urllib.request.urlopen(f'https://b2b.soardistusa.com/products.json?limit=250&page={page}',timeout=30))['products'];raw+=batch
            if len(batch)<250:break
    excluded=[];products=[]
    for p in raw:
        t=(p['title']+' '+p['handle']).lower()
        if not p['images'] or re.search(r'store.credit|e-commerce-website|which-products|jersey|t-shirt|polo.shirt|hoodie|tank.top|sweatshirt|zipper.jacket|cycling|sleeveless|crew.neck|v.neck|pet.bandana',t):
            excluded.append(p['handle']);continue
        products.append(convert(p))
    out=ROOT/'src/print/catalog.json';out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps({'importedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'source':'https://b2b.soardistusa.com/products.json','priceStatus':'published-catalog-estimate','products':products},ensure_ascii=False,separators=(',',':')))
    print(json.dumps({'imported':len(products),'yardSigns':sum(p['section']=='yard-signs' for p in products),'excluded':len(excluded)}))
if __name__=='__main__':main()
