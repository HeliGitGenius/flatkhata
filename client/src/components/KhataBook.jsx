import { useEffect, useState } from 'react';
import '../khata.css';

// Kept outside the component, so it survives leaving and coming back to home
// but starts again when the browser reloads the page.
let hasPlayed = false;

function startsOpen() {
  return hasPlayed || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Everything here is decoration, so screen readers skip it.
function ClosedBook() {
  return (
    <div className="closed-book" aria-hidden="true">
      <div className="back-cover" />
      <div className="page-block-bottom" />
      <div className="page-block-side" />
      {[0, 1, 2].map((number) => (
        <div key={number} className="blank-page" style={{ '--number': number }}>
          <div className="shade" />
        </div>
      ))}
      <div className="front-cover">
        <div className="cloth">
          <div className="stitching">
            <span className="cover-title" lang="hi">
              खाता
            </span>
          </div>
        </div>
        <div className="shade" />
      </div>
      <div className="string" />
    </div>
  );
}

export default function KhataBook({ left, right }) {
  const [open, setOpen] = useState(startsOpen);

  useEffect(() => {
    hasPlayed = true;
    if (open) return;

    // Any click or key skips the opening, so nobody has to wait for the form.
    const skip = () => setOpen(true);
    window.addEventListener('click', skip);
    window.addEventListener('keydown', skip);
    return () => {
      window.removeEventListener('click', skip);
      window.removeEventListener('keydown', skip);
    };
  }, [open]);

  // The small animations inside the book end here too, so check the name.
  function handleAnimationEnd(event) {
    if (event.animationName === 'settle') setOpen(true);
  }

  return (
    <div className="book-stage">
      <div className={open ? 'book' : 'book opening'} onAnimationEnd={handleAnimationEnd}>
        <div className="book-page left-page">
          {left}
          {!open && <div className="shade" />}
        </div>
        <div className="book-page right-page">
          {right}
          {!open && <div className="shade" />}
        </div>
        {!open && <ClosedBook />}
      </div>
    </div>
  );
}
