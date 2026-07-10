'use client';

import { Link, Check } from 'lucide-react';
import { useState } from 'react';

interface ShareRequestLinkProps {
  items?: string[];
}

/**
 * Generates and copies a link to /request-medicine with optional pre-filled items.
 * Allows a doctor to quickly share a pre-configured request with an assistant.
 */
export default function ShareRequestLink({ items = [] }: ShareRequestLinkProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const baseUrl = window.location.origin;
    const params = new URLSearchParams();
    if (items.length > 0) {
      params.set('items', items.join(','));
    }
    const url = `${baseUrl}/request-medicine${params.toString() ? `?${params.toString()}` : ''}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API not available
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 text-[10px] font-bold text-teal-600 hover:text-teal-700 transition-colors"
      aria-label={copied ? 'Enlace copiado' : 'Copiar enlace de solicitud rápida'}
      title="Copia un enlace para compartir esta solicitud con un asistente o colega."
    >
      {copied ? (
        <>
          <Check size={12} className="text-emerald-500" />
          <span className="text-emerald-600">¡Copiado!</span>
        </>
      ) : (
        <>
          <Link size={12} />
          Compartir enlace
        </>
      )}
    </button>
  );
}
