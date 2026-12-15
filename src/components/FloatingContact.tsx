/**
 * FILE: web/src/components/FloatingContact.tsx
 * WHAT: Floating contact/email button shown on public pages.
 */
import { Mail } from 'lucide-react';

export function FloatingContact() {
  return (
    <a
      href="mailto:hello@trufynd.pk?subject=Trufynd%20support"
      className="fixed bottom-20 left-5 z-[64] grid h-10 w-10 place-items-center rounded-full border border-line bg-cream text-forest shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift"
      aria-label="Contact Trufynd support"
      title="Contact support"
    >
      <Mail size={16} />
    </a>
  );
}
