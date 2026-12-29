import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import Item from '../Components/Item/Item';
import '../Components/ProductGrid/ProductGrid.scss';
import './ShopCategory.scss';

const SORTS = [['', 'Our order'], ['newest', 'Newest'], ['price-low', 'Price: low to high'], ['price-high', 'Price: high to low'], ['rating', 'Best rated']];

const PRICES = [['', 'Any price'], ['750', 'Up to ₹750'], ['1000', 'Up to ₹1,000'], ['1500', 'Up to ₹1,500'], ['2000', 'Up to ₹2,000']];

/** One category, or every product when no category is given. Search, price and sort live in the address, so they can be shared. */
const ShopCategory = ({ category, title }) => {
  const [params, setParams] = useSearchParams();
  const search = category ? '' : params.get('q') ?? '';
  const sort = params.get('sort') ?? '';
  const max = params.get('max') ?? '';
  const filter = new URLSearchParams({ ...(category && { category }), ...(search && { search }), ...(max && { max }), ...(sort && { sort }) }).toString();

  const [list, setList] = useState({ filter: null, items: [], page: 0, pages: 0, total: 0 });
  const [wanted, setWanted] = useState({ filter, page: 1 });
  const [error, setError] = useState(null);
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
  const change = (name, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value); else next.delete(name);
    setParams(next, { replace: true });
  };

  return (
    <div className="shop-category">
      <h1>{search ? `Results for “${search}”` : title}</h1>
      <div className="shop-category-bar">
        <p role="status">{loaded && (list.total ? `Showing ${list.items.length} of ${list.total}` : 'No products found')}</p>
        <label>Price
          <select value={max} onChange={(e) => change('max', e.target.value)}>
            {PRICES.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
          </select>
        </label>
        <label>Sort by
          <select value={sort} onChange={(e) => change('sort', e.target.value)}>
            {SORTS.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
          </select>
        </label>
      </div>
      {error && <p className="error">{error.message}</p>}
      <div className="product-grid">
        {loaded
          ? list.items.map((p) => <Item key={p.number} product={p} />)
          : !error && Array.from({ length: 8 }, (_, i) => <div key={i} className="product-placeholder" />)}
      </div>
      {loaded && list.page < list.pages && (
        <button type="button" className="button outline" disabled={page > list.page && !error} onClick={() => setWanted({ filter, page: list.page + 1 })}>Show more</button>
      )}
    </div>
  );
};

export default ShopCategory;
