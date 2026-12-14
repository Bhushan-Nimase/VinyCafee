import { Fragment, useEffect, useRef } from 'react';
import { animate, stagger } from 'animejs';
import { useReducedMotion } from 'motion/react';

/**
 * Anime.js word reveal. Each word rises out of a clipping mask once the
 * heading scrolls into view. `highlight` words get the pink gradient + italic
 * treatment so the line has a designed focal point.
 */
export function AnimatedText({
  text,
  as: Tag = 'h1',
  className = '',
  highlight = '',
  highlightClassName = 'text-gradient-pink italic',
  delay = 0,
  staggerMs = 42,
  duration = 900,
}) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const needle = highlight.trim().toLowerCase();
  const lines = String(text).split('\n');

  useEffect(() => {
    const node = ref.current;
    if (!node || reduce) return undefined;

    const words = node.querySelectorAll('[data-motion-word]');
    if (!words.length) return undefined;

    let played = false;
    const play = () => {
      if (played) return;
      played = true;
      animate(words, {
        y: ['118%', '0%'],
        opacity: [0, 1],
        rotate: [3, 0],
        duration,
        delay: stagger(staggerMs, { start: delay }),
        ease: 'out(3)',
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          play();
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(node);

    return () => observer.disconnect();
  }, [text, reduce, delay, staggerMs, duration]);

  let wordIndex = 0;

  return (
    <Tag ref={ref} className={className}>
      {lines.map((line, lineIndex) => (
        <span key={`${line}-${lineIndex}`} className="block">
          {line.split(' ').filter(Boolean).map((word) => {
            const isHighlight = needle.length > 0 && word.toLowerCase().includes(needle);
            const index = wordIndex++;
            return (
              <Fragment key={`${word}-${index}`}>
                <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                  <span
                    data-motion-word
                    className={`inline-block will-change-transform ${isHighlight ? highlightClassName : ''}`}
                    style={reduce ? undefined : { transform: 'translateY(118%)', opacity: 0 }}
                  >
                    {word}
                  </span>
                </span>{' '}
              </Fragment>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}
