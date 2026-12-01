import React, { useEffect, useState } from 'react';
import { Sheet, SheetContent, SheetTitle, SheetDescription, SheetClose } from '@/components/ui/sheet';
import {
  ArrowUpRight, Award, Backpack, ChevronDown, ChevronLeft, ChevronRight,
  Coffee, Download, Flag, Gift, Headphones, Package, PenLine, Search, ShoppingBag, Tent,
  Trash2, X, Zap
} from 'lucide-react';
import productMedia from './product-media.json';
import supplierMedia from './supplier-media.json';

import { createMerchClubQuoteClient } from './merch-club-quote.mjs';
import {
  bulkPath, bulkTitle, catalogPath, catalogRouteByPath, categoryUrl, departmentList,
  isOcean, lowestPriceTier, pageUrl, perPage, products, supplierDetails,
} from './catalog-routes';
import './catalog.css';
const quoteKey = 'merch-club-quote-v1';
const formatNumber = new Intl.NumberFormat('en-US');
const formatPrice = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 3,
});
const departmentIcons = {
  Bags: Backpack, 'Headwear & Wearables': Award,
  'Events & Occasions': Tent, 'Electronics & Accessories': Headphones,
  'Office & Daily Use': PenLine, 'Home & Living': Gift, 'Sports & Outdoor': Flag, 'Golf Essentials': Flag,
};
const departmentLabels = {
  'Headwear & Wearables': 'Headwear',
  'Events & Occasions': 'Events', 'Electronics & Accessories': 'Tech',
  'Office & Daily Use': 'Office', 'Home & Living': 'Home & Living',
  'Sports & Outdoor': 'Sports & Outdoor', 'Golf Essentials': 'Golf',
};
const byId = new Map(products.map(product => [product.id, product]));
const featured = ['331859', '347074', '335144', '325988', '347192', '345999', '327984'];
const order = new Map(featured.map((id, index) => [id, index]));
const featuredSort = (a, b) => (order.get(a.id) ?? 999) - (order.get(b.id) ?? 999);
const productUrl = product => catalogPath + '/' + product.id;
const lowestTiers = new Map(products.map(product => [product.id, lowestPriceTier(product)]));
const sourcePhotos = product => supplierMedia[product.id] ?? supplierDetails[product.id]?.photos ?? [];
const quantityPrice = (product, quantity) => [...product.tiers].reverse()
  .find(tier => tier.quantity <= quantity);
const tokenize = text => text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
const searchIndex = new Map(products.map(product => [
  product.id, tokenize([product.title, product.sku, ...product.departments].join(' ')).join(' '),
]));

function readQuote() {
  try {
    const entries = JSON.parse(localStorage.getItem(quoteKey) ?? '[]');
    return Array.isArray(entries) ? entries.filter(item =>
      item && byId.has(item.id) && Number.isSafeInteger(item.quantity) &&
      item.quantity >= byId.get(item.id).tiers[0].quantity && typeof item.notes === 'string'
    ) : [];
  } catch {
    return [];
  }
}

function quoteBody(items) {
  return 'Hi Merch Club,\n\nCan you quote the following?\n\n' + items.map(item => {
    const product = byId.get(item.id);
    return product.title + ' (' + product.sku + ')\nQuantity: ' + item.quantity +
      (item.notes ? '\nPreferences: ' + item.notes : '');
  }).join('\n\n') + '\n\nCompany:\nIn-hand date:\nShipping destination(s):\n\nThanks!';
}

function ProductIllustration({ product }) {
  const title = product.title.toLowerCase();
  const department = product.departments[0];
  let Icon = departmentIcons[department] ?? Gift;
  if (/bottle|tumbler|mug|drinkware|cup/.test(title)) Icon = Coffee;
  if (/charger|power bank/.test(title)) Icon = Zap;
  return <div className={'product-illustration palette-' + departmentList.indexOf(department)} aria-hidden="true">
    <Icon className="product-icon" strokeWidth={1.12} />
  </div>;
}

function CatalogPhoto({ photo, product, alt, loading }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <ProductIllustration product={product} />;
  return <img className="product-photo" src={photo.src} loading={loading} width="1024" height="1024"
    alt={alt} referrerPolicy="no-referrer" onError={() => setFailed(true)} />;
}

function ProductCard({ product }) {
  const low = lowestTiers.get(product.id);
  const photo = sourcePhotos(product)[0] ?? productMedia[product.id]?.images[0];
  return <article className="product-card">
    <a href={productUrl(product)}>
      <div className="card-media">
        {photo ? <CatalogPhoto key={photo.src} photo={photo} product={product} loading="lazy" alt="" /> :
          <ProductIllustration product={product} />}
        <span className="card-link-mark"><ArrowUpRight size={20} /></span>
      </div>
      <div className="card-content">
        <div className="card-meta"><span>{isOcean(product) ? 'Ocean freight' : departmentLabels[product.departments[0]] ?? product.departments[0]}</span><span>#{product.sku}</span></div>
        <h3>{product.title}</h3>
        <p>{low ? <>As low as <strong>{formatPrice.format(low.price)}</strong> / unit at {formatNumber.format(low.quantity)}+</> : 'Request pricing'}</p>
      </div>
    </a>
  </article>;
}

function Catalog({ startDepartment = '', page = 1, bulk = false }) {
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState(startDepartment);
  const [sort, setSort] = useState('featured');
  const [visible, setVisible] = useState(perPage);
  const [offset, setOffset] = useState((page - 1) * perPage);
  const words = tokenize(search);
  const collection = bulk ? products.filter(isOcean) : products;
  const matches = collection.filter(product =>
    (!department || product.departments.includes(department)) && words.every(word => searchIndex.get(product.id).includes(word))
  );
  const lowPrice = product => lowestTiers.get(product.id)?.price ?? Infinity;
  if (sort === 'price') matches.sort((a, b) => lowPrice(a) - lowPrice(b) || featuredSort(a, b));
  else if (sort === 'name') matches.sort((a, b) => a.title.localeCompare(b.title));
  else if (sort === 'minimum') matches.sort((a, b) => a.tiers[0].quantity - b.tiers[0].quantity || featuredSort(a, b));
  else matches.sort(featuredSort);

  return <>
    {!bulk && !startDepartment && page === 1 && <section className="hero">
      <div className="container hero-inner">
        <div className="hero-copy">
          <p className="eyebrow"><span></span> The Merch Club Catalog</p>
          <h1>Find something<br />worth <em>branding.</em></h1>
          <p>Custom bags, gifts, event gear, and the good stuff in between. Build a shortlist and we’ll handle the details.</p>
          <a className="button primary" href="#browse">Browse the catalog <ChevronRight size={17} /></a>
        </div>
        <div className="hero-media" aria-hidden="true"></div>
      </div>
    </section>}
    {!bulk && !startDepartment && page === 1 && <aside className="container bulk-banner">
      <Package size={26} aria-hidden="true" />
      <div><h2>{bulkTitle}</h2><p>Planning a big run? Explore merchandise with ocean freight pricing.</p></div>
      <a className="button secondary" href={bulkPath}>Shop bulk buying <ChevronRight size={17} /></a>
    </aside>}
    <section id="browse" className="container browse">
      <div className="browse-title">{bulk ? <h1>{bulkTitle}</h1> : startDepartment || page > 1
        ? <h1>{startDepartment ? 'Custom ' + startDepartment : 'Product catalog'}</h1>
        : <h2>Explore products</h2>}
        <p>{formatNumber.format(collection.length)} {bulk ? 'products with ocean freight pricing' : 'products to make your own'}.</p></div>
      {bulk && <p className="bulk-note">Compare quantity breaks. We’ll confirm decoration, freight, and delivery timing with your quote.</p>}
      <div className="searchbar">
        <label className="search-field">
          <Search size={21} aria-hidden="true" />
          <input type="search" aria-label="Search by product or SKU" placeholder="Search by product or SKU" value={search} onChange={event => { setSearch(event.target.value); setVisible(perPage); setOffset(0); }} />
          {search && <button type="button" aria-label="Clear search" onClick={() => { setSearch(''); setVisible(perPage); setOffset(0); }}><X size={19} /></button>}
        </label>
        <label className="sort-field">
          <span>Sort by</span>
          <select aria-label="Sort products" value={sort} onChange={event => { setSort(event.target.value); setVisible(perPage); setOffset(0); }}>
            <option value="featured">Featured</option><option value="price">Lowest unit price</option>
            <option value="minimum">Lowest minimum</option><option value="name">Name A–Z</option>
          </select>
          <ChevronDown size={17} aria-hidden="true" />
        </label>
      </div>
      <nav className="filters" aria-label="Filter by department">
        {bulk && <a href={catalogPath}>All products</a>}
        {['', ...departmentList.filter(name => !bulk || collection.some(product => product.departments.includes(name)))].map(name => <a href={(bulk ? bulkPath : name ? categoryUrl(name) : catalogPath) + '#browse'} aria-current={department === name ? 'page' : undefined} key={name}
          onClick={event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            if (!bulk && !search && sort === 'featured') return;
            event.preventDefault(); setDepartment(name); setVisible(perPage); setOffset(0);
          }}>{departmentLabels[name] ?? (name || (bulk ? 'All bulk products' : 'All products'))}</a>)}
      </nav>
      <div className="results-meta"><p aria-live="polite">{formatNumber.format(matches.length)} {matches.length === 1 ? 'product' : 'products'}</p><p>USD pricing by quantity</p></div>
      {matches.length ?
        <div className="product-grid">{matches.slice(offset, offset + visible).map(product => <ProductCard key={product.id} product={product} />)}</div> :
        <div className="empty"><Search size={28} /><h3>No matching products</h3><p>Try a different search or clear the department filter.</p><a className="button secondary" href={(bulk ? bulkPath : catalogPath) + '#browse'}>Clear filters</a></div>
      }
      {matches.length > offset + visible && <div className="load-more"><p>Showing {formatNumber.format(offset + 1)}–{formatNumber.format(offset + visible)} of {formatNumber.format(matches.length)}</p>
        <button type="button" className="button secondary" onClick={() => setVisible(count => count + perPage)}>Show more <ChevronDown size={17} /></button></div>}
      {!search && sort === 'featured' && (!bulk || !department) && <nav aria-label="Catalog pages" className="pagination">
        {page > 1 && <a href={pageUrl(department, page - 1, bulk) + '#browse'}>Previous page</a>}
        {matches.length > page * perPage && <a href={pageUrl(department, page + 1, bulk) + '#browse'}>Next page</a>}
      </nav>}
    </section>
  </>;
}

function ProductGallery({ product }) {
  const mockups = productMedia[product.id];
  const labels = { studio: 'Studio', detail: 'Detail', context: 'In context' };
  const photos = sourcePhotos(product).map(image => ({
    ...image, supplier: true,
  })).concat((mockups?.images ?? []).map(image => ({
    src: image.src, label: labels[image.shot], color: mockups.variant, supplier: false,
  })));
  const [active, setActive] = useState(0);
  const photo = photos[active];
  if (!photo) return <div>
    <div className="detail-media"><ProductIllustration product={product} /></div>
    <p className="illustration-caption">Category illustration</p>
  </div>;
  return <div>
    <div className="detail-media"><CatalogPhoto key={photo.src} photo={photo} product={product}
      alt={[product.title, photo.color, photo.label].filter(Boolean).join(' · ')} /></div>
    {photos.length > 1 && <div className="gallery-controls" aria-label="Product images">
      {photos.map((image, index) => <button type="button" key={image.src} onClick={() => setActive(index)} aria-pressed={active === index}>
        <img width="56" height="56" src={image.src} alt="" loading="lazy" referrerPolicy="no-referrer" />
        <span>{[image.supplier ? image.label : 'Mockup · ' + image.label, image.color].filter(Boolean).join(' · ')}</span>
      </button>)}
    </div>}
    {!photo.supplier && <p className="illustration-caption">Product visualization for {photo.color}</p>}
  </div>;
}

function ProductSpecifications({ details }) {
  if (!details) return null;
  const specs = [
    ['Material', details.material],
    ['Dimensions', details.dimensions.join(' / ')],
    ['Colors', details.colors.join(', ')],
    ['Imprint locations', details.imprintLocations.join(', ')],
    ['Imprint area', details.imprintSizes.join(' / ')],
  ].filter(([, value]) => value);
  return <div className="product-specifications">
    {(specs.length > 0 || details.decoration.length > 0) && <section aria-labelledby="specs-title">
      <h2 id="specs-title">Product &amp; imprint details</h2>
      <dl>
        {specs.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
        {details.decoration.length > 0 && <div><dt>Decoration options</dt><dd>
          <ul>{details.decoration.map(method => <li key={method.name}>{method.name}
            {method.options.length > 0 && <span> · {method.options.join(', ')}</span>}
          </li>)}</ul>
        </dd></div>}
      </dl>
    </section>}
    {details.templates.length > 0 && <section aria-labelledby="templates-title">
      <h2 id="templates-title">Artwork templates</h2>
      <ul className="artwork-files">{details.templates.map(template => <li key={template.url}>
        <a href={template.url} target="_blank" rel="noopener noreferrer"><Download size={16} aria-hidden="true" />{template.name}</a>
      </li>)}</ul>
    </section>}
  </div>;
}

function Product({ product, add }) {
  const details = supplierDetails[product.id];
  const low = lowestTiers.get(product.id);
  const minimum = product.tiers[0].quantity;
  const [quantity, setQuantity] = useState(String(minimum));
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('');
  const selectedTier = quantityPrice(product, Number(quantity));
  return <main className="container product-page" id="main">
    <a className="back-link" href={catalogPath}><ChevronLeft size={17} /> All products</a>
    <div className="product-layout">
      <ProductGallery product={product} />
      <div className="details">
        <p className="eyebrow">{isOcean(product) ? 'Ocean freight' : departmentLabels[product.departments[0]] ?? product.departments[0]} <span></span> SKU {product.sku}</p>
        <h1>{product.title}</h1>
        {low && <p className="detail-low">As low as <strong>{formatPrice.format(low.price)}</strong> / unit at {formatNumber.format(low.quantity)}+</p>}
        <p className="detail-description">{details?.description || 'Tell us how you’d like to make it yours. We’ll confirm product options, stock, decoration, and the delivered price with your quote.'}</p>
        <h2>Quantity pricing</h2>
        <table>
          <thead><tr><th scope="col">Quantity</th><th scope="col">Per unit</th></tr></thead>
          <tbody>{product.tiers.map(tier => <tr key={tier.quantity}><td>{formatNumber.format(tier.quantity)}+</td><td>{tier.price ? formatPrice.format(tier.price) : 'Ask for pricing'}</td></tr>)}</tbody>
        </table>
        <p className="price-note">Catalog unit prices in USD. Final decoration, setup, and shipping are confirmed with your quote.</p>
        <form onSubmit={event => { event.preventDefault(); add({ id: product.id, quantity: Number(quantity), notes: notes.trim() }); setStatus('Added to your quote bag.'); }}>
          <div className="quantity-row"><label>Quantity<input type="number" min={minimum} step="1" max="100000000" required value={quantity}
            onChange={event => { setQuantity(event.target.value); setStatus(''); }} /></label>
            {selectedTier?.price > 0 && <span>{formatPrice.format(selectedTier.price)} per unit</span>}</div>
          <label>Color or decoration preferences <span>(optional)</span>
            <textarea value={notes} maxLength={300} rows="2" placeholder="Example: Black, one logo on the front"
              onChange={event => { setNotes(event.target.value); setStatus(''); }} />
          </label>
          <button className="button primary" type="submit"><ShoppingBag size={17} /> Add to quote bag</button>
          <p className="form-status" aria-live="polite">{status}</p>
        </form>
        <ProductSpecifications details={details} />
      </div>
    </div>
  </main>;
}

function QuoteDrawer({ open, setOpen, items, remove, submitQuote }) {
  const [copied, setCopied] = useState('');
  const [submission, setSubmission] = useState({ status: 'idle' });
  const body = quoteBody(items);
  const email = 'mailto:chris@merchclub.com?subject=' + encodeURIComponent('Merch Club catalog quote') + '&body=' + encodeURIComponent(body);
  return <Sheet open={open} onOpenChange={next => { setOpen(next); if (!next) setCopied(''); }}>
    <SheetContent className="mc-catalog-layer catalog-drawer !z-[100] w-full sm:max-w-[460px] overflow-y-auto">
        <div className="drawer-title"><SheetTitle>Quote bag</SheetTitle></div>
        <SheetDescription>Review your shortlist and send it to Merch Club for a quote.</SheetDescription>
        {items.length ? <>
          <ul className="quote-list">{items.map((item, index) => {
            const product = byId.get(item.id);
            return <li key={item.id + ':' + item.notes}>
              <div><a href={productUrl(product)}>{product.title}</a><p>{formatNumber.format(item.quantity)} units · #{product.sku}</p>
                {item.notes && <p>{item.notes}</p>}</div>
              <button type="button" aria-label={'Remove ' + product.title} onClick={() => remove(index)}><Trash2 size={19} /></button>
            </li>;
          })}</ul>
          <div className="quote-actions">
            {submitQuote && <form className="site-quote-form" onSubmit={async event => {
              event.preventDefault();
              if (submission.status === 'sending' || submission.status === 'sent') return;
              const form = new FormData(event.currentTarget);
              setSubmission({ status: 'sending' });
              try {
                const result = await submitQuote({ ...Object.fromEntries(form), message: body });
                if (result?.submitted !== true) throw new Error('Request failed.');
                setSubmission({ status: 'sent', reference: result.reference });
              } catch {
                setSubmission({ status: 'error' });
              }
            }}>
              <label>Name<input name="name" autoComplete="name" required maxLength="120" /></label>
              <label>Work email<input name="email" type="email" autoComplete="email" required maxLength="254" /></label>
              <label>Company<input name="company" autoComplete="organization" maxLength="160" /></label>
              <label>Deadline or delivery details<textarea name="context" rows="2" maxLength="2000" /></label>
              <button type="submit" className="button primary" disabled={submission.status === 'sending' || submission.status === 'sent'}>
                {submission.status === 'sending' ? 'Sending…' : submission.status === 'sent' ? 'Quote requested' : 'Request a quote'}
              </button>
              <p aria-live="polite">{submission.status === 'sent' ? 'We received your request.' + (submission.reference ? ' Reference ' + submission.reference + '.' : '') :
                submission.status === 'error' ? 'The request could not be sent. Try again or open the email draft below.' : ''}</p>
            </form>}
            <a className="button primary" href={email}>Open email draft <ArrowUpRight size={17} /></a>
            <button className="button secondary" type="button" onClick={async () => {
              try { await navigator.clipboard.writeText(body); setCopied('Quote details copied.'); }
              catch { setCopied('Copy is unavailable. Open the email draft or select the text below.'); }
            }}>Copy quote details</button>
            <p aria-live="polite">{copied}</p>
            <details><summary>View quote text</summary><textarea aria-label="Quote text" value={body} readOnly rows="8" /></details>
          </div>
        </> : <div className="empty drawer-empty"><ShoppingBag size={32} /><h3>Your quote bag is empty</h3><p>Add a product from its detail page to start a quote.</p><SheetClose className="button secondary">Keep browsing</SheetClose></div>}
      </SheetContent>
  </Sheet>;
}

export function ProductCatalog({ pathname }) {
  const [items, setItems] = useState([]);
  const [quoteOpen, setQuoteOpen] = useState(false);
  useEffect(() => { setItems(readQuote()); }, []);
  const route = catalogRouteByPath.get(pathname);
  const product = byId.get(route?.productId);
  const submitQuote = createMerchClubQuoteClient('https://merchclub.com' + pathname);

  function changeItems(update) {
    setItems(current => {
      const next = update(current);
      try { localStorage.setItem(quoteKey, JSON.stringify(next)); } catch { /* The current session still works. */ }
      return next;
    });
  }

  function add(item) {
    changeItems(current => [...current.filter(other => other.id !== item.id || other.notes !== item.notes), item]);
    setQuoteOpen(true);
  }

  return <div className="mc-catalog">
    <div className="container embedded-quote"><button className="quote-trigger" type="button" onClick={() => setQuoteOpen(true)}>
      <ShoppingBag size={17} /> Quote bag <strong>{items.length}</strong>
    </button></div>
    {product ? <Product key={product.id} product={product} add={add} /> :
      <main id="main"><Catalog startDepartment={route?.department} page={route?.page} bulk={route?.bulk} /></main>}
    <QuoteDrawer open={quoteOpen} setOpen={setQuoteOpen} items={items} submitQuote={submitQuote}
      remove={index => changeItems(current => current.filter((_, i) => i !== index))} />
  </div>;
}
