import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import Dropdown from '../Components/Dropdown/Dropdown';
import Filters from '../Components/Filters/Filters';
import Item from '../Components/Item/Item';
import '../Components/ProductGrid/ProductGrid.scss';
import './ShopCategory.scss';

const SORTS = [['', 'Recommended'], ['newest', 'Newest'], ['price-low', 'Price: low to high'], ['price-high', 'Price: high to low'], ['rating', 'Best rated']];
const NAMES = { women: 'Women', men: 'Men', kid: 'Kids' };
const FILTERS = ['category', 'type', 'color', 'min', 'max', 'discount'];
const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;

/** The filters in use, each with the change that removes it. */
const chipsFor = ({ category, type, color, min, max, discount }, fixedCategory) => {
  const each = (name, values, label = (v) => v) => values.map((v) => ({ label: label(v), without: { [name]: values.filter((o) => o !== v).join(',') } }));
  const price = min && max ? `${rupees(min)} to ${rupees(max)}` : max ? `Up to ${rupees(max)}` : min && `${rupees(min)} and above`;
  return [
    ...(fixedCategory ? [] : each('category', category, (v) => NAMES[v] ?? v)), ...each('type', type), ...each('color', color),
    ...(price ? [{ label: price, without: { min: '', max: '' } }] : []),
    ...(discount ? [{ label: `${discount}% off or more`, without: { discount: '' } }] : []),
  ];
};

/**
 * One category, or every product when no category is given. Search, filters and sort live in the address, so they can be shared.
 * The shop reads filters from the search text too. One in the address wins, and an empty one ("color=") switches it off.
 */
const ShopCategory = ({ category, title }) => {
  const [params, setParams] = useSearchParams();
  const search = category ? '' : params.get('q') ?? '';
  const query = new URLSearchParams();
  for (const name of [...FILTERS, 'sort']) if (params.has(name)) query.set(name, params.get(name));
  if (category) query.set('category', category);
  if (search) query.set('search', search);
  const filter = query.toString();

  const [list, setList] = useState({ filter: null, items: [], page: 0, pages: 0, total: 0 });
  const [wanted, setWanted] = useState({ filter, page: 1 });
  const [error, setError] = useState(null);
  const dialog = useRef(null);
  const page = wanted.filter === filter ? wanted.page : 1;

  useEffect(() => {
    const stop = new AbortController();
    setError(null);
    api(`/products?${filter}&page=${page}`, { signal: stop.signal })
      .then((data) => setList((old) => ({ ...data, filter, items: page === 1 ? data.items : [...old.items.slice(0, (page - 1) * 12), ...data.items] })))
      .catch((err) => { if (err.name !== 'AbortError') setError(err); });
    return () => stop.abort();
  }, [filter, page]);

  const loaded = list.filter === filter;
  const change = (values) => {
    const next = new URLSearchParams(params);
    for (const [name, value] of Object.entries(values)) next.set(name, value);
    // An empty filter only matters when it switches off something the search asked for.
    if (!search) for (const name of [...next.keys()]) if (!next.get(name)) next.delete(name);
    setParams(next, { replace: true });
  };

  const chips = list.applied ? chipsFor(list.applied, category) : [];
  const clear = () => setParams(params.get('sort') ? { sort: params.get('sort') } : {}, { replace: true }); // the search words go too
  const filters = list.facets && <Filters facets={list.facets} applied={list.applied} change={change} fixedCategory={category} />;
  const total = `${list.total} ${list.total === 1 ? 'product' : 'products'}`;

  return (
    <div className="shop-category">
      <div className="shop-category-head">
        <h1>{search ? `Results for “${(loaded && list.corrected) || search}”` : title}</h1>
        {loaded && search && list.corrected && <p>We changed the spelling. You typed “{search}”.</p>}
        {loaded && search && !list.exact && <p className="shop-category-note">{list.total ? 'We have no exact match for this yet. Here are the closest products.' : 'We do not sell this yet. Try a type such as T-shirts, jeans or kurtas.'}</p>}
      </div>
      <aside aria-label="Filters">{filters}</aside>
      <div className="shop-category-main">
        <div className="shop-category-bar">
          <p role="status">{loaded && (list.total ? total : 'No products found')}</p>
          <button type="button" className="button outline shop-category-open" onClick={() => dialog.current.showModal()}>Filters{chips.length > 0 && ` (${chips.length})`}</button>
          <Dropdown label="Sort by" value={(params.get('sort') ?? list.applied?.sort) || ''} options={SORTS} onChange={(sort) => change({ sort })} />
        </div>
        {chips.length > 0 && (
          <ul className="shop-category-chips" aria-label="Filters in use">
            {chips.map(({ label, without }) => <li key={label}><button type="button" aria-label={`Remove ${label}`} onClick={() => change(without)}>{label}<span aria-hidden="true">×</span></button></li>)}
            <li><button type="button" className="link" onClick={clear}>Clear all</button></li>
          </ul>
        )}
        {error && <p className="error">{error.message}</p>}
        <div className="product-grid">
          {loaded
            ? list.items.map((p) => <Item key={p.number} product={p} />)
            : !error && Array.from({ length: 8 }, (_, i) => <div key={i} className="product-placeholder" />)}
        </div>
        {loaded && list.page < list.pages && (
          <button type="button" className="button outline shop-category-more" disabled={page > list.page && !error} onClick={() => setWanted({ filter, page: list.page + 1 })}>Show more</button>
        )}
      </div>
      <dialog ref={dialog} aria-label="Filters">
        <div className="shop-category-sheet">
          <h2>Filters</h2>
          <div>{filters}</div>
          <footer>
            <button type="button" className="button outline" onClick={clear}>Clear all</button>
            <button type="button" className="button" onClick={() => dialog.current.close()}>{loaded ? `Show ${total}` : 'Show products'}</button>
          </footer>
        </div>
      </dialog>
    </div>
  );
};

export default ShopCategory;
