/**
 * Textos de "Acerca de la marca". Edita aquí el contenido sin tocar la página.
 * Solo incluye afirmaciones que ya figuran en el diseño de la tienda; completa con datos propios
 * (historia, fundadores, contacto) cuando los tengas.
 */
export const ABOUT = {
  kicker: 'Acerca de la marca',
  title: 'Impulsando estilos de vida activos y saludables',
  lead: 'Vitalife Nutrición es un distribuidor independiente que te acompaña con fórmulas respaldadas por la ciencia, suplementos botánicos y nutrición de precisión celular, con asesoría personalizada en cada paso.',
  highlights: [
    { value: '30 días', label: 'de garantía de satisfacción' },
    { value: '24–48 h', label: 'envío a toda Bolivia' },
    { value: '1 a 1', label: 'asesoría personalizada sin costo' },
  ],
  pillars: [
    { icon: 'flask', title: 'Ciencia respaldada', text: 'Productos desarrollados por un panel global de científicos y nutricionistas comprometidos con los más altos estándares de calidad.' },
    { icon: 'sprout', title: 'De la semilla a la mesa', text: 'Trazabilidad garantizada de cada ingrediente, con el estándar Seed to Feed.' },
    { icon: 'user', title: 'Asesoría personalizada', text: 'Un asesor nutricional certificado te orienta según tus objetivos y tu estilo de vida, sin costo.' },
    { icon: 'shield', title: 'Garantía Gold Standard', text: 'Si no estás satisfecho, cuentas con 30 días de garantía.' },
  ],
  steps: [
    { title: 'Elige tu objetivo', text: 'Explora el catálogo por categoría: proteínas, energía, bienestar digestivo, cuidado de la piel y más.' },
    { title: 'Consulta con tu asesor', text: 'Te ayudamos a combinar productos y presentaciones para tu rutina diaria.' },
    { title: 'Recibe en casa', text: 'Enviamos a toda Bolivia en 24 a 48 horas.' },
  ],
  disclosure: [
    'Vitalife Nutrición es un Distribuidor Independiente. Los productos están disponibles exclusivamente a través de Distribuidores Independientes certificados y los precios mostrados son precios sugeridos de venta al público.',
    'Los productos no tienen el propósito de tratar, curar ni prevenir enfermedad alguna, y han sido formulados para su consumo por adultos. Revisa la etiqueta antes de consumirlos y consulta a un profesional de la salud antes de iniciar cualquier cambio en tu dieta.',
  ],
} as const
