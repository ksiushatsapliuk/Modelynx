import './Brand.css';
export const BrandMark = ({ hero = false }) => (
  <span
    className={`brand-mark${hero ? ' brand-mark--hero' : ''}`}
    tabIndex={hero ? 0 : undefined}
    role={hero ? 'img' : undefined}
    aria-label={hero ? 'Рись Modelynx: фіолетове забарвлення при наведенні' : undefined}
    aria-hidden={hero ? undefined : true}
  >
    {hero && (
      <svg
        className="brand-mark-base"
        viewBox="635 410 780 885"
        aria-hidden="true"
      >
        <image
          href="/brand/lynx-white.png"
          width="2048"
          height="2048"
        />
      </svg>
    )}
    <svg
      className={hero ? 'brand-mark-color' : 'brand-mark-static'}
      viewBox="635 410 780 885"
      aria-hidden="true"
    >
      <image
        href="/brand/lynx-purple.png"
        width="2048"
        height="2048"
      />
    </svg>
  </span>
);
export const BrandWordmark = ({ accent = 'reference' }) => (
  <span
    className={`brand-wordmark brand-wordmark--${accent}`}
    aria-label="Modelynx"
  >
    <span aria-hidden="true">
      Model<span className="brand-letter brand-letter-y">y</span>
      <span className="brand-letter brand-letter-n">n</span>
      <span className="brand-letter brand-letter-x">x</span>
    </span>
  </span>
);
