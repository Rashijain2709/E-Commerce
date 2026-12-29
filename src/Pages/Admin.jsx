import { useState } from 'react';
import { api, date, money } from '../api';
import * as checks from '../checks';
import Dropdown from '../Components/Dropdown/Dropdown';
import Field, { StarNote } from '../Components/Field/Field';
import { useShop } from '../Context/ShopContext';
import useChecks from '../useChecks';
import useLoad from '../useLoad';
import { PAYMENTS } from './Order';
import './Orders.scss';
import './Admin.scss';

const NEXT = { placed: ['shipped', 'Mark as shipped'], shipped: ['delivered', 'Mark as delivered'] };
const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const EMPTY = { name: '', description: '', category: 'women', image: '/products/1.png', price: '', oldPrice: '', stock: '', popular: false, active: true, sizes: SIZES };
const toPaise = (value) => Math.round(Number(value) * 100);

const ProductForm = ({ product, onSaved, onClose }) => {
  const { say } = useShop();
  const [fields, setFields] = useState(product
    ? { ...product, price: product.price / 100, oldPrice: product.oldPrice ? product.oldPrice / 100 : '' }
    : EMPTY);
  const [error, setError] = useState('');
  const { passes, errorOf } = useChecks({
    name: checks.filled(fields.name, 'Please enter the product name'),
    description: checks.filled(fields.description, 'Please describe the product'),
    stock: checks.amount(fields.stock, 'Please enter how many you have') ?? (Number.isInteger(Number(fields.stock)) ? undefined : 'Please enter a whole number'),
    price: checks.amount(fields.price, 'Please enter the price'),
    oldPrice: fields.oldPrice === '' ? undefined : checks.amount(fields.oldPrice),
    image: checks.filled(fields.image, 'Please enter where the picture is') ?? (/^(https:\/\/|\/products\/)\S+$/.test(fields.image.trim()) ? undefined : 'This must start with https:// or /products/'),
  });
  const bind = (name) => ({ name, error: errorOf(name), value: fields[name], onChange: (e) => setFields({ ...fields, [name]: e.target.value }) });
  const check = (name) => ({ type: 'checkbox', checked: fields[name], onChange: (e) => setFields({ ...fields, [name]: e.target.checked }) });

  const save = async (e) => {
    e.preventDefault();
    setError('');
    if (!passes(e.currentTarget)) return;
    const { name, description, category, image, popular, active, sizes } = fields;
    const body = { name, description, category, image, popular, active, sizes, price: toPaise(fields.price), oldPrice: fields.oldPrice === '' ? null : toPaise(fields.oldPrice), stock: Number(fields.stock) };
    try {
      await api(product ? `/admin/products/${product.number}` : '/admin/products', { method: product ? 'PATCH' : 'POST', body });
      say('Product saved');
      onSaved();
    } catch (err) { setError(err.message); }
  };

  return (
    <form className="form admin-form" noValidate onSubmit={save}>
      <h2>{product ? `Edit ${product.name}` : 'Add a product'}</h2>
      <StarNote />
      <Field label="Name" maxLength="100" {...bind('name')} />
      <Field label="Description" as="textarea" rows="3" maxLength="1000" {...bind('description')} />
      <div className="form-pair">
        <Dropdown label="Category" required value={fields.category} options={[['women', 'Women'], ['men', 'Men'], ['kid', 'Kids']]} onChange={(category) => setFields({ ...fields, category })} />
        <Field label="Stock" type="number" min="0" step="1" {...bind('stock')} />
        <Field label="Price in rupees" type="number" min="0" step="0.01" {...bind('price')} />
        <Field label="MRP in rupees (optional)" required={false} type="number" min="0" step="0.01" {...bind('oldPrice')} />
      </div>
      <Field label="Picture" hint="A web address starting with https://, or /products/ and a file name" {...bind('image')} />
      <label className="check"><input type="checkbox" checked={fields.sizes.length === 1} onChange={(e) => setFields({ ...fields, sizes: e.target.checked ? ['Free size'] : SIZES })} />One size only, such as a saree</label>
      <label className="check"><input {...check('popular')} />Show on the home page as popular</label>
      <label className="check"><input {...check('active')} />Show in the shop</label>
      <p role="alert" className="error">{error}</p>
      <p><button className="button">Save</button> <button type="button" className="link" onClick={onClose}>Close</button></p>
    </form>
  );
};

const Products = () => {
  const { data, error, reload } = useLoad('/admin/products');
  const [editing, setEditing] = useState(null); // a product, or "new"
  if (error) return <p className="error">{error.message}</p>;
  if (!data) return <p>Loading…</p>;
  if (editing) return <ProductForm product={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />;
  return (
    <>
      <p><button type="button" className="button" onClick={() => setEditing('new')}>Add a product</button></p>
      <ul className="orders">
        {data.map((p) => (
          <li key={p.number}>
            <img src={p.image} alt="" width="50" height="60" />
            <div><strong>{p.name}</strong><p className="quiet">{money(p.price)}, {p.stock} in stock{!p.active && ', hidden'}</p></div>
            <button type="button" className="button outline admin-right" aria-label={`Edit ${p.name}`} onClick={() => setEditing(p)}>Edit</button>
          </li>
        ))}
      </ul>
    </>
  );
};

const Orders = ({ onChange }) => {
  const { say } = useShop();
  const { data, error, reload } = useLoad('/admin/orders');
  if (error) return <p className="error">{error.message}</p>;
  if (!data) return <p>Loading…</p>;
  if (!data.length) return <p>There are no orders yet.</p>;

  const move = async (id, status) => {
    try { await api(`/admin/orders/${id}`, { method: 'PATCH', body: { status } }); onChange(); } catch (err) { say(err.message); }
    reload();
  };

  return (
    <ul className="orders">
      {data.map((o) => (
        <li key={o._id}>
          <div>
            <strong>Order {o._id.slice(-6).toUpperCase()}</strong> <span className={`status status-${o.status}`}>{o.status}</span>{o.isDemo && <span className="quiet"> from a demo visitor</span>}
            <p className="quiet">{date(o.createdAt)}, {money(o.total)}, {PAYMENTS[o.payment]}</p>
            <p>{o.items.map((i) => `${i.quantity} × ${i.name} (${i.size})`).join(', ')}</p>
            <p className="quiet">{[o.address.name, o.address.line, o.address.city, o.address.state, o.address.pin, o.address.phone].join(', ')}</p>
          </div>
          <div className="admin-right">
            {NEXT[o.status] && <button type="button" className="button outline" onClick={() => move(o._id, NEXT[o.status][0])}>{NEXT[o.status][1]}</button>}
            {o.status === 'placed' && <button type="button" className="link" onClick={() => move(o._id, 'cancelled')}>Cancel order</button>}
          </div>
        </li>
      ))}
    </ul>
  );
};

const Admin = () => {
  const { data: summary, reload } = useLoad('/admin/summary');
  const [tab, setTab] = useState('orders');
  return (
    <div className="page">
      <h1>Shop admin</h1>
      <dl className="admin-summary">
        {summary && [['Sales', money(summary.sales)], ['Orders', summary.orders], ['Products', summary.products], ['Low stock', summary.lowStock], ['Customers', summary.customers]].map(([name, value]) => (
          <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <div className="admin-tabs">
        {[['orders', 'Orders'], ['products', 'Products']].map(([key, name]) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)}>{name}</button>
        ))}
      </div>
      {tab === 'orders' ? <Orders onChange={reload} /> : <Products />}
    </div>
  );
};

export default Admin;
