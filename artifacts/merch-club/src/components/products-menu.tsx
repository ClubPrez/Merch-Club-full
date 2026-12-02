import { useEffect, useRef, useState } from 'react';
import { Link } from 'wouter';
import { ArrowUpRight, ChevronDown } from 'lucide-react';

export function ProductsMenu({ active }: { active: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const outside = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); ref.current?.querySelector('button')?.focus(); } };
    if (open) { document.addEventListener('pointerdown', outside); document.addEventListener('keydown', escape); }
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [open]);
  return <div ref={ref} className="relative"><button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="products-nav-menu" className={`flex items-center gap-1 uppercase tracking-widest font-bold cursor-pointer ${active || open ? 'text-white' : 'text-[#a3a3a3] hover:text-white'}`}>Products<ChevronDown size={12} /></button>
    {open && <div id="products-nav-menu" className="absolute top-full left-0 mt-5 w-80 rounded-xl border border-white/15 bg-[#151515] p-2 shadow-2xl normal-case tracking-normal whitespace-normal">
      {[['Merchandise', '/products', 'Bags, gifts and everyday brand favorites.'], ['Yard Signs', '/yard-signs', 'Make your mark in the neighborhoods you serve.'], ['Trade Show', '/trade-show', 'Displays, tents and the complete event setup.']].map(([name, href, description]) => <Link key={href} href={href} onClick={() => setOpen(false)} className="flex items-start justify-between gap-4 rounded-lg p-4 hover:bg-white/10 focus-visible:bg-white/10"><span><strong className="text-sm text-white">{name}</strong><span className="block mt-1 text-xs font-normal leading-relaxed text-white/55">{description}</span></span><ArrowUpRight size={16} className="shrink-0 text-white/70 mt-1" /></Link>)}
    </div>}
  </div>;
}
