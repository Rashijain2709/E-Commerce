import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './Hero.scss';

const photo = (id) => `https://images.unsplash.com/photo-${id}?w=1500&h=720&fit=crop&crop=faces&q=75&auto=format`;
const SLIDES = [
  { image: photo('1610189012906-4c0aa9b9781e'), title: 'Sarees for every festival', text: 'Woven borders, light chiffon and deep festive colours.', to: '/search?q=sarees', link: 'See sarees' },
  { image: photo('1773439878398-696c801b72f4'), title: 'Kurtas with fine embroidery', text: 'Full sets with trousers and a dupatta.', to: '/search?q=women%20kurtas', link: 'See kurtas' },
  { image: photo('1785669431796-60edb577d667'), title: 'Festive wear for men', text: 'Printed kurtas and sherwanis for the wedding season.', to: '/search?q=men%20ethnic%20wear', link: 'See the collection' },
  { image: photo('1758782213532-bbb5fd89885e'), title: 'Warm layers for kids', text: 'Jackets, hoodies and sweatshirts they can play in.', to: '/search?q=kids%20winter%20wear', link: 'See winter wear' },
];

/** Big photo banners. They move on by themselves until someone uses them, and never for people who prefer less motion. */
const Hero = () => {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [resting, setResting] = useState(false); // the mouse or the keyboard is on the banner
  const track = useRef(null);

  const show = (i) => track.current.scrollTo({ left: i * track.current.clientWidth, behavior: playing ? 'smooth' : 'auto' });

  useEffect(() => {
    if (!playing || resting) return undefined;
    const timer = setTimeout(() => show((current + 1) % SLIDES.length), 5000);
    return () => clearTimeout(timer);
  });

  return (
    <section
      className="hero" aria-roledescription="carousel" aria-label="Collections"
      onPointerEnter={() => setResting(true)} onPointerLeave={() => setResting(false)} onFocus={() => setResting(true)} onBlur={() => setResting(false)}
    >
      <h1 className="hero-title">Retail Rush, clothes for the whole family</h1>
      <div className="hero-track" ref={track} onScroll={(e) => setCurrent(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {SLIDES.map(({ image, title, text, to, link }, i) => (
          <Link key={to} to={to} tabIndex={i === current ? 0 : -1} aria-hidden={i !== current} className="hero-slide">
            <img src={image} alt="" width="1500" height="720" loading={i ? 'lazy' : 'eager'} />
            <span className="hero-text"><strong>{title}</strong><span>{text}</span><em>{link}</em></span>
          </Link>
        ))}
      </div>
      <div className="hero-dots">
        {SLIDES.map(({ title }, i) => <button key={title} type="button" aria-label={`Banner ${i + 1}: ${title}`} aria-current={i === current} onClick={() => show(i)} />)}
        <button type="button" className="hero-play" aria-label={playing ? 'Stop the banners' : 'Play the banners'} onClick={() => setPlaying(!playing)}>
          <svg viewBox="0 0 12 12" width="12" height="12" fill="currentColor" aria-hidden="true">{playing ? <path d="M2 1h3v10H2zM7 1h3v10H7z" /> : <path d="m2 1 9 5-9 5z" />}</svg>
        </button>
      </div>
    </section>
  );
};

export default Hero;
