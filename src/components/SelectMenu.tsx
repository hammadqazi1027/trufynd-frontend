/**
 * FILE: web/src/components/SelectMenu.tsx
 * WHAT: Accessible custom select dropdown rendered through a portal.
 */
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../lib/format';

export interface SelectOption {
  value: string;
  label: string;
}

export function SelectMenu({
  value,
  onChange,
  options,
  ariaLabel,
  placeholder = '',
  leadingIcon,
  triggerClassName,
  menuClassName,
  disabled = false,
}: {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  ariaLabel: string;
  placeholder?: string;
  leadingIcon?: ReactNode;
  triggerClassName?: string;
  menuClassName?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const [position, setPosition] = useState<{
    left: number;
    width: number;
    top?: number;
    bottom?: number;
  } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const selectedIndex = options.findIndex((option) => option.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null;

  const positionMenu = () => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const estimatedHeight = Math.min(280, options.length * 40 + 8);
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < estimatedHeight && rect.top > estimatedHeight;
    const longest = options.reduce((max, option) => Math.max(max, option.label.length), 0);
    const contentWidth = Math.min(320, Math.max(164, longest * 7.2 + 58));
    const width = Math.min(Math.max(rect.width, contentWidth), window.innerWidth - 16);
    const left = Math.min(Math.max(8, rect.left), window.innerWidth - width - 8);
    setPosition(
      openUp
        ? { left, width, bottom: window.innerHeight - rect.top + 6 }
        : { left, width, top: rect.bottom + 6 },
    );
  };

  useLayoutEffect(() => {
    if (!open) return;
    positionMenu();
    const update = () => positionMenu();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, options.length]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const option = menuRef.current?.querySelector<HTMLElement>(`[data-index="${highlighted}"]`);
    option?.scrollIntoView({ block: 'nearest' });
  }, [open, highlighted]);

  const openMenu = () => {
    if (disabled) return;
    setHighlighted(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  };

  const closeMenu = (focus = false) => {
    setOpen(false);
    if (focus) triggerRef.current?.focus();
  };

  const choose = (option: SelectOption) => {
    onChange(option.value);
    closeMenu(true);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    const last = options.length - 1;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) openMenu();
      else setHighlighted((index) => Math.min(last, index + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) openMenu();
      else setHighlighted((index) => Math.max(0, index - 1));
    } else if (event.key === 'Home' && open) {
      event.preventDefault();
      setHighlighted(0);
    } else if (event.key === 'End' && open) {
      event.preventDefault();
      setHighlighted(last);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (open) {
        const option = options[highlighted];
        if (option) choose(option);
      } else {
        openMenu();
      }
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      closeMenu(true);
    } else if (event.key === 'Tab') {
      if (open) setOpen(false);
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={ariaLabel}
        aria-activedescendant={open ? `${listId}-option-${highlighted}` : undefined}
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={onKeyDown}
        className={cn(
          'flex w-full items-center justify-between gap-2 text-left outline-none transition disabled:cursor-not-allowed disabled:opacity-50',
          triggerClassName,
        )}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          {leadingIcon}
          <span className="truncate">{selected?.label ?? placeholder}</span>
        </span>
        <ChevronDown
          size={14}
          className={cn('shrink-0 text-muted transition-transform duration-150', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      {open &&
        position &&
        createPortal(
          <div
            ref={menuRef}
            id={listId}
            role="listbox"
            aria-label={ariaLabel}
            style={{
              position: 'fixed',
              left: position.left,
              width: position.width,
              top: position.top,
              bottom: position.bottom,
              zIndex: 140,
              maxHeight: 'min(280px, 50vh)',
            }}
            className={cn(
              'overflow-y-auto rounded-[7px] border border-line bg-cream p-1 shadow-lift',
              menuClassName,
            )}
          >
            {options.map((option, index) => {
              const isSelected = option.value === value;
              return (
                <button
                  key={option.value || '__empty'}
                  id={`${listId}-option-${index}`}
                  data-index={index}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  tabIndex={-1}
                  onMouseEnter={() => setHighlighted(index)}
                  onClick={() => choose(option)}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-[7px] px-3 py-2 text-left text-[12.5px] transition-colors',
                    index === highlighted ? 'bg-paper text-ink' : 'text-ink/70',
                    isSelected && 'font-semibold text-ink',
                  )}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected && <Check size={13} className="shrink-0 text-gold-deep" />}
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </>
  );
}
