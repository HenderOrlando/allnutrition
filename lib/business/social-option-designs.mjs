import { fail } from '../validation-core.mjs';

export const SOCIAL_OPTION_COUNTS = Object.freeze([1, 3, 5, 9, 13, 15, 17, 21]);
export const SOCIAL_OPTION_VARIABLES = Object.freeze(['image', 'copy', 'audience', 'placement', 'combination']);

const compositions = [
  ['Envase protagonista', 'Centra el envase de frente, sobre fondo liso; conserva íntegra la etiqueta.'],
  ['Detalle de la presentación', 'Encuadra de cerca una parte documentada del envase a la derecha; deja la otra mitad vacía.'],
  ['Producto en una rutina', 'Ubica el envase en una mesa despejada, con luz de día; no muestres consumo, dosis ni preparación no documentada.'],
  ['Vista elevada', 'Compón desde arriba como una ficha editorial, con el envase en el borde inferior y espacio negativo arriba.'],
  ['Escaparate', 'Sitúa la foto exacta del producto sobre una base de exposición baja, con sombras de escaparate.'],
  ['Doble lectura', 'Separa visualmente una toma completa y un detalle de la misma referencia, sin sugerir que se venden dos unidades.'],
  ['Apertura diagonal', 'Organiza el lienzo en dos planos diagonales de color; el envase intacto cruza visualmente el límite.'],
  ['Marco fotográfico', 'Aísla la foto documentada dentro de un marco editorial pequeño, centrado en una superficie mate amplia.'],
  ['Atril vertical', 'El envase ocupa un tercio del lienzo; usa una franja vertical amplia y sin texto al lado opuesto.'],
  ['Contraluz de estudio', 'Dibuja un halo difuso detrás del envase y mantén el frente de la foto nítido y legible.'],
  ['Superficie reflectante', 'Presenta el envase con un reflejo tenue, inequívocamente un reflejo, sobre una base oscura.'],
  ['Trama modular', 'Forma una rejilla de bloques lisos; una sola celda contiene el envase, las demás son abstractas.'],
  ['Vitrina lineal', 'Alinea el envase con líneas de perspectiva de una repisa, sin añadir otros productos.'],
  ['Ilustración de fondo', 'Usa formas geométricas dibujadas detrás de la foto real, sin reemplazar el envase por ilustración.'],
  ['Sombra lateral', 'Usa el espacio vacío como motivo principal con una sombra lateral larga; no oscurezcas la etiqueta.'],
  ['Plano de color recortado', 'Rodea la foto exacta con un único recorte circular de color sobre composición neutra.'],
  ['Esquina editorial', 'Alinea la foto original cerca de una esquina con márgenes asimétricos y luz uniforme.'],
  ['Paneles de precisión', 'Da contexto con dos líneas finas que señalen solo la presentación escrita en la etiqueta, sin cifras inventadas.'],
  ['Horizonte bajo', 'Superpone la foto documentada al límite entre fondo y suelo; deja vacío el tercio superior.'],
  ['Contorno claro', 'Usa un contorno visual ancho y limpio alrededor de la foto real como pieza recortada.'],
  ['Cubierta gráfica', 'Diseña como portada editorial: la foto intacta ocupa una banda horizontal; usa campos abstractos arriba y abajo.']
];
const actions = {
  reach: ['Conoce', 'Mira de cerca', 'Descubre'],
  traffic: ['Consulta la ficha de', 'Revisa la presentación de', 'Mira los detalles de'],
  engagement: ['¿Qué detalle te llama la atención en', '¿Qué quieres saber sobre', '¿Ya conocías'],
  whatsapp: ['Pregunta por WhatsApp por', 'Consulta por WhatsApp la presentación de', 'Pide por WhatsApp detalles de']
};

export function describeSocialOptions(campaign, brief, variable, count) {
  if (!SOCIAL_OPTION_COUNTS.includes(count) || !SOCIAL_OPTION_VARIABLES.includes(variable)) fail('Elige una cantidad y un cambio admitidos.');
  const product = brief.offer?.primary, identity = product?.title || brief.brand.name;
  if (!identity) fail('Guarda una oferta o identifica la marca antes de preparar opciones.', 409);
  const gift = brief.offer?.gift;
  const condition = gift ? ` ${gift.title}: ${gift.condition}.` : '';
  const originalCopy = campaign.caption || `${actions[campaign.objective][0]} ${identity}${campaign.objective === 'engagement' ? '?' : '.'}${condition}`;
  const copies = [
    originalCopy,
    product?.presentation && `${identity} · ${product.presentation}.${condition}`,
    product?.flavor && `Presentación de ${identity}: ${product.flavor}.${condition}`,
    product?.components?.length && `${identity} incluye ${product.components.map(item => `${item.quantity} × ${item.title}`).join(' y ')}.${condition}`,
    product?.conditions && `${identity}. Condiciones: ${product.conditions}.${condition}`
  ].filter(Boolean);
  const places = campaign.placements?.filter(placement => placement.endsWith('_feed')) ?? [];
  const placements = [...(places.length ? [places] : []), ...(places.length > 1 ? places.map(placement => [placement]) : [])];
  const candidates = variable === 'copy' ? [...new Set(copies)].map(caption => ({ caption }))
    : variable === 'placement' ? placements.map(value => ({ placements: value }))
    : variable === 'audience' ? (campaign.audience?.countries?.length ? [{}] : [])
    : compositions.map((_, index) => variable === 'combination' && copies.length > 1 ? { caption: copies[index % copies.length] } : {});
  const options = candidates.slice(0, count).map((changes, index) => {
    const [title, instruction] = compositions[index];
    return { title, caption: originalCopy, ...changes, imageDirection: instruction,
      reason: 'Idea por probar', source: product ? 'Ficha vigente de la oferta' : 'Identidad guardada de la marca' };
  });
  return { options, available: candidates.length, canGenerate: options.length === count };
}
