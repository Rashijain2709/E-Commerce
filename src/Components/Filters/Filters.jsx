import { useId, useState } from 'react';
import './Filters.scss';

export const PRICES = [['', '750', 'Up to ₹750'], ['', '1000', 'Up to ₹1,000'], ['', '1500', 'Up to ₹1,500'], ['', '2000', 'Up to ₹2,000'], ['2000', '4000', '₹2,000 to ₹4,000'], ['4000', '', '₹4,000 and above']];
const SWATCHES = {
  Beige: '#dcc9a3', Black: '#1c1c1c', Blue: '#2f6fd0', Brown: '#7a4a2a', Green: '#3b7d4f', Grey: '#a3a6ad', Maroon: '#7a1f33', Navy: '#1d2a57', Orange: '#d9682b', Pink: '#f0a8bf', Purple: '#8d6a94', Red: '#c9302c', White: '#fff', Yellow: '#f2c230',
};

const Group = ({ title, children }) => <fieldset className="filters-group"><legend>{title}</legend>{children}</fieldset>;

/** Tick boxes with the number of products behind each one. Long lists get their own search. */
const Ticks = ({ title, options, chosen, onChange, swatches }) => {
  const [text, setText] = useState('');
  const useful = options.filter((o) => o.count || chosen.includes(o.value));
  if (!useful.length) return null;
  const shown = useful.filter((o) => (o.label ?? o.value).toLowerCase().includes(text.trim().toLowerCase()));
  const toggle = (value) => onChange(chosen.includes(value) ? chosen.filter((v) => v !== value) : [...chosen, value]);
  return (
    <Group title={title}>
      {(useful.length > 5 || text) && <input type="search" className="filters-search" aria-label={`Search ${title.toLowerCase()}`} placeholder={`Search ${title.toLowerCase()}`} value={text} onChange={(e) => setText(e.target.value)} />}
      <div className="filters-list">
        {shown.map(({ value, label, count }) => (
          <label key={value}>
            <input type="checkbox" checked={chosen.includes(value)} onChange={() => toggle(value)} />
            {swatches && <i style={{ background: SWATCHES[value] }} />}
            <span>{label ?? value}</span><span className="quiet">{count}</span>
          </label>
        ))}
        {!shown.length && <p className="quiet">Nothing matches “{text.trim()}”</p>}
      </div>
    </Group>
  );
};

const Filters = ({ facets, applied, change, fixedCategory }) => {
  const id = useId(); // the page and the phone sheet each have their own set of buttons
  return (
    <>
      {!fixedCategory && <Ticks title="Shop for" options={facets.category} chosen={applied.category} onChange={(v) => change({ category: v.join(',') })} />}
      <Ticks title="Type" options={facets.type} chosen={applied.type} onChange={(v) => change({ type: v.join(',') })} />
      <Group title="Price">
        <div className="filters-list">
          {PRICES.map(([min, max, name]) => (
            <label key={name}>
              <input type="radio" name={`${id}price`} checked={String(applied.min ?? '') === min && String(applied.max ?? '') === max} onChange={() => change({ min, max })} />
              <span>{name}</span>
            </label>
          ))}
        </div>
      </Group>
      <Ticks title="Colour" swatches options={facets.color} chosen={applied.color} onChange={(v) => change({ color: v.join(',') })} />
      <Group title="Discount">
        <div className="filters-list">
          {facets.discount.filter((d) => d.count || d.value === applied.discount).map(({ value, count }) => (
            <label key={value}>
              <input type="radio" name={`${id}discount`} checked={applied.discount === value} onChange={() => change({ discount: String(value) })} />
              <span>{value}% or more</span><span className="quiet">{count}</span>
            </label>
          ))}
        </div>
      </Group>
    </>
  );
};

export default Filters;
