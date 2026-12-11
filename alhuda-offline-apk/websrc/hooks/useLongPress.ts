import { useRef, useCallback } from 'react';
import { haptics } from '../services/haptics';

interface LongPressOptions {
  onLongPress: (e: React.TouchEvent | React.MouseEvent) => void;
  onClick?: (e: React.TouchEvent | React.MouseEvent) => void;
  ms?: number;
  vibrate?: boolean;
}

export function useLongPress({
  onLongPress,
  onClick,
  ms = 500,
  vibrate = true,
}: LongPressOptions) {
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const isLongPressRef = useRef<boolean>(false);

  const start = useCallback(
    (e: React.TouchEvent | React.MouseEvent) => {
      // Prevent double trigger if right click
      if ('button' in e && e.button !== 0) return;
      
      isLongPressRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);

      timerRef.current = setTimeout(() => {
        isLongPressRef.current = true;
        if (vibrate) {
          haptics.heavy();
        }
        onLongPress(e);
      }, ms);
    },
    [onLongPress, ms, vibrate]
  );

  const clear = useCallback(
    (e: React.TouchEvent | React.MouseEvent, shouldTriggerClick = true) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (shouldTriggerClick && !isLongPressRef.current && onClick) {
        onClick(e);
      }
    },
    [onClick]
  );

  return {
    onMouseDown: start,
    onMouseUp: (e: React.MouseEvent) => clear(e, true),
    onMouseLeave: (e: React.MouseEvent) => clear(e, false),
    onTouchStart: start,
    onTouchEnd: (e: React.TouchEvent) => clear(e, true),
    onTouchMove: (e: React.TouchEvent) => clear(e, false),
  };
}
