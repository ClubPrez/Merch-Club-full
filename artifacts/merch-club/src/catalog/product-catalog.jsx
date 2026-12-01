import React, { useEffect, useRef, useState } from 'react';
import { Sheet, SheetContent, SheetTitle, SheetDescription, SheetClose } from '@/components/ui/sheet';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import {
  ArrowRight, ArrowUpRight, BadgeCheck, Ship, ZoomIn, Award, Backpack, ChevronDown, ChevronLeft, ChevronRight,
  Coffee, Download, Flag, Gift, Headphones, Package, PenLine, Search, ShoppingBag, Tent,
  SlidersHorizontal, Trash2, Truck, X, Zap
} from 'lucide-react';
import productMedia from './product-media.json';

import { createMerchClubQuoteClient } from './merch-club-quote.mjs';
import { estimateItem } from './catalog-estimate.mjs';
import {
  bulkPath, bulkTitle, catalogPath, catalogRouteByPath, categoryGroups, categoryPhoto, categoryUrl, departmentList,
  freeShippingIds, initialConfigurationId, isOcean, lowestPriceTier, pageUrl, perPage, productDescription, products, sourcePhotos, supplierDetails,
} from './catalog-routes';
import './catalog.css';
import { useCatalogProducts } from './catalog-visibility';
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

function CatalogPhoto({ photo, product, alt, loading, onError }) {
  const [failed, setFailed] = useState(false);
  const imageRef = useRef(null);
  const markFailed = () => { setFailed(true); onError?.(); };
  useEffect(() => {
    // A prerendered image may have already failed before React attaches its listener.
    if (imageRef.current?.complete && !imageRef.current.naturalWidth) markFailed();
  }, [photo.src]);
  if (failed) return <ProductIllustration product={product} />;
  return <img ref={imageRef} className="product-photo" src={photoSource(photo.src, 640)}
    srcSet={[320, 640, 1024].map(width => photoSource(photo.src, width) + ' ' + width + 'w').join(', ')}
    sizes={loading === 'lazy' ? '(max-width: 640px) 50vw, (max-width: 960px) 33vw, 25vw' : '(max-width: 640px) 100vw, 50vw'}
    loading={loading} width="1024" height="1024"
    alt={alt} referrerPolicy="no-referrer" onError={markFailed} />;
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
  const available = useCatalogProducts();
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
          const image = categoryPhoto(category.imageName || category.name, category.productIds, available);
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
  const availableIds = new Set(useCatalogProducts().map(product => product.id));
  return <nav className="category-tree" aria-label="Product categories">
    <a className="category-overview" href={catalogPath}>All products</a>
    <a className="category-overview" href={bulkPath} aria-current={bulk ? 'page' : undefined}>{bulkTitle}</a>
    {categoryGroups.map(group => <details key={group.name} open={department === group.name || !department}>
      <summary>{group.name}<ChevronDown size={15} /></summary>
      <a href={categoryUrl(group.name)} aria-current={department === group.name && !subcategory ? 'page' : undefined}>All {group.name.toLowerCase()}</a>
      {group.children.map(child => <a key={child.name} href={categoryUrl(group.name, child.name)}
        aria-current={department === group.name && subcategory === child.name ? 'page' : undefined}>
        <span>{child.name}</span><span>{child.productIds.filter(id => availableIds.has(id)).length}</span>
      </a>)}
    </details>)}
  </nav>;
}

function Catalog({ startDepartment = '', subcategory = '', page = 1, bulk = false }) {
  const available = useCatalogProducts();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('featured');
  const [freeOnly, setFreeOnly] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visible, setVisible] = useState(perPage);
  const [offset, setOffset] = useState((page - 1) * perPage);
  const words = tokenize(search);
  const child = categoryGroups.find(group => group.name === startDepartment)?.children.find(child => child.name === subcategory);
  const childIds = new Set(child?.productIds);
  const collection = available.filter(product => (!bulk || isOcean(product)) &&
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

// Adapted from Shadcnblocks product-detail9 for real supplier views and artwork inspection.
function ProductGallery({ product, title, color, onColorChange }) {
  const mockups = productMedia[product.id];
  const photos = sourcePhotos(product).concat((mockups?.images ?? []).map(image => ({
    src: image.src, label: 'Concept mockup', color: mockups.variant,
  })));
  const [active, setActive] = useState(0);
  const [enlarged, setEnlarged] = useState(false);
  const [zoomError, setZoomError] = useState('');
  const [failedPhotos, setFailedPhotos] = useState(() => new Set());
  const dialogRef = useRef(null);
  const image = photos[active];
  useEffect(() => {
    if (!color) return;
    setActive(current => {
      if (photos[current]?.color === color) return current;
      const index = photos.findIndex(photo => photo.color === color);
      return index < 0 ? current : index;
    });
  }, [product.id, color]);
  const rail = useRef(null);
  useEffect(() => {
    const element = rail.current?.children[active];
    if (!element) return;
    const strip = rail.current;
    if (element.offsetLeft < strip.scrollLeft || element.offsetLeft + element.offsetWidth > strip.scrollLeft + strip.clientWidth)
      strip.scrollLeft = element.offsetLeft - (strip.clientWidth - element.offsetWidth) / 2;
  }, [active]);
  if (!image) return <figure className="pdp-gallery"><div className="pdp-photo"><ProductIllustration product={product} /></div><figcaption>Product photo available on request</figcaption></figure>;
  const photoFailed = failedPhotos.has(image.src);
  function recordFailure() {
    setFailedPhotos(previous => new Set([...previous, image.src]));
  }
  const caption = [image.label === 'Concept mockup' ? image.label : '', image.color].filter(Boolean).join(' · ') || 'Product view';
  const alt = title + ' · ' + caption + ' ' + (active + 1);
  function select(index) {
    setActive(index);
    const choice = photos[index].color;
    if (choice && supplierDetails[product.id]?.colors.includes(choice)) onColorChange(choice);
  }
  return <figure className="pdp-gallery">
    <button className="pdp-photo" type="button" onClick={() => { setEnlarged(true); dialogRef.current?.showModal(); }} disabled={photoFailed} aria-label={'Enlarge photo of ' + title}>
      {photoFailed ? <span className="pdp-missing">Photo unavailable</span> : <>
        <CatalogPhoto key={image.src} photo={image} product={product} alt={alt} onError={recordFailure} />
        <span className="pdp-zoom"><ZoomIn size={18} aria-hidden="true" /></span>
      </>}
    </button>
    <figcaption><span>{caption}</span><span>{active + 1} / {photos.length}</span></figcaption>
    {photos.length > 1 && <div className="pdp-thumbs" aria-label="Product photos" ref={rail}>
      {photos.map((photo, i) => <button type="button" key={photo.src + i} aria-pressed={i === active}
        aria-label={'View photo ' + (i + 1) + (photo.color ? ', ' + photo.color : '')} onClick={() => select(i)}>
        <span className="pdp-thumb-number" aria-hidden="true">{i + 1}</span>
        <img ref={node => { if (node?.complete && !node.naturalWidth) node.hidden = true; }} src={photoSource(photo.src, 128)} alt="" width="60" height="60" loading="lazy" referrerPolicy="no-referrer" onError={event => { event.currentTarget.hidden = true; }} />
      </button>)}
    </div>}
    <dialog ref={dialogRef} onClose={() => setEnlarged(false)} className="pdp-lightbox" aria-label={'Photos of ' + title}>
      <div className="pdp-lightbox-head"><span>{title}</span><button type="button" aria-label="Close enlarged photo" onClick={() => dialogRef.current.close()}><X size={20} /></button></div>
      {enlarged && (zoomError === image.src || photoFailed ?
        <p className="pdp-missing">This photo is unavailable in the enlarged view.</p> :
        <img key={image.src} src={photoSource(image.src, 1400)} alt={alt} onError={() => setZoomError(image.src)}
          referrerPolicy="no-referrer" width="1000" height="1000" />)}
      <div className="pdp-lightbox-foot"><button type="button" aria-label="Previous photo" disabled={active === 0} onClick={() => select(active - 1)}><ChevronLeft /></button>
        <span aria-live="polite">{caption} · {active + 1} of {photos.length}</span>
        <button type="button" aria-label="Next photo" disabled={active === photos.length - 1} onClick={() => select(active + 1)}><ChevronRight /></button></div>
    </dialog>
  </figure>;
}

function ProductSpecifications({ details }) {
  if (!details) return null;
  const methods = details.decoration.map(method => {
    const options = method.options.filter(option => option.toLowerCase() !== method.name.toLowerCase());
    return [method.name, options.join(', ')].filter(Boolean).join(' · ');
  });
  const specs = [
    ['Material', details.material], ['Dimensions', details.dimensions.join(' / ')],
    ['Imprint locations', details.imprintLocations.join(', ')], ['Imprint area', details.imprintSizes.join(' / ')],
    ['Decoration methods', methods.join(' / ')], ['Product colors', details.colors.join(', ')],
  ].filter(([, value]) => value);
  return <section className="pdp-specs" aria-label="Product specifications and artwork">
    {specs.length > 0 && <details open><summary>Product &amp; imprint details <ChevronDown size={18} /></summary>
      <dl>{specs.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
    </details>}
    {details.templates.length > 0 && <details><summary>Artwork templates <span>{details.templates.length} <ChevronDown size={18} /></span></summary>
      <ul>{details.templates.map(template => <li key={template.url}><a href={template.url} target="_blank" rel="noopener noreferrer"><Download size={16} />{template.name}</a></li>)}</ul>
    </details>}
  </section>;
}

function decorationLabel(item) {
  const option = item.option?.toLowerCase() === item.method.toLowerCase() ? '' : item.option;
  return [item.method, option, item.locations + (item.locations === 1 ? ' location' : ' locations')].filter(Boolean).join(' · ');
}

function Product({ product, add }) {
  const details = supplierDetails[product.id];
  const [commerce, setCommerce] = useState(null);
  const [pricingStatus, setPricingStatus] = useState('loading');
  const [configurationId, setConfigurationId] = useState('');
  const [color, setColor] = useState('');
  const [zip, setZip] = useState('');
  const [quantity, setQuantity] = useState(String(product.tiers[0].quantity));
  const [notes, setNotes] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/catalog/configuration/' + product.id, {signal: controller.signal})
      .then(response => {
        if (!response.ok) throw new Error('Pricing unavailable');
        return response.json();
      })
      .then(data => {
        setCommerce(data);
        const preferred = initialConfigurationId(product.id);
        setConfigurationId(data.configurations.find(item => item.id === preferred)?.id ?? data.configurations[0]?.id ?? '');
        setPricingStatus('ready');
      })
      .catch(error => { if (error.name !== 'AbortError') setPricingStatus('error'); });
    return () => controller.abort();
  }, [product.id]);
  const configuration = commerce?.configurations.find(item => item.id === configurationId);
  const tiers = configuration?.tiers ?? product.tiers;
  const minimum = tiers[0].quantity;
  const low = lowestPriceTier({tiers});
  const amount = Number(quantity);
  const valid = Number.isSafeInteger(amount) && amount >= minimum && amount <= 10_000_000;
  const estimate = valid ? estimateItem(product, commerce, {quantity: amount, configurationId}) : null;
  const activeTier = valid ? tiers.filter(tier => tier.quantity <= amount).at(-1) : undefined;
  const savings = activeTier ? Math.round((tiers[0].price - activeTier.price) * 1000) / 1000 : 0;
  const nextTier = activeTier && tiers.find(tier => tier.quantity > amount && tier.price < activeTier.price);
  const cents = value => formatPrice.format(value / 100);
  const title = product.title.replace(/\s*(?:[–-]\s*)?\(\s*ocean\s*\)\s*$|\s*[-–]\s*ocean\s*$/i, '');

  return <main className="container pdp" id="main">
    <div className="pdp-layout">
      <header className="pdp-heading">
        <p className="pdp-kicker">Item #{product.sku}</p>
        <h1>{title}</h1>
        {low && <div className="pdp-start-price"><span>As low as</span> <strong>{formatPrice.format(low.price)}</strong><span>/ unit at {formatNumber.format(low.quantity)}+</span>
          <a href="#pdp-pricing">See price breaks</a></div>}
      </header>
      <div className="pdp-display"><ProductGallery product={product} title={title} color={color} onColorChange={setColor} />
        <ProductSpecifications details={details} />
      </div>
      <div className="pdp-purchase">
        <div className="pdp-story">
          <p className="pdp-description">{productDescription(product)}</p>
          {isOcean(product) && <a className="pdp-ocean" href={bulkPath}><Ship size={16} /> Ocean freight · Bulk buying discounts <ChevronRight size={14} /></a>}
        </div>
        <form className="pdp-form" onSubmit={event => {
          event.preventDefault();
          if (!valid) return;
          const preferences = [color && 'Color: ' + color, configuration && 'Decoration: ' + decorationLabel(configuration),
            zip && 'Destination ZIP: ' + zip, notes.trim()].filter(Boolean).join('\n');
          add({id: product.id, quantity: amount, notes: preferences}, event.nativeEvent.submitter || document.activeElement);
        }}>
          <h2>Make it yours</h2>
          <div className="pdp-options">
            {details?.colors.length > 0 && <label>Product color<select value={color} onChange={event => setColor(event.target.value)} required>
              <option value="">Choose a color</option>{details.colors.map(value => <option key={value}>{value}</option>)}
            </select></label>}
            {commerce?.configurations.length > 0 && <label>Decoration<select value={configurationId} onChange={event => setConfigurationId(event.target.value)}>
              {commerce.configurations.map(item => <option key={item.id} value={item.id}>{decorationLabel(item)}</option>)}
            </select></label>}
          </div>
          <fieldset className="pdp-volume" id="pdp-pricing" tabIndex={-1}><legend>Volume pricing</legend>
            <div className="pdp-tiers">{tiers.map(tier => <button type="button" key={tier.quantity} aria-pressed={activeTier?.quantity === tier.quantity}
              onClick={() => setQuantity(String(tier.quantity))} aria-label={formatNumber.format(tier.quantity) + ' units at ' + formatPrice.format(tier.price) + ' each'}>
              <span>{formatNumber.format(tier.quantity)}+</span><strong>{formatPrice.format(tier.price)}</strong></button>)}</div>
            <div className="pdp-quantity"><label htmlFor="pdp-qty">Your quantity</label>
              <input id="pdp-qty" type="number" min={minimum} step="1" max="10000000" required value={quantity} onChange={event => setQuantity(event.target.value)} />
              <span>Minimum {formatNumber.format(minimum)}</span></div>
            {valid && (savings > 0 || nextTier) && <p className="pdp-volume-note" aria-live="polite">{savings > 0
              ? 'Your unit price is ' + formatPrice.format(savings) + ' lower than at ' + formatNumber.format(minimum) + ' units.'
              : 'At ' + formatNumber.format(nextTier.quantity) + ' units, the price drops to ' + formatPrice.format(nextTier.price) + ' each.'}</p>}
            {!valid && <p className="pdp-validation">Enter a whole quantity from {formatNumber.format(minimum)} to 10,000,000.</p>}
          </fieldset>
          <div className="pdp-estimate" aria-live="polite">
            {estimate && <><div><span>{formatNumber.format(amount)} × {formatPrice.format(estimate.unitPrice)}</span><span>{cents(estimate.productCents)}</span></div>
              <div><span>Decoration setup</span><span>{estimate.setupCents === null ? 'Confirmed with quote' : cents(estimate.setupCents)}</span></div>
              <div className="pdp-total"><strong>{estimate.subtotalCents === null ? 'Estimated merchandise' : 'Estimated subtotal'}</strong><strong>{cents(estimate.subtotalCents ?? estimate.productCents)}</strong></div></>}
            <p>Shipping and tax are confirmed with your quote.</p>
          </div>
          {pricingStatus === 'loading' && <p className="pdp-info">Loading decoration options…</p>}
          {pricingStatus !== 'loading' && !configuration && <p className="pdp-info">Merch Club will confirm decoration pricing for this item.</p>}
          <details className="pdp-extras"><summary>Delivery ZIP &amp; project notes <span>Optional <ChevronDown size={16} /></span></summary>
            <label>Delivery ZIP<input onInvalid={event => { event.currentTarget.closest('details').open = true; }} value={zip} onChange={event => setZip(event.target.value)} pattern="[0-9]{5}(-[0-9]{4})?" inputMode="numeric" autoComplete="postal-code" maxLength="10" /></label>
            <label>Artwork or project notes<textarea value={notes} maxLength={300} rows="2" placeholder="Logo placement, in-hand date, or special requests" onChange={event => setNotes(event.target.value)} /></label>
          </details>
          <button className="button primary pdp-submit" type="submit"><ShoppingBag size={18} aria-hidden="true" />Add to quote bag<ArrowRight size={18} aria-hidden="true" /></button>
          <div className="pdp-service"><p><BadgeCheck size={17} />You approve the artwork before production.</p>
            {freeShippingIds.has(product.id) && <p><Truck size={17} />Eligible for free standard shipping. We’ll check your destination.</p>}
          </div>
        </form>
      </div>
    </div>
  </main>;
}

function QuoteDrawer({ open, setOpen, items, remove, submitQuote, opener }) {
  const [copied, setCopied] = useState('');
  const [submission, setSubmission] = useState({ status: 'idle' });
  const body = quoteBody(items);
  const email = 'mailto:chris@merchclub.com?subject=' + encodeURIComponent('Merch Club catalog quote') + '&body=' + encodeURIComponent(body);
  return <Sheet open={open} onOpenChange={next => { setOpen(next); if (!next) setCopied(''); }}>
    <SheetContent onCloseAutoFocus={event => {
      if (opener.current?.isConnected) {
        event.preventDefault();
        opener.current.focus();
      }
    }} className="mc-catalog-layer catalog-drawer !z-[100] w-full sm:max-w-[460px] overflow-y-auto">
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
            <a className={submitQuote ? "button secondary" : "button primary"} href={email}>Open email draft <ArrowUpRight size={17} /></a>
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
  const availableIds = new Set(useCatalogProducts().map(product => product.id));
  const [items, setItems] = useState([]);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const quoteOpener = useRef(null);
  useEffect(() => { setItems(readQuote().filter(item => availableIds.has(item.id))); }, []);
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

  function add(item, opener) {
    quoteOpener.current = opener;
    changeItems(current => [...current.filter(other => other.id !== item.id || other.notes !== item.notes), item]);
    setQuoteOpen(true);
  }

  return <div className="mc-catalog">
    <div className={'container embedded-quote' + (product ? ' pdp-nav' : '')}>
      {product && <nav aria-label="Breadcrumb"><a href={catalogPath}>Products</a><ChevronRight size={13} />
        <a href={categoryUrl(route.department)}>{route.department}</a>
        {route.subcategory && <><ChevronRight size={13} /><a href={categoryUrl(route.department, route.subcategory)}>{route.subcategory}</a></>}
      </nav>}
      <button className="quote-trigger" type="button" onClick={event => { quoteOpener.current = event.currentTarget; setQuoteOpen(true); }}>
      <ShoppingBag size={17} /> Quote bag <strong>{items.length}</strong>
    </button></div>
    {product ? <Product key={product.id} product={product} add={add} /> :
      <main id="main"><Catalog startDepartment={route?.department} subcategory={route?.subcategory} page={route?.page} bulk={route?.bulk} /></main>}
    <QuoteDrawer opener={quoteOpener} open={quoteOpen} setOpen={setQuoteOpen} items={items} submitQuote={submitQuote}
      remove={index => changeItems(current => current.filter((_, i) => i !== index))} />
  </div>;
}
