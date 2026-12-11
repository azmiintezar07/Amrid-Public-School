import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

/**
 * Zero-flash dual-layer sliding switcher.
 * Keeps each layer's React key identical between active and exiting states so
 * outgoing DOM nodes never unmount/remount or flicker when a transition starts.
 */
export default function SlidingStage({
  activeKey,
  direction = 'forward',
  exitOffsetY = 0,
  children,
  className = ''
}) {
  const [layers, setLayers] = useState(() => [
    { key: activeKey, node: children, status: 'idle', dir: direction, offsetY: 0 }
  ]);

  const currentKeyRef = useRef(activeKey);
  const timerRef = useRef(null);

  useLayoutEffect(() => {
    if (activeKey === currentKeyRef.current) {
      // Same key: update node content in-place
      setLayers((prev) =>
        prev.map((layer) =>
          layer.key === activeKey && layer.status !== 'exit' ? { ...layer, node: children } : layer
        )
      );
      return;
    }

    currentKeyRef.current = activeKey;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setLayers((prev) => {
      // Keep only the current non-exiting layer as the single outgoing layer
      const outgoing = prev.find((l) => l.status !== 'exit');
      const nextLayers = [];

      if (outgoing && outgoing.key !== activeKey) {
        nextLayers.push({
          ...outgoing,
          status: 'exit',
          dir: direction,
          offsetY: exitOffsetY
        });
      }

      nextLayers.push({
        key: activeKey,
        node: children,
        status: 'enter',
        dir: direction,
        offsetY: 0
      });

      return nextLayers;
    });

    timerRef.current = setTimeout(() => {
      setLayers((prev) =>
        prev
          .filter((l) => l.key === currentKeyRef.current)
          .map((l) => ({ ...l, status: 'idle' }))
      );
      timerRef.current = null;
    }, 880);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey]);

  // Keep current active layer synced when children props update without a key change
  useEffect(() => {
    setLayers((prev) =>
      prev.map((l) => (l.key === activeKey && l.status !== 'exit' ? { ...l, node: children } : l))
    );
  }, [activeKey, children]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const isSliding = layers.some((l) => l.status !== 'idle');

  return (
    <div className={`sliding-stage${isSliding ? ' is-sliding' : ''} ${className}`}>
      {layers.map((layer) => {
        const isExit = layer.status === 'exit';
        const isEnter = layer.status === 'enter';

        const animClass = isExit
          ? layer.dir === 'backward'
            ? 'slide-out-to-right'
            : 'slide-out-to-left'
          : isEnter
            ? layer.dir === 'backward'
              ? 'slide-in-from-left'
              : 'slide-in-from-right'
            : '';

        const exitStyle = isExit && layer.offsetY ? { top: `${-layer.offsetY}px` } : undefined;

        return (
          <div
            key={layer.key}
            className={`sliding-layer ${isExit ? 'sliding-exit' : 'sliding-enter'} ${animClass}`}
            style={exitStyle}
            aria-hidden={isExit ? 'true' : undefined}
          >
            {layer.node}
          </div>
        );
      })}
    </div>
  );
}
