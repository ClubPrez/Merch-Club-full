import { useContext, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearch } from 'wouter';
import { ArrowRight, Check, ChevronLeft, ChevronRight, FileCheck2, MapPin, PackageCheck, Search, ShieldCheck, Truck, Upload } from 'lucide-react';
import SEO from '@/components/seo';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { StartProjectModal } from '@/components/start-project-modal';
import { printProducts, printRouteMeta, printCategories, sectionProducts, slug, productPath, lowestVariant, printMoney, unitCents, printPageSize, priceConfiguration, type PrintProduct } from '@/print/catalog';
import '@/catalog/catalog.css';
import '@/print/print-store.css';
import NotFound from './not-found';
import { CatalogVisibility } from '@/catalog/catalog-visibility';
import { productionGuidance, productStructuredData, isPrintedYardSign } from '@/print/artwork';
import { YardPreview } from '@/print/yard-preview';

function usePrintProducts() {
  const { hiddenIds } = useContext(CatalogVisibility);
  return printProducts.filter(p => !hiddenIds.includes(p.id));
}

type Quote = { subtotalCents: number; unitCents: number; shippingCents: number | null; totalBeforeTaxCents: number | null; source: string; productionTime: string | null; shippingService?: string; shippingOptions?: { method: string; label: string; amountCents: number }[] };

function PrintNav({ section }: { section: string }) {
  return <nav className="print-nav container" aria-label="Shop collections">
    <Link href="/products">Merchandise</Link><Link href="/yard-signs" aria-current={section === 'yard-signs' ? 'page' : undefined}>Yard Signs</Link>
    <Link href="/trade-show" aria-current={section === 'trade-show' ? 'page' : undefined}>Trade Show</Link>
    <span>Merch, Handled.</span>
  </nav>;
}

function ProductCard({ product }: { product: PrintProduct }) {
  const low = lowestVariant(product);
  return <Link href={productPath(product)} className="print-card">
    <div className="print-card-image"><img src={product.images[0]?.src + '&width=600'} alt={product.title} loading="lazy" width="600" height="600" /><span aria-hidden="true"><ArrowRight size={19} /></span></div>
    <div className="print-card-copy"><p className="print-kicker">{product.category}</p><h3>{product.title}</h3>
      {low ? <><p className="print-card-price">As low as <strong>{printMoney(unitCents(low)!)}</strong><span> / {low.unitLabel}</span></p>
        <p className="print-price-note">{low.fixedQuantity ? `At ${low.packSize.toLocaleString()} pieces` : low.packSize > 1 ? `Sold in ${low.packSize}-piece ${low.basis === 'sheet' ? 'sheets' : 'packs'}` : 'Configuration shown'} · catalog estimate</p></> : <p className="print-card-price">Get a project quote <ArrowRight size={14} /></p>}
    </div>
  </Link>;
}

function Configurator({ product, titleAs = 'h1' }: { product: PrintProduct; titleAs?: 'h1' | 'h2' }) {
  const Heading = titleAs;
  const search = useSearch();
  const [selection, setSelection] = useState(product.variants[0]?.id);
  const variant = product.variants.find(v => v.id === selection) ?? product.variants[0];
  const [quantity, setQuantity] = useState(variant?.packSize ?? 1);
  const [photo, setPhoto] = useState(0);
  const [zip, setZip] = useState('');
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteState, setQuoteState] = useState('');
  const [loading, setLoading] = useState(false);
  const [requestOpen, setRequestOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [sendState, setSendState] = useState('');
  const [sending, setSending] = useState(false);
  const requestRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const previewLogoFile = useRef<File | null>(null);
  function setPreviewLogo(file: File | null) {
    const previous = previewLogoFile.current;
    setFile(current => file || (current === previous ? null : current));
    previewLogoFile.current = file;
  }
  useEffect(() => {
    const params = new URLSearchParams(search);
    const requested = product.variants.find(v => v.id === params.get('variant'));
    if (requested) {
      setSelection(requested.id);
      const q = Number(params.get('quantity'));
      setQuantity(Number.isInteger(q) && q > 0 && q <= 100000 && q % requested.packSize === 0 && (!requested.fixedQuantity || q === requested.packSize) ? q : requested.packSize);
    }
  }, [search, product]);
  // Retire a stale response as soon as any price-bearing choice changes.
  const quoteKey = `${selection}/${quantity}/${zip}`;
  const currentKey = useRef(quoteKey); currentKey.current = quoteKey;
  useEffect(() => { setQuote(null); setQuoteState(''); }, [quoteKey]);
  const validQty = Number.isInteger(quantity) && quantity > 0 && quantity <= 100000 && quantity % variant.packSize === 0 && (!variant.fixedQuantity || quantity === variant.packSize);
  const pricedVariant = priceConfiguration(product, variant, quantity).variant;
  const estimatedSubtotal = validQty && pricedVariant.sellingPackCents ? pricedVariant.sellingPackCents * (quantity / pricedVariant.packSize) : null;
  const displayedSubtotal = quote?.subtotalCents ?? estimatedSubtotal;
  const displayedUnit = quote?.unitCents ?? (displayedSubtotal ? displayedSubtotal / quantity : null);
  const isSigns = product.section === 'yard-signs';
  const production = productionGuidance(product);
  const productionEstimate = quote?.productionTime || production.estimate;

  function choose(index: number, value: string) {
    const matches = product.variants.filter(v => v.values[index] === value);
    const next = matches.find(v => v.values.every((x, i) => i === index || x === variant.values[i])) ?? matches[0];
    if (next) {
      setSelection(next.id);
      setQuantity(next.fixedQuantity ? next.packSize : Math.max(next.packSize, Math.ceil(quantity / next.packSize) * next.packSize));
      const image = product.images.findIndex(p => p.src === next.image); if (image >= 0) setPhoto(image);
    }
  }
  async function refreshQuote() {
    if (!validQty) return;
    const key = quoteKey; setLoading(true); setQuoteState('');
    try {
      const r = await fetch('/api/print/quote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ handle: product.handle, variantId: variant.id, quantity, zip }) });
      const data = await r.json();
      if (currentKey.current !== key) return;
      if (!r.ok) throw new Error(data.error || 'Pricing is being checked. Please request a project quote.');
      setQuote(data); setQuoteState(data.shippingCents !== null ? 'Product and shipping estimates updated.' : 'Product estimate updated. Our team will confirm shipping for this destination before payment.');
    } catch (e) { if (currentKey.current === key) setQuoteState((e as Error).message); }
    finally { setLoading(false); }
  }
  async function sendRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (sending || !validQty) return;
    const form = new FormData(event.currentTarget); setSending(true); setSendState('');
    try {
      let artwork = ''; let artworkFileId = '';
      if (file) {
        if (file.size > 25 * 1024 * 1024) throw new Error('Please choose an artwork file under 25 MB.');
        const r = await fetch('/api/quote-request/upload-url', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fileName: file.name, fileType: file.type, fileSize: file.size }) });
        const d = await r.json(); if (!r.ok) throw new Error(d.message || 'Artwork upload is unavailable.');
        const upload = await fetch(d.uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type || 'application/octet-stream' }, body: file });
        if (!upload.ok) throw new Error('Artwork upload did not finish. Please try again.');
        artwork = `Artwork file: ${d.fileId} (${file.name})`;
        artworkFileId = d.fileId;
      }
      const message = [product.title, `Product: ${product.handle}`, `Configuration: ${variant.label}`, `Quantity: ${quantity}`, zip && `Destination ZIP: ${zip}`,
        displayedSubtotal && `Product estimate before shipping/tax: ${printMoney(displayedSubtotal)}`, quote?.shippingCents != null && `Shipping estimate: ${printMoney(quote.shippingCents)}`, artwork,
        `In-hands date: ${form.get('date') || 'Not provided'}`, `Project notes: ${form.get('notes') || 'None'}`].filter(Boolean).join('\n');
      const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: form.get('name'), email: form.get('email'), company: form.get('company'), message, artworkFileId, topic: product.title, source: 'Print store project request', page: productPath(product) }) });
      const d = await r.json(); if (!r.ok || !d.ok) throw new Error(d.message || 'Your request could not be sent. Please try again.');
      setSendState('Your project is with Merch Club. We’ll confirm the artwork, pricing and delivery with you.');
    } catch (e) { setSendState((e as Error).message); }
    finally { setSending(false); }
  }

  return <>
    <section className="container print-pdp" id="build-your-signs">
      <div className="print-gallery" ref={previewRef}>
        {isPrintedYardSign(product) ? <YardPreview product={product} variant={variant} onLogo={setPreviewLogo} /> : <><div className="print-main-image"><img src={product.images[photo]?.src + '&width=1200'} alt={product.title} width="1200" height="1200" fetchPriority="high" /></div>
        {product.images.length > 1 && <div className="print-thumbnails" aria-label="Product photos">{product.images.map((image, i) => <button type="button" key={image.src} aria-label={`View photo ${i + 1}`} aria-pressed={photo === i} onClick={() => setPhoto(i)}><img src={image.src + '&width=120'} alt="" width="80" height="80" loading="lazy" /></button>)}</div>}
        <div className="print-art-note"><FileCheck2 size={23} /><div><strong>Your brand gets the final say.</strong><p>Review and approve your artwork before production begins.</p></div></div></>}
      </div>
      <div className="print-config">
        <p className="print-kicker">{product.category} · Made for your brand</p>
        <Heading>{product.title}</Heading><p className="print-lede">{product.description}</p>
        <div className="print-main-price" aria-live="polite">{displayedUnit ? <><strong>{printMoney(displayedUnit)}</strong><span>/ {variant.unitLabel}</span></> : <strong>Let’s price your project</strong>}<small>{quote?.source === 'account-api' ? 'Updated estimate' : 'Catalog estimate'} · selected configuration</small></div>
        <div className="print-choices">
          {product.options.map((option, index) => <fieldset key={option.name}><legend><span>{index + 1}</span>{option.name}</legend>
            {option.values.length <= 6 ? <div className="print-option-grid">{option.values.map(value => <button type="button" key={value} className={variant.values[index] === value ? 'selected' : ''} aria-pressed={variant.values[index] === value} onClick={() => choose(index, value)}>{value.replace(/\s*\(\d+ per sheet\)/, '')}{variant.values[index] === value && <Check size={15} />}</button>)}</div>
            : <select aria-label={option.name} value={variant.values[index]} onChange={e => choose(index, e.target.value)}>{option.values.map(value => <option key={value}>{value}</option>)}</select>}
            {isPrintedYardSign(product) && /^size$/i.test(option.name) && <button className="yard-back-to-preview" type="button" onClick={() => previewRef.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })}>See this size in the preview <ArrowRight size={14} /></button>}
          </fieldset>)}
          {!variant.fixedQuantity && <fieldset><legend><span>{product.options.length + 1}</span>{variant.packSize > 1 ? 'How many pieces?' : 'Quantity'}</legend>
            <div className="print-quantity"><button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(Math.max(variant.packSize, quantity - variant.packSize))}>−</button><input aria-label="Quantity" type="number" min={variant.packSize} max={100000} step={variant.packSize} value={quantity || ''} onChange={e => setQuantity(Number(e.target.value))} /><button type="button" aria-label="Increase quantity" onClick={() => setQuantity(quantity + variant.packSize)}>+</button></div>
            {variant.packSize > 1 && <p className="print-help">Sold in {variant.packSize}-piece {variant.basis === 'sheet' ? 'sheets' : 'packs'}. Choose a multiple of {variant.packSize}.</p>}
            {product.handle === 'yard-sign-and-h-stake-1' && <p className="print-help">Choose a listed bundle quantity for published bulk savings.</p>}
            {isSigns && <div className="print-quantity-presets">{[20, 50, 100, 200, 500].map(q => <button key={q} type="button" onClick={() => setQuantity(Math.ceil(q / variant.packSize) * variant.packSize)}>{Math.ceil(q / variant.packSize) * variant.packSize}</button>)}</div>}
          </fieldset>}
        </div>
        {!validQty && <p className="print-validation" role="alert">Choose a quantity in multiples of {variant.packSize}.</p>}
        <div className="print-price-summary">
          <div><span>{quantity.toLocaleString()} {isSigns ? 'pieces' : 'items'}</span><strong>{displayedSubtotal ? printMoney(displayedSubtotal) : 'Quote required'}</strong></div>
          <div><span>{quote?.shippingService || 'Shipping'}</span><span>{quote?.shippingCents != null ? printMoney(quote.shippingCents) : 'Confirmed with your quote'}</span></div>
          <p>Taxes and delivery confirmed before payment.</p>
          <section className="print-delivery-box" aria-label="Shipping and production estimates">
            <h3><Truck size={19} />Shipping & production</h3>
            <p className="print-help">Enter your delivery ZIP to check your estimate. We confirm the service and delivery date before payment.</p>
            <div className="print-zip"><MapPin size={18} /><input aria-label="Delivery ZIP code" autoComplete="postal-code" placeholder="Delivery ZIP" inputMode="numeric" maxLength={10} value={zip} onChange={e => setZip(e.target.value)} /><button type="button" onClick={refreshQuote} disabled={loading || !validQty}>{loading ? 'Checking…' : 'Check shipping'}</button></div>
            {!!quote?.shippingOptions?.length && <ul className="print-shipping-options" aria-label="Estimated shipping services">{quote.shippingOptions.map(option => <li key={option.method}><span>{option.label}</span><strong>{option.amountCents === 0 ? 'Free' : printMoney(option.amountCents)}</strong></li>)}</ul>}
            {quote?.totalBeforeTaxCents != null && <div className="print-estimated-total"><span>Estimated total before tax · Ground</span><strong>{printMoney(quote.totalBeforeTaxCents)}</strong></div>}
            <dl className="print-timing"><div><dt>Production</dt><dd>{productionEstimate || 'Confirmed with your project quote'}</dd></div><div><dt>Transit</dt><dd>Depends on destination and selected service</dd></div></dl>
            <p className="print-help">Production starts after artwork approval. Shipping time is additional.</p>
            {isPrintedYardSign(product) && <p className="print-help">{production.rush}</p>}
          </section>
          {quoteState && <p role="status">{quoteState}</p>}
        </div>
        <button className="button primary print-primary" type="button" disabled={!validQty} onClick={() => { setRequestOpen(true); requestAnimationFrame(() => requestRef.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })); }}>{variant.available ? 'Start this project' : 'Ask about availability'}<ArrowRight size={19} /></button>
        <ul className="print-reassurance"><li><ShieldCheck size={17} />Artwork approval before production</li><li><Truck size={17} />Delivery planned around your destination</li><li><PackageCheck size={17} />A real Merch Club team behind your project</li></ul>
      </div>
    </section>
    {requestOpen && <section className="container print-request" ref={requestRef}>
      <div><p className="print-kicker">Let’s make it happen</p><h2>Your next move.<br />Handled.</h2><p>Send your configuration and artwork. We’ll confirm your final quote and delivery plan before you pay.</p></div>
      <form onSubmit={sendRequest}><div className="print-form-grid"><label>Your name<input name="name" autoComplete="name" required maxLength={120} /></label><label>Email<input name="email" type="email" autoComplete="email" required maxLength={200} /></label><label>Company<input name="company" autoComplete="organization" maxLength={160} /></label><label>In-hands date, if known<input name="date" type="date" /></label></div>
        <label className="print-file"><Upload size={20} /><span>{file ? file.name : 'Add your artwork'}<small>PDF, AI, EPS, SVG, JPG or PNG · up to 25 MB</small></span><input aria-label="Artwork file" type="file" accept=".pdf,.ai,.eps,.svg,.jpg,.jpeg,.png,.webp" onChange={e => setFile(e.target.files?.[0] ?? null)} /></label>
        <label>Anything we should know?<textarea name="notes" rows={3} maxLength={4000} placeholder="What it’s for, delivery needs, or help with the design…" /></label>
        <button className="button primary" disabled={sending} type="submit">{sending ? 'Sending your project…' : 'Send to Merch Club'}<ArrowRight size={17} /></button>
        {sendState && <p role="status" className="print-send-state">{sendState}</p>}
      </form>
    </section>}
    <section className="container print-details"><div><p className="print-kicker">The details that matter</p><h2>Good looks.<br />Clear specifications.</h2></div><div>
      {product.facts.length > 0 && <details><summary>Product specifications</summary><ul>{product.facts.map((fact, i) => <li key={i}>{fact}</li>)}</ul></details>}
      <details><summary>Artwork & templates</summary><p>Choose the template for your exact size and configuration. Some links contain several layouts. Our team confirms the print file and proof before production.</p>{product.templates.length ? product.templates.map(t => <a key={t.url} href={t.url} target="_blank" rel="noopener noreferrer">{t.label} ↗</a>) : <p>Request the exact artwork template with your project brief.</p>}<a href={'/api/print/products/' + product.handle + '/artwork?variant_id=' + variant.id} target="_blank" rel="noopener noreferrer">Artwork specifications for designers & AI (JSON) ↗</a></details>
      <details><summary>Production & delivery</summary>{productionEstimate && <p>Production guidance: {productionEstimate}</p>}<p>Your final quote confirms production timing, shipping and delivery requirements. Production follows artwork approval. Tell us your in-hands date so we can plan the right route.</p><p>{production.rush}</p></details>
    </div></section>
  </>;
}

function TradeShowCollection({ pathname }: { pathname: string }) {
  const visibleProducts = usePrintProducts();
  const category = /\/category\/([^/]+)/.exec(pathname)?.[1] || '';
  const page = Number(/\/page\/(\d+)/.exec(pathname)?.[1] || 1);
  const [query, setQuery] = useState(''); const [sort, setSort] = useState('featured');
  let all = visibleProducts.filter(p => p.section === 'trade-show' && (!category || slug(p.category) === category)).filter(p => `${p.title} ${p.category}`.toLowerCase().includes(query.toLowerCase().trim()));
  if (sort === 'featured') {
    const order = ['10-booth-solution-1', 'premium-table-throw-6-4-sided-full-color-dye-sublimation-full-bleed', '10ft-seg-backlit-fabric-display', 'premium-feather-flag', 'canopy-tent-package', 'deluxe-signicade', 'podium-1', 'tube-fabric-wall-display-straight-shape'];
    all = [...all].sort((a, b) => (order.includes(a.handle) ? order.indexOf(a.handle) : 999) - (order.includes(b.handle) ? order.indexOf(b.handle) : 999));
  }
  if (sort === 'name') all = [...all].sort((a, b) => a.title.localeCompare(b.title));
  if (sort === 'price') all = [...all].sort((a, b) => (unitCents(lowestVariant(a) ?? { sellingPackCents: null } as any) ?? Infinity) - (unitCents(lowestVariant(b) ?? { sellingPackCents: null } as any) ?? Infinity));
  const localPage = query ? 1 : page;
  const shown = all.slice((localPage - 1) * printPageSize, localPage * printPageSize);
  const base = '/trade-show' + (category ? '/category/' + category : '');
  const totalPages = Math.ceil(all.length / printPageSize);
  return <>
    <section className={`print-hero container ${category ? "category-hero" : ""}`}><div><p className="print-kicker">Trade show & event essentials</p>{category ? <h1>{printCategories.find(c => slug(c) === category)}<br /><em>Made to show.</em></h1> : <h1>Show up.<br /><em>Stand out.</em></h1>}<p>From the first impression to the last handshake. Build a space that looks like your brand and works for your team.</p><a href="#shop-displays" className="button primary">Build your presence<ArrowRight size={18} /></a></div><div className="print-hero-photo"><img src={printProducts.find(p => p.handle === '10-booth-solution-1')?.images[0]?.src + '&width=1000'} alt="Coordinated trade show display with branded backdrop and counter" width="1000" height="1000" fetchPriority="high" /></div></section>
    <section className="container print-collection" id="shop-displays"><nav className="print-category-strip" aria-label="Trade show categories"><Link href="/trade-show" aria-current={!category ? 'page' : undefined}><span><img src={printProducts.find(p => p.handle === '10-booth-solution-1')?.images[0]?.src + '&width=160'} alt="" width="100" height="100" /></span>Shop All</Link>{printCategories.map(c => { const image = sectionProducts('trade-show', slug(c))[0]?.images[0]?.src; return <Link key={c} href={'/trade-show/category/' + slug(c)} aria-current={category === slug(c) ? 'page' : undefined}><span><img src={image + '&width=160'} alt="" width="100" height="100" loading="lazy" /></span>{c}</Link>; })}</nav>
      <div className="print-filter-bar"><label className="print-search"><Search size={18} /><input type="search" aria-label="Search event products" placeholder="Search this collection" value={query} onChange={e => setQuery(e.target.value)} /></label><p>{all.length} products</p><label className="print-sort">Sort<select aria-label="Sort products" value={sort} onChange={e => setSort(e.target.value)}><option value="featured">Featured</option><option value="price">Lowest starting price</option><option value="name">Name A–Z</option></select></label></div>
      <div className="print-grid">{shown.map(p => <ProductCard key={p.id} product={p} />)}</div>
      {!shown.length && <div className="print-empty"><h2>Let’s widen the search.</h2><p>Try another product name or explore all event essentials.</p><Link href="/trade-show" className="button secondary">Shop all</Link></div>}
      {!query && totalPages > 1 && <nav className="print-pagination" aria-label="Collection pages">{page > 1 && <Link href={base + (page > 2 ? '/page/' + (page - 1) : '')}><ChevronLeft size={16} />Previous</Link>}<span>Page {page} of {totalPages}</span>{page < totalPages && <Link href={base + '/page/' + (page + 1)}>Next<ChevronRight size={16} /></Link>}</nav>}
    </section>
    <section className="container print-closing"><div><p className="print-kicker">One booth. One brand. One team.</p><h2>The whole setup.<br />Handled.</h2></div><div><p>Tell us your space, your event and your deadline. We’ll help you pull the pieces together.</p><Link href="/contact" className="button primary">Plan your event<ArrowRight size={18} /></Link></div></section>
  </>;
}

export default function PrintStorePage() {
  const visibleProducts = usePrintProducts();
  const [location] = useLocation(); const path = location.replace(/\/$/, '');
  const [projectOpen, setProjectOpen] = useState(false);
  const meta = printRouteMeta.find(m => m.path === path);
  if (!meta) return <NotFound />;
  const section = path.startsWith('/yard-signs') ? 'yard-signs' : 'trade-show';
  const product = visibleProducts.find(p => productPath(p) === path);
  if (printProducts.some(p => productPath(p) === path) && !product) return <NotFound />;
  const yard = visibleProducts.find(p => p.handle === 'yard-sign-and-h-stake-1') ?? visibleProducts.find(p => p.section === 'yard-signs');
  const crumbs = [{ '@type': 'ListItem', position: 1, name: 'Home', item: 'https://merchclub.com/' }, { '@type': 'ListItem', position: 2, name: section === 'yard-signs' ? 'Yard Signs' : 'Trade Show', item: 'https://merchclub.com/' + section }];
  if (product) crumbs.push({ '@type': 'ListItem', position: 3, name: product.title, item: 'https://merchclub.com' + path });
  const jsonLd = [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs }, ...(product ? [productStructuredData(product)] : [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: meta.title, url: 'https://merchclub.com' + path }])];
  return <><SEO title={meta.title} description={meta.description} path={path} image={meta.image} jsonLd={jsonLd} /><SiteHeader onStartProject={() => setProjectOpen(true)} />
    <main className="mc-catalog print-store"><PrintNav section={section} />
      {product ? <><div className="container print-breadcrumb"><Link href={'/' + section}>{section === 'yard-signs' ? 'Yard Signs' : 'Trade Show'}</Link><ChevronRight size={13} /><span>{product.title}</span></div><Configurator key={product.handle} product={product} /></>
      : section === 'yard-signs' ? <>
        <section className="print-yard-intro container"><p className="print-kicker">Custom yard signs · Printed in Chicago, USA</p><h1>Your message.<br /><em>Made to get noticed.</em></h1><p>Put your business on the map with full-color yard signs for jobsites, property listings, events and local campaigns. Choose your size, add your brand and let Merch Club handle the print.</p><p className="print-rush-note">Same-day shipping is available on qualifying print-ready orders. Cutoff, quantity and production availability apply.</p><a href="#build-your-signs" className="button primary">Build your yard signs<ArrowRight size={18} /></a></section>
        {yard ? <Configurator key={yard.handle} product={yard} titleAs="h2" /> : <section className="container print-closing"><h2>Your next sign starts here.</h2><Link href="/contact" className="button primary">Get a yard sign quote<ArrowRight size={18} /></Link></section>}
        <section className="container yard-how-it-works" aria-label="How your yard sign project works"><div><span>1</span><div><strong>See what you’re choosing.</strong><p>Compare real dimensions, try your logo and check the quantity price.</p></div></div><div><span>2</span><div><strong>Your artwork gets a final check.</strong><p>You review and approve the proof before anything prints.</p></div></div><div><span>3</span><div><strong>We confirm the route.</strong><p>Production, shipping and your delivery requirements are checked before payment.</p></div></div></section>
        <section className="container print-collection"><p className="print-kicker">More ways to get noticed</p><h2 className="print-section-title">Find your fit.</h2><div className="print-grid">{visibleProducts.filter(p => p.section === 'yard-signs' && p.handle !== yard?.handle).map(p => <ProductCard key={p.id} product={p} />)}</div></section>
      </> : <TradeShowCollection key={path} pathname={path} />}
    </main><SiteFooter /><StartProjectModal open={projectOpen} onClose={() => setProjectOpen(false)} /></>;
}
