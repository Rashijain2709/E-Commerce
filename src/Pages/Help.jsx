import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Help.scss';

const Help = () => {
  const { hash } = useLocation();
  // Waits a moment, because every new page first goes to its top.
  useEffect(() => {
    const wait = hash && setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 50);
    return () => clearTimeout(wait);
  }, [hash]);

  return (
    <div className="page help">
      <h1>Help</h1>
      <section id="delivery">
        <h2>Delivery</h2>
        <p>Delivery is free on every order, and there is no minimum amount. Retail Rush is a portfolio project, so an order shows every step of a real shop but no parcel is sent.</p>
        <p>You can follow an order from placed to delivered in <Link to="/orders">your orders</Link>.</p>
      </section>
      <section id="payment">
        <h2>Payment</h2>
        <p>Choose cash on delivery, a test UPI payment or a test card payment. The shop never asks for card or bank details, and no money is taken.</p>
        <p>Have a look at the <Link to="/coupons">coupons</Link> before you check out.</p>
      </section>
      <section id="cancellation">
        <h2>Cancellation</h2>
        <p>You can cancel an order for free until it is shipped. Open it in <Link to="/orders">your orders</Link> and choose “Cancel order”.</p>
      </section>
      <section id="privacy">
        <h2>Privacy</h2>
        <p>With an account, the shop keeps your name, email, cart, wishlist, saved addresses, orders and reviews. Your name is shown next to a review you write. Your password is stored in a scrambled form that nobody can read. If you subscribe to offers, your email is kept for that.</p>
        <p>The shop has no adverts and does not sell your details. Fonts load from Google and some photos load from Unsplash, so those companies can see that your browser asked for them.</p>
        <p>Please use a made-up address, and a password you use nowhere else. To have your account deleted, contact us.</p>
      </section>
      <section id="contact">
        <h2>Contact us</h2>
        <p>Send a message to Rashi Jain, who made this shop, on <a href="https://www.linkedin.com/in/rjrashi2709/">LinkedIn</a> or through the <a href="https://rashi-jain-portfolio.vercel.app/">portfolio website</a>.</p>
      </section>
    </div>
  );
};

export default Help;
