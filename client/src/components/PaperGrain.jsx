// A thin layer of noise over the whole window that makes it look like paper.
export default function PaperGrain() {
  return (
    <svg className="grain" aria-hidden="true">
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" />
        {/* Turns the coloured noise into dark specks: the red amount becomes the opacity. */}
        <feColorMatrix values="0 0 0 0 0.14  0 0 0 0 0.12  0 0 0 0 0.12  1.6 0 0 0 -0.6" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
  );
}
