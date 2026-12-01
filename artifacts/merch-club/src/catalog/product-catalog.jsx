import React, { useEffect, useState } from 'react';
import { Sheet, SheetContent, SheetTitle, SheetDescription, SheetClose } from '@/components/ui/sheet';
import {
  ArrowUpRight, Award, Backpack, ChevronDown, ChevronLeft, ChevronRight,
  Coffee, Flag, Gift, Headphones, PenLine, Search, Shirt, ShoppingBag, Tent,
  Trash2, X, Zap
} from 'lucide-react';
import products from './products.json';
import productMedia from './product-media.json';

import { createMerchClubQuoteClient } from './merch-club-quote.mjs';
import { catalogPath, categoryUrl, pageUrl, departmentList, departmentSlug, perPage } from './catalog-routes';
import './catalog.css';
const quoteKey = 'merch-club-quote-v1';
const formatNumber = new Intl.NumberFormat('en-US');
const formatPrice = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 3,
});
const departmentIcons = {
  Bags: Backpack, 'Apparel & Accessories': Shirt, 'Headwear & Wearables': Award,
  'Events & Occasions': Tent, 'Electronics & Accessories': Headphones,
  'Office & Daily Use': PenLine, 'Home & Living': Gift, 'Sports & Outdoor': Flag, 'Golf Essentials': Flag,
};
const departmentLabels = {
  'Apparel & Accessories': 'Apparel', 'Headwear & Wearables': 'Headwear',
  'Events & Occasions': 'Events', 'Electronics & Accessories': 'Tech',
  'Office & Daily Use': 'Office', 'Home & Living': 'Home & Living',
  'Sports & Outdoor': 'Sports & Outdoor', 'Golf Essentials': 'Golf',
};
const byId = new Map(products.map(product => [product.id, product]));
const featured = ['331859', '346702', '347074', '335144', '325988', '347192', '345999', '327984'];
const order = new Map(featured.map((id, index) => [id, index]));
const featuredSort = (a, b) => (order.get(a.id) ?? 999) - (order.get(b.id) ?? 999);
const productUrl = product => catalogPath + '/' + product.id;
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

function ProductCard({ product }) {
  const firstTier = product.tiers[0];
  const media = productMedia[product.id];
  return <article className="product-card">
    <a href={productUrl(product)}>
      <div className="card-media">
        {media?.images[0] ? <img src={media.images[0].src} className="product-photo" loading="lazy" width="1024" height="1024" alt="" /> :
          <ProductIllustration product={product} />}
        <span className="card-link-mark"><ArrowUpRight size={20} /></span>
      </div>
      <div className="card-content">
        <div className="card-meta"><span>{departmentLabels[product.departments[0]] ?? product.departments[0]}</span><span>#{product.sku}</span></div>
        <h3>{product.title}</h3>
        <p>{firstTier.price > 0 ? <><strong>{formatPrice.format(firstTier.price)}</strong> / unit at {formatNumber.format(firstTier.quantity)}+</> : 'Request pricing'}</p>
      </div>
    </a>
  </article>;
}

function Catalog({ startDepartment = '', page = 1 }) {
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState(startDepartment);
  const [sort, setSort] = useState('featured');
  const [visible, setVisible] = useState(perPage);
  const [offset, setOffset] = useState((page - 1) * perPage);
  const words = tokenize(search);
  const matches = products.filter(product =>
    (!department || product.departments.includes(department)) && words.every(word => searchIndex.get(product.id).includes(word))
  );
  const firstPrice = product => product.tiers[0].price || Infinity;
  if (sort === 'price') matches.sort((a, b) => firstPrice(a) - firstPrice(b) || featuredSort(a, b));
  else if (sort === 'name') matches.sort((a, b) => a.title.localeCompare(b.title));
  else if (sort === 'minimum') matches.sort((a, b) => a.tiers[0].quantity - b.tiers[0].quantity || featuredSort(a, b));
  else matches.sort(featuredSort);

  return <>
    {!startDepartment && page === 1 && <section className="hero">
      <div className="container hero-inner">
        <div className="hero-copy">
          <p className="eyebrow"><span></span> The Merch Club Catalog</p>
          <h1>Find something<br />worth <em>branding.</em></h1>
          <p>Apparel, gifts, event gear, and the good stuff in between. Build a shortlist and we’ll handle the details.</p>
          <a className="button primary" href="#browse">Browse the catalog <ChevronRight size={17} /></a>
        </div>
        <div className="hero-media" aria-hidden="true"></div>
      </div>
    </section>}
    <section id="browse" className="container browse">
      <div className="browse-title">{startDepartment || page > 1
        ? <h1>{startDepartment ? 'Custom ' + startDepartment : 'Product catalog'}</h1>
        : <h2>Explore products</h2>}
        <p>{formatNumber.format(products.length)} products to make your own.</p></div>
      <div className="searchbar">
        <label className="search-field">
          <Search size={21} aria-hidden="true" />
          <input type="search" aria-label="Search by product or SKU" placeholder="Search by product or SKU" value={search} onChange={event => { setSearch(event.target.value); setVisible(perPage); setOffset(0); }} />
          {search && <button type="button" aria-label="Clear search" onClick={() => { setSearch(''); setVisible(perPage); setOffset(0); }}><X size={19} /></button>}
        </label>
        <label className="sort-field">
          <span>Sort by</span>
          <select aria-label="Sort products" value={sort} onChange={event => { setSort(event.target.value); setVisible(perPage); setOffset(0); }}>
            <option value="featured">Featured</option><option value="price">Unit price</option>
            <option value="minimum">Lowest minimum</option><option value="name">Name A–Z</option>
          </select>
          <ChevronDown size={17} aria-hidden="true" />
        </label>
      </div>
      <nav className="filters" aria-label="Filter by department">
        {['', ...departmentList].map(name => <a href={(name ? categoryUrl(name) : catalogPath) + '#browse'} aria-current={department === name ? 'page' : undefined} key={name}
          onClick={event => {
            if (!search && sort === 'featured') return;
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault(); setDepartment(name); setVisible(perPage); setOffset(0);
          }}>{departmentLabels[name] ?? (name || 'All products')}</a>)}
      </nav>
      <div className="results-meta"><p aria-live="polite">{formatNumber.format(matches.length)} {matches.length === 1 ? 'product' : 'products'}</p><p>USD pricing by quantity</p></div>
      {matches.length ?
        <div className="product-grid">{matches.slice(offset, offset + visible).map(product => <ProductCard key={product.id} product={product} />)}</div> :
        <div className="empty"><Search size={28} /><h3>No matching products</h3><p>Try a different search or clear the department filter.</p><a className="button secondary" href={catalogPath + '#browse'}>Clear filters</a></div>
      }
      {matches.length > offset + visible && <div className="load-more"><p>Showing {formatNumber.format(offset + 1)}–{formatNumber.format(offset + visible)} of {formatNumber.format(matches.length)}</p>
        <button type="button" className="button secondary" onClick={() => setVisible(count => count + perPage)}>Show more <ChevronDown size={17} /></button></div>}
      {!search && sort === 'featured' && <nav aria-label="Catalog pages" className="pagination">
        {page > 1 && <a href={pageUrl(department, page - 1) + '#browse'}>Previous page</a>}
        {matches.length > page * perPage && <a href={pageUrl(department, page + 1) + '#browse'}>Next page</a>}
      </nav>}
    </section>
  </>;
}

function ProductGallery({ product }) {
  const media = productMedia[product.id];
  const [active, setActive] = useState(0);
  const photo = media?.images[active];
  if (!photo) return <div>
    <div className="detail-media"><ProductIllustration product={product} /></div>
    <p className="illustration-caption">Category illustration</p>
  </div>;
  const labels = { studio: 'Studio', detail: 'Detail', context: 'In context' };
  const label = labels[photo.shot];
  return <div>
    <div className="detail-media"><img className="product-photo" src={photo.src} width="1024" height="1024"
      alt={product.title + ' in ' + media.variant + ', ' + label.toLowerCase() + ' view'} /></div>
    <div className="gallery-controls" aria-label="Product images">
      {media.images.map((image, index) => <button type="button" key={image.shot} onClick={() => setActive(index)} aria-pressed={active === index}>
        <img width="56" height="56" src={image.src} alt="" loading="lazy" /><span>{labels[image.shot]}</span>
      </button>)}
    </div>
    <p className="illustration-caption">Product visualization for {media.variant}</p>
  </div>;
}

function Product({ product, add }) {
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
        <p className="eyebrow">{departmentLabels[product.departments[0]] ?? product.departments[0]} <span></span> SKU {product.sku}</p>
        <h1>{product.title}</h1>
        <p className="detail-description">Tell us how you’d like to make it yours. We’ll confirm product options, stock, decoration, and the delivered price with your quote.</p>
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
  const route = pathname.match(/^\/products\/([^/]+)\/?$/);
  const listing = pathname.match(/^\/products(?:\/category\/([a-z0-9-]+))?(?:\/page\/([1-9]\d*))?\/?$/);
  const startDepartment = listing?.[1] ? departmentList.find(name => departmentSlug(name) === listing[1]) ?? '' : '';
  const page = Number(listing?.[2] ?? 1);
  const product = route ? byId.get(route[1]) : null;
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
    {product ? <Product key={product.id} product={product} add={add} /> : route ?
      <main className="container empty" id="main"><h1>Product unavailable</h1><a className="button secondary" href={catalogPath}>Back to catalog</a></main> :
      <main id="main"><Catalog startDepartment={startDepartment} page={page} /></main>}
    <QuoteDrawer open={quoteOpen} setOpen={setQuoteOpen} items={items} submitQuote={submitQuote}
      remove={index => changeItems(current => current.filter((_, i) => i !== index))} />
  </div>;
}
