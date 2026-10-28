// Configuración del sitio ENIGMA Producciones

export const SITE = {
  name: "ENIGMA Producciones",
  shortName: "ENIGMA",
  city: "Cartagena de Indias",
  country: "Colombia",
  phone: "+57 320 535 1642",
  phoneSecondary: "+57 305 878 3187",
  phoneRaw: "+573205351642",
  phoneRawSecondary: "+573058783187",
  whatsapp: "573205351642",
  whatsappSecondary: "573058783187",
  email: "contacto@enigmaproducciones.com",
  instagram: "enigmaproduccionesctg",
  instagramUrl: "https://instagram.com/enigmaproduccionesctg",
  website: "www.enigmaproducciones.com",
};

export type SiteConfig = typeof SITE;

export function waLink(message: string) {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`;
}
