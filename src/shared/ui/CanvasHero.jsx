import { lazy, Suspense, useEffect, useState } from 'react';
import { areAnimationsEnabled } from '../dom/animation-utils.js';
import { t } from '../../i18n/i18n.js';

const Liquid = lazy(() => import('../../components/canvasui/Liquid.jsx'));

function shouldAnimate() {
  if (typeof window === 'undefined') return false;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return areAnimationsEnabled() && !reduced;
}

export default function CanvasHero({ children, className, style }) {
  const [animate, setAnimate] = useState(shouldAnimate);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setAnimate(shouldAnimate());
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    mq.addEventListener('change', sync);
    window.addEventListener('storage', sync);
    return () => {
      observer.disconnect();
      mq.removeEventListener('change', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  if (!animate) {
    return <div className={className} style={style}>{children}</div>;
  }

  return (
    <div role="region" aria-label={t('home.hero.effect')} className={className} style={style}>
      <Suspense fallback={children}>
        <Liquid disableHtmlInCanvas>{children}</Liquid>
      </Suspense>
    </div>
  );
}