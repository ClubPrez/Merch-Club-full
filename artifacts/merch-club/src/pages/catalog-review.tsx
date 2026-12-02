import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  EyeOff,
  LoaderCircle,
  LogOut,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import SEO from "@/components/seo";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  categoryGroups,
  departmentList as riversDepartments,
  isOcean,
  lowestPriceTier,
  productDescription as riversDescription,
  products as riversProducts,
  sourcePhotos as riversPhotos,
  supplierDetails,
} from "@/catalog/catalog-routes";
import "@/catalog/catalog-review.css";
import { printProducts, lowestVariant, unitCents, productPath } from '@/print/catalog';

const printIndex = new Map(printProducts.map(p => [p.id, p]));
const products = [...riversProducts, ...printProducts.map(p => {
  const v = lowestVariant(p);
  return { id: p.id, sku: p.sku || p.handle, title: p.title, departments: [p.section === 'yard-signs' ? 'Yard Signs' : 'Trade Show', p.category],
    tiers: [{ quantity: v?.packSize ?? 1, price: v ? unitCents(v)! / 100 : 0 }] };
})];
const departmentList = [...riversDepartments, 'Yard Signs', 'Trade Show'];
const sourcePhotos = (p: (typeof products)[number]) => printIndex.get(p.id)?.images.map(i => ({ src: i.src, label: p.title, color: '' })) ?? riversPhotos(p);
const productDescription = (p: (typeof products)[number]) => printIndex.get(p.id)?.description ?? riversDescription(p);

type Status = "keep" | "hidden";
type Product = (typeof products)[number];
type States = Record<string, Status>;
const api = "/api/admin/catalog-review";
const pageSize = 24;
const price = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 3,
});
const number = new Intl.NumberFormat("en-US");

async function request(url: string, options: RequestInit = {}) {
  const response = await fetch(api + url, {
    ...options,
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  const data = await response.json();
  if (!response.ok)
    throw Object.assign(new Error(data.error || "Please try again."), {
      status: response.status,
    });
  return data;
}

function ProductPhoto({
  product,
  index = 0,
}: {
  product: Product;
  index?: number;
}) {
  const [failed, setFailed] = useState(false);
  const photo = sourcePhotos(product)[index];
  if (!photo || failed)
    return <span className="review-photo-missing">Photo unavailable</span>;
  const src =
    photo.src.startsWith("https://weiwo-erp.oss-accelerate.aliyuncs.com/") &&
    !photo.src.includes("?")
      ? photo.src + "?x-oss-process=image/resize,w_640/format,webp"
      : photo.src;
  return (
    <img
      src={src}
      alt={photo.label || product.title}
      width="640"
      height="640"
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

export default function CatalogReview() {
  const [user, setUser] = useState<string | null | undefined>();
  const [email, setEmail] = useState("chris@merchclub.com");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [states, setStates] = useState<States>({});
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [status, setStatus] = useState("pending");
  const [sort, setSort] = useState("default");
  const [oceanOnly, setOceanOnly] = useState(false);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [inspecting, setInspecting] = useState<Product | null>(null);
  const [photo, setPhoto] = useState(0);

  async function loadDecisions() {
    const result = await request("");
    setStates(result.states);
    setLoaded(true);
  }

  useEffect(() => {
    request("/session")
      .then(async (result) => {
        setUser(result.email);
        await loadDecisions();
      })
      .catch((err) => {
        setUser(null);
        if (err.status !== 401) setError(err.message);
      });
  }, []);

  const counts = useMemo(
    () => ({
      pending: products.filter((product) => !states[product.id]).length,
      keep: products.filter((product) => states[product.id] === "keep").length,
      hidden: products.filter((product) => states[product.id] === "hidden")
        .length,
    }),
    [states],
  );
  const group = categoryGroups.find((group) => group.name === department);
  const child = group?.children.find((child) => child.name === subcategory);
  const matches = useMemo(() => {
    const words = search.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const childIds = child ? new Set(child.productIds) : undefined;
    const list = products.filter(
      (product) =>
        (!department || product.departments.includes(department)) &&
        (!childIds || childIds.has(product.id)) &&
        (!oceanOnly || isOcean(product)) &&
        (status === "all" || (states[product.id] || "pending") === status) &&
        words.every((word) =>
          [product.title, product.sku, ...product.departments]
            .join(" ")
            .toLowerCase()
            .includes(word),
        ),
    );
    if (sort === "name") list.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "price")
      list.sort(
        (a, b) =>
          (lowestPriceTier(a)?.price ?? Infinity) -
          (lowestPriceTier(b)?.price ?? Infinity),
      );
    if (sort === "minimum")
      list.sort((a, b) => a.tiers[0].quantity - b.tiers[0].quantity);
    return list;
  }, [search, department, child, oceanOnly, status, states, sort]);
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  const currentPage = Math.min(page, pages - 1);
  const displayed = matches.slice(
    currentPage * pageSize,
    (currentPage + 1) * pageSize,
  );
  useEffect(() => {
    setPage(0);
    setSelected(new Set());
  }, [search, department, subcategory, oceanOnly, status, sort]);

  async function signIn(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (!codeSent) {
        await request("/login", {
          method: "POST",
          body: JSON.stringify({ email }),
        });
        setCodeSent(true);
      } else {
        const result = await request("/verify", {
          method: "POST",
          body: JSON.stringify({ email, token: code }),
        });
        setUser(result.email);
        await loadDecisions();
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function save(ids: string[], nextStatus: Status) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result: { results: { id: string; saved: boolean }[] } =
        await request("", {
          method: "PATCH",
          body: JSON.stringify({ ids, status: nextStatus }),
        });
      const saved = result.results
        .filter((item) => item.saved)
        .map((item) => item.id);
      setStates((current) => ({
        ...current,
        ...Object.fromEntries(saved.map((id) => [id, nextStatus])),
      }));
      setSelected(
        (current) => new Set([...current].filter((id) => !saved.includes(id))),
      );
      setNotice(
        `${saved.length} ${saved.length === 1 ? "product" : "products"} ${nextStatus === "hidden" ? "hidden" : "kept"}. Storefront updates within 10 seconds.`,
      );
      if (saved.length !== ids.length) {
        setSelected(
          (current) =>
            new Set([
              ...current,
              ...result.results
                .filter((item) => !item.saved)
                .map((item) => item.id),
            ]),
        );
        setError(
          "Some changes could not be saved. The affected products remain selected. Try again.",
        );
      }
    } catch (err) {
      if ((err as Error & { status: number }).status === 401) {
        setUser(null);
        setCodeSent(false);
      }
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function selectProduct(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const seo = (
    <SEO
      title="Catalog review"
      description="Review the Merch Club product collection."
      path="/admin/catalog-review"
      robots="noindex, nofollow"
    />
  );
  if (!user)
    return (
      <div className="mc-review review-signin">
        {seo}
        <a className="review-wordmark" href="/">
          MERCH CLUB<span>CATALOG STUDIO</span>
        </a>
        <main className="review-login">
          <span className="review-login-icon">
            <SlidersHorizontal size={24} />
          </span>
          <h1>
            Your collection.
            <br />
            <em>Your call.</em>
          </h1>
          <p>Sign in to choose what makes the Merch Club catalog.</p>
          {user === undefined ? (
            <p role="status">Checking your session…</p>
          ) : (
            <form onSubmit={signIn}>
              <label>
                Staff email
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  disabled={codeSent || busy}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>
              {codeSent && (
                <>
                  <p>We sent a sign-in code to {email}.</p>
                  <label>
                    Sign-in code
                    <input
                      autoFocus
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      pattern="[0-9]{6,10}"
                      required
                      value={code}
                      onChange={(event) =>
                        setCode(event.target.value.replace(/\D/g, ""))
                      }
                    />
                  </label>
                </>
              )}
              <button className="review-button primary" disabled={busy}>
                {busy ? (
                  <LoaderCircle className="review-spin" size={17} />
                ) : null}
                {codeSent ? "Open my dashboard" : "Email me a sign-in code"}
                <ChevronRight size={17} />
              </button>
              {codeSent && (
                <button
                  className="review-text-button"
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setCodeSent(false);
                    setCode("");
                    setError("");
                  }}
                >
                  Use another email or request a new code
                </button>
              )}
            </form>
          )}
          {error && (
            <p className="review-error" role="alert">
              {error}
            </p>
          )}
          <a className="review-back" href="/products">
            <ArrowLeft size={15} />
            Back to the storefront
          </a>
        </main>
      </div>
    );

  return (
    <div className="mc-review">
      {seo}
      <header className="review-header">
        <a className="review-wordmark" href="/">
          MERCH CLUB<span>CATALOG STUDIO</span>
        </a>
        <div>
          <a href="/products" target="_blank" rel="noreferrer">
            View storefront
            <ArrowUpRight size={16} />
          </a>
          <button
            type="button"
            onClick={async () => {
              try {
                await request("/logout", { method: "POST" });
                setUser(null);
                setCodeSent(false);
                setCode("");
              } catch (err) {
                setError((err as Error).message);
              }
            }}
          >
            <LogOut size={17} />
            <span>Sign out</span>
          </button>
        </div>
      </header>
      <main className="review-workspace">
        <section className="review-heading">
          <div>
            <p className="review-eyebrow">Rivers Promo collection</p>
            <h1>
              Make the <em>cut.</em>
            </h1>
            <p>
              Keep the standouts. Hidden products leave the storefront and can
              be restored anytime.
            </p>
          </div>
          <div className="review-counts">
            <span>
              <strong>{number.format(products.length - counts.hidden)}</strong>
              On the storefront
            </span>
            <span>
              <strong>{number.format(counts.pending)}</strong>Still to review
            </span>
            <span>
              <strong>{number.format(counts.hidden)}</strong>Hidden
            </span>
          </div>
        </section>
        <div className="review-layout">
          <aside className="review-sidebar">
            <h2>Collections</h2>
            <button
              type="button"
              aria-pressed={!department}
              onClick={() => {
                setDepartment("");
                setSubcategory("");
              }}
            >
              All products<span>{products.length}</span>
            </button>
            {departmentList.map((name) => (
              <button
                type="button"
                key={name}
                aria-pressed={department === name}
                onClick={() => {
                  setDepartment(name);
                  setSubcategory("");
                }}
              >
                {name}
                <span>
                  {
                    products.filter((product) =>
                      product.departments.includes(name),
                    ).length
                  }
                </span>
              </button>
            ))}
            <div className="review-sidebar-note">
              <CheckCheck size={20} />
              <p>
                Every choice is saved to your catalog and shared across devices.
              </p>
            </div>
          </aside>
          <section className="review-main" aria-label="Product review">
            <div
              className="review-tabs"
              role="group"
              aria-label="Review status"
            >
              {[
                ["pending", "Needs review", counts.pending],
                ["all", "All products", products.length],
                ["keep", "Kept", counts.keep],
                ["hidden", "Hidden", counts.hidden],
              ].map(([value, label, count]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={status === value}
                  onClick={() => setStatus(String(value))}
                >
                  {label}
                  <span>{number.format(Number(count))}</span>
                </button>
              ))}
            </div>
            <div className="review-toolbar">
              <label className="review-search">
                <Search size={19} />
                <input
                  type="search"
                  aria-label="Search products"
                  placeholder="Search products or item numbers"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                {search && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearch("")}
                  >
                    <X size={17} />
                  </button>
                )}
              </label>
              <select
                aria-label="Sort products"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                <option value="default">Catalog order</option>
                <option value="name">Name A–Z</option>
                <option value="price">Lowest price</option>
                <option value="minimum">Lowest minimum</option>
              </select>
            </div>
            <div className="review-filter-row">
              <select
                className="review-mobile-category"
                aria-label="Collection"
                value={department}
                onChange={(event) => {
                  setDepartment(event.target.value);
                  setSubcategory("");
                }}
              >
                <option value="">All collections</option>
                {departmentList.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
              {group && (
                <select
                  aria-label="Subcategory"
                  value={subcategory}
                  onChange={(event) => setSubcategory(event.target.value)}
                >
                  <option value="">All {department.toLowerCase()}</option>
                  {group.children.map((child) => (
                    <option key={child.name}>{child.name}</option>
                  ))}
                </select>
              )}
              <label>
                <input
                  type="checkbox"
                  checked={oceanOnly}
                  onChange={(event) => setOceanOnly(event.target.checked)}
                />
                Ocean freight only
              </label>
            </div>
            <div className="review-batch">
              <label>
                <input
                  type="checkbox"
                  aria-label="Select this page"
                  disabled={!loaded || busy || !displayed.length}
                  checked={
                    displayed.length > 0 &&
                    displayed.every((product) => selected.has(product.id))
                  }
                  onChange={(event) =>
                    setSelected((current) => {
                      const next = new Set(current);
                      for (const product of displayed) {
                        if (event.target.checked) next.add(product.id);
                        else next.delete(product.id);
                      }
                      return next;
                    })
                  }
                />
                {selected.size
                  ? `${selected.size} selected`
                  : `${number.format(matches.length)} products`}
              </label>
              <div>
                <button
                  className="review-button secondary"
                  disabled={!selected.size || busy}
                  onClick={() => save([...selected], "keep")}
                >
                  <Check size={16} />
                  Keep selected
                </button>
                <button
                  className="review-button secondary"
                  disabled={!selected.size || busy}
                  onClick={() => save([...selected], "hidden")}
                >
                  <EyeOff size={16} />
                  Hide selected
                </button>
              </div>
            </div>
            <div className="review-feedback" aria-live="polite">
              {busy && (
                <span>
                  <LoaderCircle className="review-spin" size={15} />
                  Saving…
                </span>
              )}
              {!busy && notice && (
                <span>
                  <Check size={15} />
                  {notice}
                </span>
              )}
            </div>
            {error && (
              <div className="review-error" role="alert">
                {error}
                <button
                  className="review-text-button"
                  onClick={() =>
                    loadDecisions()
                      .then(() => setError(""))
                      .catch((err) => setError(err.message))
                  }
                >
                  Reload decisions
                </button>
              </div>
            )}
            {!loaded ? (
              <p className="review-empty" role="status">
                Loading your collection…
              </p>
            ) : matches.length ? (
              <div className="review-grid">
                {displayed.map((product) => {
                  const low = lowestPriceTier(product);
                  const state = states[product.id];
                  return (
                    <article
                      key={product.id}
                      className={
                        "review-card" +
                        (selected.has(product.id) ? " is-selected" : "")
                      }
                    >
                      <div className="review-card-image">
                        <label className="review-card-check">
                          <input
                            type="checkbox"
                            aria-label={"Select " + product.title}
                            checked={selected.has(product.id)}
                            disabled={busy}
                            onChange={() => selectProduct(product.id)}
                          />
                        </label>
                        {state && (
                          <span className="review-status">
                            {state === "hidden" ? (
                              <EyeOff size={13} />
                            ) : (
                              <Check size={13} />
                            )}
                            {state === "hidden" ? "Hidden" : "Kept"}
                          </span>
                        )}
                        <button
                          className="review-inspect"
                          aria-label={"Inspect " + product.title}
                          onClick={() => {
                            setInspecting(product);
                            setPhoto(0);
                          }}
                        >
                          <ProductPhoto product={product} />
                        </button>
                      </div>
                      <div className="review-card-body">
                        <div className="review-card-meta">
                          <span>
                            {isOcean(product)
                              ? "Ocean freight"
                              : product.departments[0]}
                          </span>
                          <span>#{product.sku}</span>
                        </div>
                        <button
                          className="review-product-name"
                          onClick={() => {
                            setInspecting(product);
                            setPhoto(0);
                          }}
                        >
                          {product.title}
                        </button>
                        <p className="review-card-price">
                          {low ? (
                            <>
                              As low as{" "}
                              <strong>{price.format(low.price)}</strong>
                              <span>
                                at {number.format(low.quantity)}+ units
                              </span>
                            </>
                          ) : (
                            "Request pricing"
                          )}
                        </p>
                        <div className="review-card-actions">
                          <button
                            className={
                              "review-button " +
                              (state === "keep" ? "is-kept" : "secondary")
                            }
                            disabled={busy || state === "keep"}
                            onClick={() => save([product.id], "keep")}
                          >
                            <Check size={15} />
                            {state === "keep"
                              ? "Kept"
                              : state === "hidden"
                                ? "Restore"
                                : "Keep"}
                          </button>
                          <button
                            className="review-button secondary"
                            disabled={busy || state === "hidden"}
                            onClick={() => save([product.id], "hidden")}
                          >
                            <EyeOff size={15} />
                            {state === "hidden" ? "Hidden" : "Hide"}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="review-empty">
                <CheckCheck size={30} />
                <h2>
                  {status === "pending" && !search
                    ? "This selection is reviewed."
                    : "No products match these filters."}
                </h2>
                <button
                  className="review-button secondary"
                  onClick={() => {
                    setStatus("all");
                    setSearch("");
                    setOceanOnly(false);
                  }}
                >
                  View all products
                </button>
              </div>
            )}
            <nav className="review-pagination" aria-label="Review pages">
              <span>
                {matches.length
                  ? `${number.format(currentPage * pageSize + 1)}–${number.format(Math.min((currentPage + 1) * pageSize, matches.length))} of ${number.format(matches.length)}`
                  : "0 products"}
              </span>
              <div>
                <button
                  className="review-button secondary"
                  disabled={!currentPage || busy}
                  onClick={() => {
                    setPage(currentPage - 1);
                    setSelected(new Set());
                  }}
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>
                <span>
                  {currentPage + 1} / {pages}
                </span>
                <button
                  className="review-button secondary"
                  disabled={currentPage >= pages - 1 || busy}
                  onClick={() => {
                    setPage(currentPage + 1);
                    setSelected(new Set());
                    window.scrollTo({ top: 0, behavior: "instant" });
                  }}
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </nav>
          </section>
        </div>
      </main>
      <Sheet
        open={!!inspecting}
        onOpenChange={(open) => {
          if (!open) setInspecting(null);
        }}
      >
        <SheetContent className="review-detail overflow-y-auto w-full sm:max-w-[560px]">
          {inspecting && (
            <>
              <SheetTitle>{inspecting.title}</SheetTitle>
              <SheetDescription>
                Rivers Promo · Item #{inspecting.sku}
              </SheetDescription>
              <div className="review-detail-image">
                <ProductPhoto
                  key={inspecting.id + photo}
                  product={inspecting}
                  index={photo}
                />
              </div>
              <div className="review-detail-thumbs">
                {sourcePhotos(inspecting).map((image, index) => (
                  <button
                    key={image.src + index}
                    aria-label={"View photo " + (index + 1)}
                    aria-pressed={photo === index}
                    onClick={() => setPhoto(index)}
                  >
                    <img
                      src={image.src}
                      alt={image.color || ""}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                  </button>
                ))}
              </div>
              <p className="review-detail-description">
                {productDescription(inspecting)}
              </p>
              <dl>
                <dt>Material</dt>
                <dd>
                  {supplierDetails[inspecting.id]?.material ||
                    "See supplier details"}
                </dd>
                <dt>Dimensions</dt>
                <dd>
                  {supplierDetails[inspecting.id]?.dimensions.join(" × ") ||
                    "See supplier details"}
                </dd>
              </dl>
              <div className="review-detail-prices">
                {inspecting.tiers.map((tier) => (
                  <span key={tier.quantity}>
                    {number.format(tier.quantity)}+
                    <strong>{price.format(tier.price)}</strong>
                  </span>
                ))}
              </div>
              <div className="review-detail-actions">
                <button
                  className="review-button primary"
                  disabled={busy}
                  onClick={() => save([inspecting.id], "keep")}
                >
                  <Check size={17} />
                  {states[inspecting.id] === "hidden"
                    ? "Restore to catalog"
                    : "Keep in catalog"}
                </button>
                <button
                  className="review-button secondary"
                  disabled={busy || states[inspecting.id] === "hidden"}
                  onClick={() => save([inspecting.id], "hidden")}
                >
                  <EyeOff size={17} />
                  Hide product
                </button>
              </div>
              <p role="status">{busy ? "Saving…" : error || notice}</p>
              <a
                href={printIndex.has(inspecting.id) ? productPath(printIndex.get(inspecting.id)!) : "/products/" + inspecting.id}
                target="_blank"
                rel="noreferrer"
              >
                Open product page
                <ArrowUpRight size={15} />
              </a>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
