"use client";

import { useEffect, useState } from "react";

export default function WhatsApp({ isLoaded, menuOpen }: { isLoaded: boolean; menuOpen: boolean }) {
  const [footerVisible, setFooterVisible] = useState(false);

  useEffect(() => {
    // 1. Re-sync body class for menu state
    if (menuOpen) {
      document.body.classList.add("menu-open");
    } else {
      document.body.classList.remove("menu-open");
    }
  }, [menuOpen]);

  useEffect(() => {
    if (!isLoaded) return;

    // 2. Observer for footer end (COMPANY text)
    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        const isNowVisible = entry.isIntersecting;
        setFooterVisible(isNowVisible);
        
        if (isNowVisible) {
          document.body.classList.add("whatsapp-visible");
        } else {
          document.body.classList.remove("whatsapp-visible");
        }
      },
      { threshold: 0.8 } // Nearly fully visible at bottom
    );

    const footerLogo = document.querySelector(".footer-logo-text");
    if (footerLogo) observer.observe(footerLogo);

    return () => {
      observer.disconnect();
      document.body.classList.remove("whatsapp-visible");
      document.body.classList.remove("menu-open");
    };
  }, [isLoaded]);

  const handleWhatsAppClick = () => {
    // Obfuscated phone number to prevent simple scraping
    const p1 = "5";
    const p2 = "7";
    const p3 = "3";
    const rest = "000000000"; // Placeholder from original design
    const phone = `${p1}${p2}${p3}${rest}`;
    const msg = encodeURIComponent("Hola, vengo de Vanguard Company. Me gustaría más información.");
    const whatsappUrl = `https://wa.me/${phone}?text=${msg}`;
    
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      className="whatsapp-float"
      onClick={handleWhatsAppClick}
      role="button"
      tabIndex={0}
      aria-label="Contactar por WhatsApp"
      onKeyDown={(e) => { if (e.key === 'Enter') handleWhatsAppClick(); }}
    >
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
        alt="WhatsApp Icon"
        width={32}
        height={32}
      />
      <span className="whatsapp-tooltip">¿Cómo podemos ayudarte?</span>
    </div>
  );
}
