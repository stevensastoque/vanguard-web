import { z } from "zod";

export const StickySectionSchema = z.object({
  triggerElementId: z.string().describe("ID del contenedor de la sección (ej. 'academy-section')"),
  pinElementId: z.string().describe("ID del título a fijar (ej. 'academy-title')"),
  startPosition: z.string().default("top top").describe("Cuando el top de la sección toque el top del viewport"),
  endPosition: z.string().default("bottom top").describe("Desfijar cuando el fondo de la sección toque el top")
});

// Implementación ScrollTrigger generada
/*
  ScrollTrigger.create({
    trigger: sectionRef.current,
    pin: titleRef.current,
    start: "top 10%",
    end: "bottom 20%",
    pinSpacing: false
  });
*/
