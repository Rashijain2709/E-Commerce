import { useEffect, useId, useRef, useState } from 'react';
import { FieldError, Star } from '../Field/Field';
import './Dropdown.scss';

/** A select with a search field. `options` are [value, name] pairs. */
const Dropdown = ({ label, value, options, onChange, placeholder = 'Choose', required = false, error }) => {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [active, setActive] = useState(0);
  const [above, setAbove] = useState(false);
  const box = useRef(null);
  const trigger = useRef(null);
  const field = useRef(null);
  const list = useRef(null);
  const id = useId();

  const selected = options.find(([v]) => v === value);
  const wanted = text.trim().toLowerCase();
  const shown = wanted ? options.filter(([, name]) => name.toLowerCase().includes(wanted)) : options;

  const show = () => {
    const { top, bottom } = trigger.current.getBoundingClientRect();
    setAbove(window.innerHeight - bottom < 340 && top > window.innerHeight - bottom);
    setText('');
    setActive(Math.max(options.findIndex(([v]) => v === value), 0));
    setOpen(true);
  };
  const close = () => { setOpen(false); trigger.current.focus(); };
  const choose = (option) => { if (option) { onChange(option[0]); close(); } };

  useEffect(() => {
    if (!open) return undefined;
    field.current.focus({ preventScroll: true });
    const outside = (e) => { if (!box.current.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  useEffect(() => {
    const row = open && list.current.children[active];
    if (row) list.current.scrollTop = Math.min(Math.max(list.current.scrollTop, row.offsetTop + row.offsetHeight - list.current.clientHeight), row.offsetTop);
  }, [open, active, text]);

  const onKey = (e) => {
    const move = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (move && shown.length) { e.preventDefault(); setActive((active + move + shown.length) % shown.length); }
    if (e.key === 'Enter') { e.preventDefault(); choose(shown[active]); }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    if (e.key === 'Tab') setOpen(false);
  };

  return (
    <div className="dropdown" ref={box}>
      <span id={`${id}label`} className="dropdown-label">{label}{required && <Star />}</span>
      <button
        type="button" ref={trigger} className={`dropdown-button${error ? ' invalid' : ''}`} aria-haspopup="listbox" aria-expanded={open}
        aria-labelledby={`${id}label ${id}value`} aria-describedby={error ? `${id}error` : undefined} onClick={() => (open ? close() : show())}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); show(); } }}
      >
        <span id={`${id}value`} className={selected ? undefined : 'dropdown-empty'}>{selected ? selected[1] : placeholder}</span>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      {error && <FieldError id={`${id}error`}>{error}</FieldError>}
      {open && (
        <div className={`dropdown-menu${above ? ' above' : ''}`}>
          <div className="dropdown-search">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
            <input
              ref={field} role="combobox" aria-expanded="true" aria-controls={`${id}list`} aria-label={`Search ${label.toLowerCase()}`} autoComplete="off" placeholder="Search"
              aria-activedescendant={shown.length ? `${id}-${active}` : undefined} value={text} onChange={(e) => { setText(e.target.value); setActive(0); }} onKeyDown={onKey}
            />
          </div>
          <ul ref={list} id={`${id}list`} role="listbox" aria-labelledby={`${id}label`}>
            {shown.map((option, i) => (
              // The keyboard is handled in the search field above.
              <li key={option[0]} id={`${id}-${i}`} role="option" aria-selected={option[0] === value} className={i === active ? 'active' : undefined} onPointerMove={() => setActive(i)} onClick={() => choose(option)}>{option[1]}</li>
            ))}
          </ul>
          {!shown.length && <p role="status">Nothing matches “{text.trim()}”</p>}
        </div>
      )}
    </div>
  );
};

export default Dropdown;
