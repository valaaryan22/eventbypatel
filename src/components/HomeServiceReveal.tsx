'use client';

import { useEffect } from 'react';

export default function HomeServiceReveal() {
  useEffect(() => {
    const cards = document.querySelectorAll('.service-home-card');
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-show');
            obs.unobserve(entry.target);
          }
        });
      },
      { root: null, rootMargin: '0px', threshold: 0.05 }
    );

    const timers: ReturnType<typeof setTimeout>[] = [];
    cards.forEach((card, index) => {
      const el = card as HTMLElement;
      el.style.transitionDelay = `${index * 0.1}s`;
      observer.observe(card);
      timers.push(
        setTimeout(() => {
          el.style.transitionDelay = '0s';
        }, 1000 + index * 100)
      );
    });

    return () => {
      observer.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);

  return null;
}
