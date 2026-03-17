import { Logo } from '@/components/icons';
import { Button } from '@repo/ui/components/button';
import React, { useEffect, useRef, useState } from 'react';

interface WidgetButtonProps {
  isDraggable?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const WidgetButton = ({ isDraggable = false, onOpenChange }: WidgetButtonProps) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const isDraggingRef = useRef(false);
  const dragStartPosRef = useRef({ x: 0, y: 0 });
  const positionStartRef = useRef({ x: 0, y: 0 });
  const isMouseDownRef = useRef(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isMouseDownRef.current || !isDraggable) return;

      const deltaX = e.clientX - dragStartPosRef.current.x;
      const deltaY = e.clientY - dragStartPosRef.current.y;

      if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
        isDraggingRef.current = true;
      }

      setPosition({
        x: positionStartRef.current.x + deltaX,
        y: positionStartRef.current.y + deltaY,
      });
    };

    const handleMouseUp = () => {
      isMouseDownRef.current = false;
    };

    if (isDraggable) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggable]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!isDraggable) return;

    isMouseDownRef.current = true;
    isDraggingRef.current = false;
    dragStartPosRef.current = { x: e.clientX, y: e.clientY };
    positionStartRef.current = { ...position };
  };

  const handleClick = (e: React.MouseEvent) => {
    if (isDraggingRef.current && isDraggable) {
      e.stopPropagation();
      return;
    }
    onOpenChange?.(true);
  };
  return (
    <Button
      onMouseDown={handleMouseDown}
      onClick={handleClick}
      style={{
        transform: `translate(${position.x}px, ${position.y}px)`,
      }}
      className='fixed right-5 bottom-5 flex flex-col items-center gap-1 rounded-full p-2 w-26 h-26 bg-background shadow-[0_0_20px_rgba(59,130,246,0.7),0_0_60px_rgba(59,130,246,0.4)] transition-transform duration-0 z-50'
      variant='ghost'
    >
      <Logo className='min-w-12 min-h-12' />
      <span className='font-bold text-xs'>AI Assistant</span>
    </Button>
  );
};

export default WidgetButton;
