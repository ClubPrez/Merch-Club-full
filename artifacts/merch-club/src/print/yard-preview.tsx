import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { Camera, Check, House, Images, Rotate3D, Ruler, Upload, X } from 'lucide-react';
import type { PrintProduct, PrintVariant } from './catalog';
import { yardSize, yardSizeAdvice } from './yard-size';
import './yard-preview.css';

type Mode = 'yard' | 'measure' | 'rotate' | 'photos';
const views = [{ id: 'yard', name: 'In a yard', Icon: House }, { id: 'measure', name: 'Size guide', Icon: Ruler }, { id: 'rotate', name: '3D view', Icon: Rotate3D }, { id: 'photos', name: 'Product photos', Icon: Images }] as const;

function Artwork({ width, height, logo, blank = false }: { width: number; height: number; logo: string; blank?: boolean }) {
  const w = width * 20, h = height * 20;
  const slim = width / height >= 3;
  if (blank) return <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true"><rect width={w} height={h} fill="#fff" /></svg>;
  return <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true" className="yard-artwork">
    <rect width={w} height={h} fill={logo ? '#ffffff' : '#203e56'} />
    <path d={`M0 ${h * .83} L${w} ${h * .69} L${w} ${h} H0Z`} fill={logo ? '#eaf1f5' : '#385e79'} />
    {logo ? <image href={logo} x={w * .1} y={h * .1} width={w * .8} height={h * .58} preserveAspectRatio="xMidYMid meet" />
      : slim ? <text x={w / 2} y={h * .49} textAnchor="middle" fill="#fff" fontSize={h * .32} fontWeight="800">GREAT WORK. RIGHT HERE.</text>
      : <><text x={w * .09} y={h * .17} fill="#b6d1e2" fontSize={Math.min(w * .04, h * .07)} fontWeight="650" letterSpacing={w * .006}>HOME SERVICES</text>
        <text x={w * .085} y={h * .41} fill="#fff" fontSize={Math.min(w * .115, h * .2)} fontWeight="850" letterSpacing={-w * .003}>GREAT WORK.</text>
        <text x={w * .085} y={h * .64} fill="#fff" fontSize={Math.min(w * .115, h * .2)} fontWeight="850" letterSpacing={-w * .003}>RIGHT HERE.</text></>}
    <rect y={h * .81} width={w} height={h * .19} fill="#fff" />
    <text x={w / 2} y={h * .935} textAnchor="middle" fill="#203e56" fontSize={Math.min(w * .043, h * .09)} fontWeight="750" letterSpacing={w * .003}>{logo ? 'YOUR NEXT PROJECT STARTS HERE' : 'YOUR BRAND  ·  YOURWEBSITE.COM'}</text>
  </svg>;
}

export function YardPreview({ product, variant, onLogo }: { product: PrintProduct; variant: PrintVariant; onLogo: (file: File | null) => void }) {
  const [mode, setMode] = useState<Mode>('yard');
  const [angle, setAngle] = useState(-18);
  const [logo, setLogo] = useState('');
  const [logoName, setLogoName] = useState('');
  const [error, setError] = useState('');
  const [photo, setPhoto] = useState(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const objectUrl = useRef('');
  const uploadSequence = useRef(0);
  const pattern = useId().replace(/:/g, '');
  const size = yardSize(product, variant);
  useEffect(() => () => { if (objectUrl.current) URL.revokeObjectURL(objectUrl.current); }, []);
  if (!size) return null;
  const { width, height } = size;
  const double = /double-sided/i.test(variant.label);
  const stake = /with h stake/i.test(variant.label);
  const front = Math.abs(angle) < 90;
  // Every measurement view uses the same 11 display units per inch, in a 720×600 viewport.
  const unit = 11, bottom = mode === 'measure' ? 480 : stake ? 444 : 516;
  const boardW = width * unit, boardH = height * unit;
  const boardStyle = { width: `${boardW / 720 * 100}%`, aspectRatio: `${width}/${height}`, bottom: `${(600 - bottom) / 600 * 100}%`, '--yard-angle': `${mode === 'rotate' ? angle : mode === 'yard' ? -8 : 0}deg` } as CSSProperties;
  const area = width * height / (24 * 18);

  async function selectLogo(file?: File) {
    if (!file) return;
    setError(''); const sequence = ++uploadSequence.current;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) { setError('Choose a PNG, JPG or WebP logo under 5 MB.'); return; }
    const url = URL.createObjectURL(file);
    try {
      const image = new Image(); image.src = url; await image.decode();
      if (sequence !== uploadSequence.current) { URL.revokeObjectURL(url); return; }
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = url; setLogo(url); setLogoName(file.name); onLogo(file);
    } catch { URL.revokeObjectURL(url); setError('That image could not be opened. Try a PNG or JPG.'); }
  }
  function clearLogo() { uploadSequence.current++; if (objectUrl.current) URL.revokeObjectURL(objectUrl.current); objectUrl.current = ''; setLogo(''); setLogoName(''); onLogo(null); }

  return <div className="yard-preview">
    <div className="yard-preview-heading"><div><p>THE MERCH CLUB SIGN STUDIO</p><h3>Picture it. Then pick it.</h3></div><span><span />Live preview</span></div>
    <div className="yard-view-tabs" role="tablist" aria-label="Sign preview views">{views.map(({ id, name, Icon }) => <button key={id} type="button" role="tab" id={`${pattern}-${id}-tab`} aria-selected={mode === id} aria-controls={`${pattern}-panel`} tabIndex={mode === id ? 0 : -1} onClick={() => setMode(id)} onKeyDown={event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault(); const index = views.findIndex(v => v.id === mode);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? views.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + views.length) % views.length;
      setMode(views[next].id); document.getElementById(`${pattern}-${views[next].id}-tab`)?.focus();
    }}><Icon size={16} /><span>{name}</span></button>)}</div>
    <div className={`yard-stage yard-stage-${mode}`} id={`${pattern}-panel`} role="tabpanel" aria-labelledby={`${pattern}-${mode}-tab`}>
      {mode === 'photos' ? <img className="yard-source-photo" src={product.images[photo]?.src + '&width=1000'} alt={`${product.title}, product photo ${photo + 1}`} width="1000" height="1000" /> : <>
        {mode === 'yard' && <img className="yard-scene-photo" src="/images/yard-preview-home.webp" alt="" width="1440" height="960" fetchPriority="high" />}
        {mode === 'measure' && <svg className="yard-measure-lines" viewBox="0 0 720 600" aria-hidden="true">
          <defs><pattern id={pattern} width="66" height="66" patternUnits="userSpaceOnUse"><path d="M66 0 H0 V66" fill="none" stroke="#dce5eb" strokeWidth="1" /></pattern><mask id={`${pattern}-grid-mask`}><rect width="720" height="600" fill="white" /><rect x={360 - boardW / 2} y={bottom - boardH} width={boardW} height={boardH} fill="black" /></mask></defs>
          <rect width="720" height="600" fill={`url(#${pattern})`} mask={`url(#${pattern}-grid-mask)`} />
          {(width !== 24 || height !== 18) && <rect className="yard-reference" x="228" y="282" width="264" height="198" rx="1" />}
          <path d={`M${360 - boardW / 2} ${bottom - boardH - 16} v-12 M${360 - boardW / 2} ${bottom - boardH - 22} h${boardW} M${360 + boardW / 2} ${bottom - boardH - 16} v-12 M${360 - boardW / 2 - 16} ${bottom - boardH} h-12 M${360 - boardW / 2 - 22} ${bottom - boardH} v${boardH} M${360 - boardW / 2 - 16} ${bottom} h-12`} stroke="#345471" strokeWidth="1.5" fill="none" />
          <text x="360" y={bottom - boardH - 38} textAnchor="middle">{width}″ wide</text>
          <text x={360 - boardW / 2 - 40} y={bottom - boardH / 2} textAnchor="middle" transform={`rotate(-90 ${360 - boardW / 2 - 40} ${bottom - boardH / 2})`}>{height}″ tall</text>
          <path d="M48 548 v12 M48 554 h132 M180 548 v12" stroke="#345471" strokeWidth="2" />
          <text x="114" y="582" textAnchor="middle">12″ reference</text>
          {(width !== 24 || height !== 18) && <text x="672" y="560" textAnchor="end" className="yard-reference-caption">Dashed outline: 24″ × 18″</text>}
        </svg>}
        {mode !== 'measure' && <div className="yard-dimension-chip"><Ruler size={14} />{width}″ × {height}″<span>{double ? 'Two sides' : 'One side'} · {stake ? 'Stake included' : 'Sign only'}</span></div>}
        {mode !== 'measure' && <div className="yard-ground-shadow" style={{ width: `${Math.max(boardW, 190) / 720 * 100}%` }} />}
        {stake && mode !== 'measure' && <div className="yard-wire" aria-hidden="true"><i /><i /><b /></div>}
        <div className="yard-board" style={boardStyle} data-width={width} data-height={height} role="img" aria-label={`${width} inch wide by ${height} inch tall yard sign, ${double ? 'printed on both sides' : 'single-sided'}, ${stake ? 'with H-stake' : 'sign only, no stake included'}`}>
          <div className="yard-board-solid"><div className="yard-face yard-front"><Artwork width={width} height={height} logo={logo} /></div><div className="yard-face yard-back"><Artwork width={width} height={height} logo={logo} blank={!double} /></div><div className="yard-edge" /></div>
        </div>
        {mode === 'yard' && <div className="yard-context-label"><Camera size={14} /><span>Home services · Illustrative setting</span></div>}
        {mode === 'rotate' && <div className="yard-turn-label">{front ? 'Front' : double ? 'Printed reverse' : 'Unprinted reverse'}<span>Illustrative 3D preview</span></div>}
      </>}
    </div>
    {mode === 'rotate' && <div className="yard-rotation"><Rotate3D size={17} /><label htmlFor={`${pattern}-rotate`}>Rotate</label><input id={`${pattern}-rotate`} aria-label="Rotate sign" type="range" min="-180" max="180" value={angle} onChange={e => setAngle(Number(e.target.value))} /><button type="button" onClick={() => setAngle(front ? 162 : -18)}>{front ? 'See back' : 'See front'}</button></div>}
    {mode === 'photos' && <><div className="print-thumbnails" aria-label="Product photos">{product.images.map((image, i) => <button key={image.src} type="button" aria-label={`View photo ${i + 1}`} aria-pressed={photo === i} onClick={() => setPhoto(i)}><img src={image.src + '&width=120'} alt="" width="80" height="80" loading="lazy" /></button>)}</div><p className="yard-preview-note">Reference photos may show another configuration. Live views follow your selected size.</p></>}
    <div className="yard-size-insight" aria-live="polite"><div><strong>{width}″ × {height}″</strong><span>{area === 1 ? 'The everyday yard-sign format' : `${Number(area.toFixed(2))}× the print area of 24″ × 18″`}</span></div><p>{yardSizeAdvice(width, height)}</p></div>
    <div className="yard-logo-bar"><div><strong>Your brand belongs here.</strong><p>{logoName || 'Try your logo on the selected size.'}</p></div><input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" aria-label="Preview your logo" onChange={e => { void selectLogo(e.target.files?.[0]); e.target.value = ''; }} hidden /><button type="button" onClick={() => fileInput.current?.click()}><Upload size={16} />{logo ? 'Change logo' : 'Add your logo'}</button>{logo && <button type="button" className="yard-clear-logo" aria-label="Remove preview logo" onClick={clearLogo}><X size={16} /></button>}</div>
    {error && <p className="yard-preview-error" role="alert">{error}</p>}
    <p className="yard-preview-note"><Check size={15} /><span>{logo ? 'Review your artwork attachment before sending. ' : ''}Preview is illustrative; your proof confirms the final artwork. Compare dimensions in Size guide. Installed height varies.</span></p>
  </div>;
}
