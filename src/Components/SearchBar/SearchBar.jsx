import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api, money } from '../../api';
import './SearchBar.scss';

const NONE = { searches: [], products: [] };

/** The main search. While someone types it offers searches that find something, and a few products. */
const SearchBar = () => {
  const { pathname, search } = useLocation();
  const current = pathname === '/search' ? new URLSearchParams(search).get('q') ?? '' : '';
  const [text, setText] = useState(current);
  const [found, setFound] = useState(NONE);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef(null);
  const navigate = useNavigate();

  useEffect(() => { setText(current); setOpen(false); }, [current, pathname]);

  const typed = text.trim();
  useEffect(() => {
    if (!open || typed.length < 2) { setFound(NONE); return undefined; }
    const stop = new AbortController();
    const timer = setTimeout(() => {
      api(`/products/suggest?q=${encodeURIComponent(typed)}`, { signal: stop.signal }).then((data) => { setFound(data); setActive(-1); }).catch(() => {}); // searching still works without suggestions
    }, 180);
    return () => { clearTimeout(timer); stop.abort(); };
  }, [typed, open]);

  useEffect(() => {
    const outside = (e) => { if (!box.current.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, []);

  const options = [
    ...found.searches.map((s) => ({ key: s.text, to: `/search?q=${encodeURIComponent(s.text)}`, search: s })),
    ...found.products.map((p) => ({ key: p.number, to: `/product/${p.number}`, product: p })),
  ];
  const visible = open && options.length > 0;
  const go = (option) => { setOpen(false); if (option.search) setText(option.search.text); navigate(option.to); };

  const submit = (e) => {
    e.preventDefault();
    if (visible && options[active]) go(options[active]);
    else if (typed) { setOpen(false); navigate(`/search?q=${encodeURIComponent(typed)}`); }
  };
  const onKey = (e) => {
    const move = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (move && visible) {
      e.preventDefault();
      const next = active + move;
      setActive(next >= options.length ? -1 : next < -1 ? options.length - 1 : next);
    }
    if (e.key === 'Escape' && visible) { e.preventDefault(); setOpen(false); }
    if (e.key === 'Tab') setOpen(false);
  };

  return (
    <form role="search" className="search-bar" ref={box} onSubmit={submit}>
      <input
        type="search" role="combobox" aria-label="Search products" aria-expanded={visible} aria-controls="search-options" aria-autocomplete="list" autoComplete="off"
        aria-activedescendant={visible && active >= 0 ? `search-${active}` : undefined} placeholder="Search for T-shirts, jeans, kurtas and more" maxLength="60" value={text}
        onChange={(e) => { setText(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={onKey}
      />
      <button className="search-bar-go" aria-label="Search"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg></button>
      {visible && (
        <ul id="search-options" role="listbox" aria-label="Suggestions">
          {options.map((option, i) => (
            // The keyboard is handled in the search field above.
            <li key={option.key} id={`search-${i}`} role="option" aria-selected={i === active} onPointerMove={() => setActive(i)} onClick={() => go(option)}>
              {option.search
                ? <><span>{option.search.text}</span><span className="quiet">{option.search.count}</span></>
                : <><img src={option.product.image} alt="" width="36" height="46" /><span>{option.product.name}</span><strong>{money(option.product.price)}</strong></>}
            </li>
          ))}
        </ul>
      )}
    </form>
  );
};

export default SearchBar;
