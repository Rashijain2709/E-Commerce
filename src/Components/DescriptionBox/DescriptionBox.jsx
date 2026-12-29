import { useState } from 'react';
import { api, date } from '../../api';
import { useShop } from '../../Context/ShopContext';
import * as checks from '../../checks';
import useChecks from '../../useChecks';
import useLoad from '../../useLoad';
import Dropdown from '../Dropdown/Dropdown';
import Field, { StarNote } from '../Field/Field';
import Stars from '../Stars/Stars';
import './DescriptionBox.scss';

/** Reviews of a product. The shop only accepts one from someone who has received it. */
const DescriptionBox = ({ product, onReviewed }) => {
  const { user, say } = useShop();
  const { data: reviews, error, reload } = useLoad(`/products/${product.number}/reviews`);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [problem, setProblem] = useState('');

  const { passes, errorOf, hide } = useChecks({ text: checks.filled(text, 'Please write your review') });

  const submit = async (e) => {
    e.preventDefault();
    setProblem('');
    if (!passes(e.currentTarget)) return;
    try {
      const { message } = await api(`/products/${product.number}/reviews`, { method: 'POST', body: { rating, text } });
      setText('');
      hide();
      say(message);
      reload();
      onReviewed();
    } catch (err) { setProblem(err.message); }
  };

  return (
    <section className="description-box">
      <h2>Reviews{reviews?.length > 0 && ` (${reviews.length})`}</h2>
      {error && <p className="error">{error.message}</p>}
      {reviews?.length === 0 && <p>Nobody has reviewed this product yet.</p>}
      <ul>
        {reviews?.map((r) => (
          <li key={r._id}>
            <p><Stars rating={r.rating} /> <strong>{r.name}</strong> <span className="quiet">{date(r.createdAt)}</span></p>
            <p>{r.text}</p>
          </li>
        ))}
      </ul>
      {user?.role === 'customer' && !user.isDemo && (
        <form className="form" noValidate onSubmit={submit}>
          <h3>Write a review</h3>
          <p className="quiet">You can review a product after it has been delivered to you.</p>
          <StarNote />
          <Dropdown label="Stars" required value={rating} options={[[5, '5 stars, excellent'], [4, '4 stars, good'], [3, '3 stars, okay'], [2, '2 stars, poor'], [1, '1 star, bad']]} onChange={setRating} />
          <Field label="Your review" as="textarea" name="text" rows="3" maxLength="1000" error={errorOf('text')} value={text} onChange={(e) => setText(e.target.value)} />
          <p role="alert" className="error">{problem}</p>
          <button className="button">Send review</button>
        </form>
      )}
    </section>
  );
};

export default DescriptionBox;
