import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// React Router does not scroll to #anchors or reset scroll on navigation by itself.
// This is why links like /resources#support appeared to "do nothing".
export default function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (!hash) { window.scrollTo(0, 0); return undefined; }
    const id = decodeURIComponent(hash.slice(1));
    let tries = 0;
    const timer = setInterval(() => {
      const el = document.getElementById(id);
      if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); clearInterval(timer); }
      else if (++tries > 20) clearInterval(timer);
    }, 50);
    return () => clearInterval(timer);
  }, [pathname, hash, key]);
  return null;
}
