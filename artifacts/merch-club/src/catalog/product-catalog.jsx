import React, { useEffect, useState } from 'react';
import { Sheet, SheetContent, SheetTitle, SheetDescription, SheetClose } from '@/components/ui/sheet';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import {
  ArrowUpRight, Award, Backpack, ChevronDown, ChevronLeft, ChevronRight,
  Coffee, Download, Flag, Gift, Headphones, Package, PenLine, Search, ShoppingBag, Tent,
  SlidersHorizontal, Trash2, Truck, X, Zap
} from 'lucide-react';
import productMedia from './product-media.json';

import { createMerchClubQuoteClient } from './merch-club-quote.mjs';
import { estimateItem } from './catalog-estimate.mjs';
import {
  bulkPath, bulkTitle, catalogPath, catalogRouteByPath, categoryGroups, categoryPhoto, categoryUrl, departmentList,
  freeShippingIds, isOcean, lowestPriceTier, pageUrl, perPage, products, sourcePhotos, supplierDetails,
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

function photoSource(src, width) {
  return src.startsWith('https://weiwo-erp.oss-accelerate.aliyuncs.com/') && !src.includes('?')
    ? src + '?x-oss-process=image/resize,w_' + width + '/format,webp'
    : src;
}

function CatalogPhoto({ photo, product, alt, loading }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <ProductIllustration product={product} />;
  return <img className="product-photo" src={photoSource(photo.src, 640)}
    srcSet={[320, 640, 1024].map(width => photoSource(photo.src, width) + ' ' + width + 'w').join(', ')}
    sizes={loading === 'lazy' ? '(max-width: 640px) 50vw, (max-width: 960px) 33vw, 25vw' : '(max-width: 640px) 100vw, 50vw'}
    loading={loading} width="1024" height="1024"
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
      </div>
      <div className="card-content">
        <div className="card-meta"><span>{isOcean(product) ? 'Ocean freight' : departmentLabels[product.departments[0]] ?? product.departments[0]}</span><span>#{product.sku}</span></div>
        <h3>{product.title}</h3>
        <p>{low ? <>As low as <strong>{formatPrice.format(low.price)}</strong> / unit at {formatNumber.format(low.quantity)}+</> : 'Request pricing'}</p>
        {freeShippingIds.has(product.id) && <span className="shipping-eligibility"><Truck size={14} /> Free shipping eligible</span>}
      </div>
    </a>
  </article>;
}

// Photo category carousel adapted from Shadcnblocks product-categories22.
// Compact, white thumbnails match the supplier catalog browsing pattern.
function CategoryPhotoNavigation({ department, subcategory }) {
  const [api, setApi] = useState();
  const group = categoryGroups.find(group => group.name === department);
  const categories = group ? [
    { name: 'Shop all', href: categoryUrl(group.name), imageName: group.name,
      productIds: [...new Set(group.children.flatMap(child => child.productIds))], current: !subcategory },
    ...group.children.map(child => ({ ...child, href: categoryUrl(group.name, child.name), current: child.name === subcategory })),
  ] : categoryGroups.map(group => ({
    name: group.name, href: categoryUrl(group.name),
    productIds: [...new Set(group.children.flatMap(child => child.productIds))],
  }));
  const selected = categories.findIndex(category => category.current);
  useEffect(() => {
    if (!api || selected < 0) return;
    const showSelected = () => {
      const slide = api.slideNodes()[selected]?.getBoundingClientRect();
      const viewport = api.rootNode().getBoundingClientRect();
      if (slide && (slide.left < viewport.left - 1 || slide.right > viewport.right + 1)) api.scrollTo(selected, true);
    };
    showSelected();
    api.on('reInit', showSelected);
    return () => { api.off('reInit', showSelected); };
  }, [api, selected]);
  return <nav className="category-photos" aria-label={group ? group.name + ' subcategories' : 'Shop departments'}>
    <Carousel opts={{ align: 'start', containScroll: 'trimSnaps', slidesToScroll: 1 }}
      setApi={setApi} className="category-carousel" aria-label="Browse categories by photo">
      <CarouselContent className="category-photo-track">
        {categories.map(category => {
          const image = categoryPhoto(category.imageName || category.name, category.productIds);
          return <CarouselItem key={category.href} className="category-photo-slide">
            <a href={category.href} className="category-photo-link" aria-current={category.current ? 'page' : undefined}>
              <span className="category-photo-frame">
                {image && <img src={photoSource(image.photo.src, 192)} width="96" height="96" alt=""
                  loading="lazy" decoding="async" referrerPolicy="no-referrer" />}
              </span>
              <span className="category-photo-name">{category.name}</span>
            </a>
          </CarouselItem>;
        })}
      </CarouselContent>
      <CarouselPrevious className="category-photo-prev" aria-label="Previous categories" />
      <CarouselNext className="category-photo-next" aria-label="Next categories" />
    </Carousel>
  </nav>;
}

// Category sidebar and mobile Sheet adapted from Shadcnblocks product-list20.
function CategoryNavigation({ department, subcategory, bulk }) {
  return <nav className="category-tree" aria-label="Product categories">
    <a className="category-overview" href={catalogPath}>All products</a>
    <a className="category-overview" href={bulkPath} aria-current={bulk ? 'page' : undefined}>{bulkTitle}</a>
    {categoryGroups.map(group => <details key={group.name} open={department === group.name || !department}>
      <summary>{group.name}<ChevronDown size={15} /></summary>
      <a href={categoryUrl(group.name)} aria-current={department === group.name && !subcategory ? 'page' : undefined}>All {group.name.toLowerCase()}</a>
      {group.children.map(child => <a key={child.name} href={categoryUrl(group.name, child.name)}
        aria-current={department === group.name && subcategory === child.name ? 'page' : undefined}>
        <span>{child.name}</span><span>{child.productIds.length}</span>
      </a>)}
    </details>)}
  </nav>;
}

function Catalog({ startDepartment = '', subcategory = '', page = 1, bulk = false }) {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('featured');
  const [freeOnly, setFreeOnly] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visible, setVisible] = useState(perPage);
  const [offset, setOffset] = useState((page - 1) * perPage);
  const words = tokenize(search);
  const child = categoryGroups.find(group => group.name === startDepartment)?.children.find(child => child.name === subcategory);
  const childIds = new Set(child?.productIds);
  const collection = products.filter(product => (!bulk || isOcean(product)) &&
    (!startDepartment || product.departments.includes(startDepartment)) && (!child || childIds.has(product.id)));
  const matches = collection.filter(product =>
    (!freeOnly || freeShippingIds.has(product.id)) && words.every(word => searchIndex.get(product.id).includes(word))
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
        ? <h1>{subcategory || (startDepartment ? 'Custom ' + startDepartment : 'Product catalog')}</h1>
        : <h2>Explore products</h2>}
        <p>{formatNumber.format(collection.length)} {bulk ? 'products with ocean freight pricing' : 'products to make your own'}.</p></div>
      {bulk && <p className="bulk-note">Compare quantity breaks. We’ll confirm decoration, freight, and delivery timing with your quote.</p>}
      <CategoryPhotoNavigation department={startDepartment} subcategory={subcategory} />
      <div className="store-layout">
      <aside className="store-sidebar"><CategoryNavigation department={startDepartment} subcategory={subcategory} bulk={bulk} /></aside>
      <div className="store-results">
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
      <div className="store-filter-bar">
        <button className="button secondary mobile-categories" onClick={() => setFiltersOpen(true)} type="button"><SlidersHorizontal size={17} />Categories</button>
        <label className="shipping-filter"><input type="checkbox" checked={freeOnly} onChange={event => {
          setFreeOnly(event.target.checked); setOffset(0); setVisible(perPage);
        }} />Free shipping eligible</label>
      </div>
      <div className="results-meta"><p aria-live="polite">{formatNumber.format(matches.length)} {matches.length === 1 ? 'product' : 'products'}</p><p>USD pricing by quantity</p></div>
      {matches.length ?
        <div className="product-grid">{matches.slice(offset, offset + visible).map(product => <ProductCard key={product.id} product={product} />)}</div> :
        <div className="empty"><Search size={28} /><h3>No matching products</h3><p>Try a different search or clear the department filter.</p><a className="button secondary" href={(bulk ? bulkPath : catalogPath) + '#browse'}>Clear filters</a></div>
      }
      {matches.length > offset + visible && <div className="load-more"><p>Showing {formatNumber.format(offset + 1)}–{formatNumber.format(offset + visible)} of {formatNumber.format(matches.length)}</p>
        <button type="button" className="button secondary" onClick={() => setVisible(count => count + perPage)}>Show more <ChevronDown size={17} /></button></div>}
      {!search && !freeOnly && sort === 'featured' && <nav aria-label="Catalog pages" className="pagination">
        {page > 1 && <a href={pageUrl(startDepartment, page - 1, bulk, subcategory) + '#browse'}>Previous page</a>}
        {matches.length > page * perPage && <a href={pageUrl(startDepartment, page + 1, bulk, subcategory) + '#browse'}>Next page</a>}
      </nav>}
      <p className="shipping-footnote">Free standard shipping is listed on eligible supplier items. Destination, service, and order eligibility are confirmed with your quote.</p>
      </div></div>
    </section>
    <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
      <SheetContent side="left" className="mc-catalog-layer catalog-category-sheet !z-[100] overflow-y-auto p-6">
        <SheetTitle>Shop by category</SheetTitle>
        <SheetDescription>Browse the Merch Club catalog.</SheetDescription>
        <CategoryNavigation department={startDepartment} subcategory={subcategory} bulk={bulk} />
      </SheetContent>
    </Sheet>
  </>;
}

// Vertical image rail adapted from Shadcnblocks product-detail9.
function ProductGallery({ product, color, onColorChange }) {
  const mockups = productMedia[product.id];
  const labels = { studio: 'Studio', detail: 'Detail', context: 'In context' };
  const photos = sourcePhotos(product).map(image => ({
    ...image, supplier: true,
  })).concat((mockups?.images ?? []).map(image => ({
    src: image.src, label: labels[image.shot], color: mockups.variant, supplier: false,
  })));
  const [active, setActive] = useState(0);
  useEffect(() => {
    const index = photos.findIndex(image => image.color === color);
    if (color && index >= 0) setActive(index);
  }, [product.id, color]);
  const photo = photos[active];
  if (!photo) return <div>
    <div className="detail-media"><ProductIllustration product={product} /></div>
    <p className="illustration-caption">Category illustration</p>
  </div>;
  return <div className="product-gallery">
    <div className="detail-media"><CatalogPhoto key={photo.src} photo={photo} product={product}
      alt={[product.title, photo.color, photo.label].filter(Boolean).join(' · ')} /></div>
    {photos.length > 1 && <div className="gallery-controls" aria-label="Product images">
      {photos.map((image, index) => <button type="button" key={image.src} onClick={() => {
        setActive(index);
        if (image.color) onColorChange(image.color);
      }} aria-pressed={active === index}>
        <img width="56" height="56" src={photoSource(image.src, 112)} alt="" loading="lazy" referrerPolicy="no-referrer" />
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
  const [commerce, setCommerce] = useState(null);
  const [pricingStatus, setPricingStatus] = useState('loading');
  const [configurationId, setConfigurationId] = useState('');
  const [color, setColor] = useState('');
  const [zip, setZip] = useState('');
  const [quantity, setQuantity] = useState(String(product.tiers[0].quantity));
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/catalog/configuration/' + product.id, {signal: controller.signal})
      .then(response => {
        if (!response.ok) throw new Error('Pricing unavailable');
        return response.json();
      })
      .then(data => {
        setCommerce(data);
        setConfigurationId(data.configurations[0]?.id ?? '');
        setPricingStatus('ready');
      })
      .catch(error => { if (error.name !== 'AbortError') setPricingStatus('error'); });
    return () => controller.abort();
  }, [product.id]);
  const configuration = commerce?.configurations.find(item => item.id === configurationId);
  const tiers = configuration?.tiers ?? product.tiers;
  const minimum = tiers[0].quantity;
  const validQuantity = Number.isSafeInteger(Number(quantity)) && Number(quantity) >= minimum && Number(quantity) <= 10_000_000;
  const estimate = validQuantity ? estimateItem(product, commerce, {quantity: Number(quantity), configurationId}) : null;
  const cents = amount => formatPrice.format(amount / 100);
  return <main className="container product-page" id="main">
    <a className="back-link" href={catalogPath}><ChevronLeft size={17} /> All products</a>
    <div className="product-layout">
      <ProductGallery product={product} color={color} onColorChange={setColor} />
      <div className="details">
        <p className="eyebrow">{isOcean(product) ? 'Ocean freight' : departmentLabels[product.departments[0]] ?? product.departments[0]} <span></span> SKU {product.sku}</p>
        <h1>{product.title}</h1>
        {low && <p className="detail-low">As low as <strong>{formatPrice.format(low.price)}</strong> / unit at {formatNumber.format(low.quantity)}+</p>}
        <p className="detail-description">{details?.description || 'Tell us how you’d like to make it yours. We’ll confirm product options, stock, decoration, and the delivered price with your quote.'}</p>
        <form className="product-configurator" onSubmit={event => {
          event.preventDefault();
          const preferences = [
            color && 'Color: ' + color, estimate?.decoration && 'Decoration: ' + estimate.decoration,
            zip && 'Destination ZIP: ' + zip, notes.trim(),
          ].filter(Boolean).join('\n');
          add({ id: product.id, quantity: Number(quantity), notes: preferences });
          setStatus('Added to your quote bag.');
        }}>
          <h2>Build your order</h2>
          {details?.colors.length > 0 && <label>Product color
            <select value={color} onChange={event => setColor(event.target.value)} required>
              <option value="">Choose a color</option>
              {details.colors.map(value => <option key={value}>{value}</option>)}
            </select>
          </label>}
          {commerce?.configurations.length > 0 && <label>Decoration
            <select value={configurationId} onChange={event => setConfigurationId(event.target.value)}>
              {commerce.configurations.map(item => <option key={item.id} value={item.id}>
                {item.method} · {item.option} · {item.locations} {item.locations === 1 ? 'location' : 'locations'}
              </option>)}
            </select>
          </label>}
          <div className="quantity-row"><label>Quantity<input type="number" min={minimum} step="1" max="10000000" required value={quantity}
            onChange={event => { setQuantity(event.target.value); setStatus(''); }} /></label>
            {estimate && <span>{formatPrice.format(estimate.unitPrice)} per unit</span>}</div>
          {estimate && <div className="estimate-summary" aria-live="polite">
            <div><span>{formatNumber.format(estimate.quantity)} items</span><strong>{cents(estimate.productCents)}</strong></div>
            <div><span>Setup</span><span>{estimate.setupCents === null ? 'Confirmed with quote' : cents(estimate.setupCents)}</span></div>
            <div><span>Shipping &amp; tax</span><span>Confirmed with quote</span></div>
            <div className="estimate-subtotal"><span>Estimated {estimate.subtotalCents === null ? 'merchandise' : 'subtotal'}</span>
              <strong>{cents(estimate.subtotalCents ?? estimate.productCents)}</strong></div>
          </div>}
          {pricingStatus === 'loading' && <p className="price-note">Loading decoration pricing…</p>}
          {pricingStatus === 'error' && <p className="price-note">Decoration pricing will be confirmed with your quote.</p>}
          <label>Delivery ZIP <span>(optional)</span><input className="delivery-zip" value={zip} onChange={event => setZip(event.target.value)}
            pattern="[0-9]{5}(-[0-9]{4})?" inputMode="numeric" autoComplete="postal-code" maxLength="10" placeholder="68124" /></label>
          <p className="shipping-note"><Truck size={17} aria-hidden="true" />{freeShippingIds.has(product.id)
            ? 'Free standard shipping eligible. We’ll confirm eligibility for your destination.'
            : 'We’ll confirm freight for your quantity and destination.'}</p>
          <label>Artwork or project notes <span>(optional)</span>
            <textarea value={notes} maxLength={300} rows="2" placeholder="Example: Black, one logo on the front"
              onChange={event => { setNotes(event.target.value); setStatus(''); }} />
          </label>
          <button className="button primary" type="submit"><ShoppingBag size={17} /> Add to quote bag</button>
          <p className="form-status" aria-live="polite">{status}</p>
        </form>
        <details className="quantity-pricing"><summary>Quantity price breaks</summary>
          <table><thead><tr><th scope="col">Quantity</th><th scope="col">Per unit</th></tr></thead>
            <tbody>{tiers.map(tier => <tr key={tier.quantity}><td>{formatNumber.format(tier.quantity)}+</td><td>{formatPrice.format(tier.price)}</td></tr>)}</tbody>
          </table>
        </details>
        <p className="price-note">USD estimates. Final pricing, shipping, tax, and artwork are confirmed before production.</p>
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
      <main id="main"><Catalog startDepartment={route?.department} subcategory={route?.subcategory} page={route?.page} bulk={route?.bulk} /></main>}
    <QuoteDrawer open={quoteOpen} setOpen={setQuoteOpen} items={items} submitQuote={submitQuote}
      remove={index => changeItems(current => current.filter((_, i) => i !== index))} />
  </div>;
}
