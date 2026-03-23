import { z } from "zod";

export const VanguardRotatorSchema = z.object({
  baseText: z.string().default("Desarrolla tu carrera en el mundo de"),
  // Poka-yoke: Orden inmutable exigido por el Director
  rotatingWords: z.tuple([
    z.literal("el arte"),
    z.literal("la cultura"),
    z.literal("el entretenimiento")
  ]),
  durationPerWord: z.number().default(2.0).describe("Segundos que cada palabra permanece visible.")
});

// Implementación GSAP generada
/*
  const words = ["el arte", "la cultura", "el entretenimiento"];
  let masterTl = gsap.timeline({ repeat: -1 });
  words.forEach(word => {
    let tl = gsap.timeline({ repeat: 1, yoyo: true, repeatDelay: 2 });
    tl.to(textRef.current, { duration: 1, text: word, ease: "power2.inOut" });
    masterTl.add(tl);
  });
*/
