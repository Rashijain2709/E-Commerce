import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useShop } from '../../Context/ShopContext';
import './ProfileMenu.scss';

/** Opens when a mouse rests on it, and on a tap or a key press everywhere else. */
const ProfileMenu = () => {
  const { user, logout } = useShop();
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const button = useRef(null);
  const mouse = useRef(false);
  const { pathname, search } = useLocation();
  const navigate = useNavigate();

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const outside = (e) => { if (!box.current.contains(e.target)) setOpen(false); };
    const key = (e) => { if (e.key === 'Escape') { setOpen(false); button.current.focus(); } };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', key); };
  }, [open]);

  const over = (e) => { mouse.current = e.pointerType === 'mouse'; if (mouse.current) setOpen(true); };
  const leave = (e) => { if (e.pointerType === 'mouse') setOpen(false); };
  // With a mouse it is open already, so a click must not close it. A key press has no click position (detail 0).
  const click = (e) => setOpen(mouse.current && e.detail > 0 ? true : !open);
  const close = () => setOpen(false);

  return (
    <div className="profile" ref={box} onPointerEnter={over} onPointerLeave={leave}>
      <button type="button" ref={button} className="nav-action" aria-expanded={open} aria-controls="profile-menu" onClick={click}>
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7" /></svg>
        Profile
      </button>
      {open && (
        <div id="profile-menu" className="profile-menu">
          {user
            ? <p><strong>Hello, {user.name.split(' ')[0]}</strong>{!user.isDemo && <span>{user.email}</span>}</p>
            : <><p><strong>Welcome</strong><span>Log in to see your orders and saved addresses</span></p><Link className="button outline" to={pathname === '/login' ? '/login' : `/login?next=${encodeURIComponent(pathname + search)}`} onClick={close}>Log in or sign up</Link></>}
          <ul>
            {user?.role === 'admin' ? <li><Link to="/admin" onClick={close}>Shop admin</Link></li> : <li><Link to="/orders" onClick={close}>Orders</Link></li>}
            <li><Link to="/wishlist" onClick={close}>Wishlist</Link></li>
            <li><Link to="/coupons" onClick={close}>Coupons</Link></li>
            {user?.role !== 'admin' && <li><Link to="/addresses" onClick={close}>Saved addresses</Link></li>}
          </ul>
          {user && <button type="button" className="link" onClick={() => { close(); logout(); navigate('/'); }}>Log out</button>}
        </div>
      )}
    </div>
  );
};

export default ProfileMenu;
