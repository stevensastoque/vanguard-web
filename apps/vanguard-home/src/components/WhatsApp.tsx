"use client";

import { useEffect, useState } from "react";

export default function WhatsApp({ isLoaded }: { isLoaded: boolean }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;

    // Show after some delay or scroll once the site is loaded
    const timer = setTimeout(() => {
      setIsVisible(true);
      document.body.classList.add("whatsapp-visible");
    }, 1500);

    const onScroll = () => {
      if (window.scrollY > 300) {
        setIsVisible(true);
        document.body.classList.add("whatsapp-visible");
      }
    };

    window.addEventListener("scroll", onScroll);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      document.body.classList.remove("whatsapp-visible");
    };
  }, [isLoaded]);

  const phoneNumber = "573000000000"; // Placeholder from original design
  const message = encodeURIComponent("Hola, vengo de Vanguard Company. Me gustaría más información.");
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;

  return (
    <a
      href={whatsappUrl}
      className={`whatsapp-float ${isVisible ? "visible" : ""}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contactar por WhatsApp"
    >
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
        alt="WhatsApp Icon"
        width={32}
        height={32}
      />
      <span className="whatsapp-tooltip">¿Cómo podemos ayudarte?</span>
    </a>
  );
}
