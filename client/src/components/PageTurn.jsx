import { useState } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import '../page-turn.css';

// A blank page that turns away on top of the new screen, which is already
// loading underneath. It is only decoration and never blocks a click.
export default function PageTurn() {
  const { key, pathname } = useLocation();
  const navigationType = useNavigationType();
  const [finishedKey, setFinishedKey] = useState(null);

  // Links are PUSH. A refresh, a direct address and the back button are POP.
  if (navigationType !== 'PUSH' || key === finishedKey) return null;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;

  const direction = pathname === '/' ? 'turn-back' : 'turn-forward';

  // Every navigation has its own key, so React replaces a page that is still
  // turning with a new one. There is never more than one.
  return (
    <div
      key={key}
      className={`page-turn ${direction}`}
      aria-hidden="true"
      onAnimationEnd={() => setFinishedKey(key)}
    >
      <div className="blank-page">
        <div className="shade" />
      </div>
    </div>
  );
}
