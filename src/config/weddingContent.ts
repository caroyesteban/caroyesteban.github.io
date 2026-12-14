export interface ScheduleItem {
  time: string;
  title: string;
  description: string;
}

export interface VenueCardInfo {
  id: string;
  badge: string;
  title: string;
  venueName: string;
  time: string;
  address: string;
  notes: string;
}

export interface RestrictedColorGroup {
  group: string;
  description: string;
  colors: { name: string; hex: string }[];
}

export const weddingContent = {
  couple: {
    names: 'Caro & Esteban',
    monogram: 'C & E',
    dateDisplay: 'Sábado 20 de Febrero, 2027',
    dateLong: '20 de febrero de 2027',
    dayOfWeek: 'Sábado',
    /** Countdown target: Feb 20, 2027 at 3:00 PM CST (UTC-6) */
    targetIso: '2027-02-20T15:00:00-06:00',
    locationShort: 'Grecia, Alajuela, Costa Rica',
    tagline: 'Con la certeza de haber encontrado nuestro hogar el uno en el otro, te invitamos a celebrar nuestro matrimonio.',
  },

  envelope: {
    eyebrow: 'Invitación Privada',
    subtitle: 'Ingresa tu código de invitación para abrir el sobre',
    inputPlaceholder: 'EJ. A1B2C3',
    inputLabel: 'Código de invitación',
    submitLabel: 'Abrir sobre',
    loadingLabel: 'Verificando...',
    invalidMessage: 'Código no válido. Verifica los caracteres de tu invitación.',
    connectionError: 'No pudimos validar tu código en este momento. Intenta de nuevo.',
    hint: 'Encuentra tu código único en el mensaje o tarjeta que recibiste.',
  },

  hero: {
    invitationForPrefix: 'Invitación para:',
    countdownHeading: 'Cuenta regresiva para el gran día',
    countdownPassed: '¡Hoy celebramos nuestro amor!',
    units: {
      days: 'Días',
      hours: 'Horas',
      minutes: 'Minutos',
      seconds: 'Segundos',
    },
  },

  navigation: [
    { id: 'lugar', label: 'Lugar' },
    { id: 'vestimenta', label: 'Vestimenta' },
    { id: 'regalos', label: 'Regalos' },
    { id: 'confirmacion', label: 'Confirmación' },
    { id: 'fotos', label: 'Nosotros' },
  ] as const,

  venue: {
    eyebrow: 'Dónde y Cuándo',
    heading: 'Capilla y Salón de Eventos Amós',
    intro:
      'Tanto la ceremonia religiosa como la recepción se celebrarán en el mismo lugar, para que disfrutes toda la tarde y la noche con total comodidad. Contaremos con parqueo.',
    cards: [] as VenueCardInfo[],
    scheduleTitle: 'Itinerario del día',
    schedule: [
      
      {
        time: '3:00 PM',
        title: 'Ceremonia',
        description: 'Intercambio de votos y sacramento matrimonial.',
      },
      {
        time: '4:30 PM',
        title: 'Cóctel en el jardín',
        description: 'Música en vivo, bocadillos y bebidas.',
      },
      {
        time: '6:15 PM',
        title: 'Cena & celebración',
        description: 'Brindis, cena de tres tiempos, baile, y más.',
      },
    ] as ScheduleItem[],
    map: {
      title: 'Mapa de ubicación — Capilla y Salón de Eventos Amós',
      embedUrl:
        'https://www.google.com/maps?q=Capilla+y+Sal%C3%B3n+de+Eventos+Am%C3%B3s,+San+Isidro,+Grecia,+Alajuela&z=16&output=embed',
      googleMapsUrl:
        'https://www.google.com/maps/place/Capilla+y+Sal%C3%B3n+de+Eventos+Am%C3%B3s/@10.0845724,-84.2965008,1493m/data=!3m2!1e3!4b1!4m6!3m5!1s0x8fa0598149ad37e1:0xdd69c4dbb3b544b3!8m2!3d10.0845671!4d-84.2939259!16s%2Fg%2F11t_r41_s5?entry=ttu&g_ep=EgoyMDI2MTIwOS4wIKXMDSoASAFQAw%3D%3D',
      wazeUrl: 'https://waze.com/ul?ll=10.0845671,-84.2939259&navigate=yes',
      googleMapsLabel: 'Abrir en Google Maps',
      wazeLabel: 'Abrir en Waze',
      calendarLabel: 'Agregar al Calendario',
    },
    calendarEvent: {
      title: 'Boda de Caro & Esteban',
      description:
        '¡Nos casamos! Ceremonia a las 3:00 PM seguida de cóctel y recepción en Capilla y Salón de Eventos Amós, San Isidro, Grecia, Alajuela. Código de vestimenta: Formal.',
      location:
        'Capilla y Salón de Eventos Amós, Calle Corinto, San Isidro, Grecia, Alajuela, Costa Rica',
      /** 2027-02-20 15:00 CST (UTC-6) -> 2027-02-20 21:00 UTC */
      startUtc: '20270220T210000Z',
      /** 2027-02-20 23:30 CST (UTC-6) -> 2027-02-21 05:30 UTC */
      endUtc: '20270221T053000Z',
    },
  },

  dressCode: {
    eyebrow: 'Código de Vestimenta',
    heading: 'Formal',
    intro:
      '¡Queremos verte brillar en nuestro gran día! No hay una paleta de colores específica, puedes vestir el color que más te guste, respetando únicamente los colores reservados.',
    women: {
      title: 'Ellas',
      image: '/images/vetimenta/women.jpeg',
      imageAlt: 'Ilustración de vestimenta formal para mujeres',
      bullets: [
        'Vestido largo o midi formal',        
        'Calzado formal cómodo para que puedan disfrutar la fiesta (se recomienda tacón ancho por la zona de jardín).',
      ],
    },
    men: {
      title: 'Ellos',
      image: '/images/vetimenta/men.jpeg',
      imageAlt: 'Ilustración de vestimenta formal para hombres',
      bullets: [
        'Traje completo o semicompleto.',
        'Zapatos formales de vestir.',
      ],
    },
    restrictedTitle: 'Colores no permitidos',
    restrictedIntro:
      'Con mucho cariño, te pedimos evitar los siguientes colores:',
    restrictedGroups: [
      {
        group: 'Mujeres',
        description: 'Evitar blanco y negro',
        colors: [
          { name: 'Blanco', hex: '#FFFFFF' },
          { name: 'Negro', hex: '#141414' },
        ],
      },
      {
        group: 'Hombres',
        description: 'Evitar blanco',
        colors: [{ name: 'Blanco', hex: '#FFFFFF' }],
      },
    ] as RestrictedColorGroup[],
  },

  gifts: {
    eyebrow: 'Muestra de cariño',
    heading: 'Nuestro mejor regalo es tu compañía',
    intro:
      'Tu presencia en este día tan significativo es el obsequio más valioso para nosotros. Si además deseas acompañarnos con un detalle para nuestra luna de miel y proyectos de pareja, en el evento encontrarás un cofre donde podrás depositar sobres con tus muestras de cariño. También pondremos a disposición nuestros datos por si deseas realizarlo de manera digital.',
  },

  rsvp: {
    eyebrow: 'Confirma tu Asistencia',
    heading: 'Acompáñanos a celebrar',
    intro:
      'Por favor confirma individualmente la asistencia de cada persona incluida en tu invitación antes del 15 de enero de 2027.',
    confirmedActionLabel: 'Confirmado',
    unconfirmedActionLabel: 'Confirmar',
    statusConfirmed: 'Asistencia confirmada',
    statusPending: 'Pendiente de confirmación',
    allConfirmedBanner:
      '¡Todos los invitados de tu grupo han confirmado su asistencia! Nos emociona muchísimo celebrar contigo.',
    modal: {
      title: 'Confirmar asistencia',
      subtitle: 'Estás a punto de confirmar la asistencia para:',
      eventDateLabel: 'Fecha del evento',
      eventDateValue: '20 de febrero de 2027',
      warning:
        'Atención: Una vez confirmada la asistencia, esta acción es definitiva y no se puede deshacer.',
      cancelLabel: 'Cancelar',
      confirmLabel: 'Sí, confirmar',
      confirmingLabel: 'Confirmando...',
      errorFallback:
        'No se pudo completar la confirmación. Por favor verifica tu conexión e intenta nuevamente.',
    },
    toastSuccess: (guestName: string) =>
      `¡Asistencia confirmada para ${guestName}! Te esperamos con mucha ilusión.`,
  },

  photos: {
    eyebrow: 'Nuestra Historia en Imágenes',
    heading: 'Sesión de compromiso',
    intro:
      'Algunos instantes que capturan nuestra ilusión como familia camino al 20 de febrero de 2027.',
    emptyTitle: 'Muy pronto compartiremos nuestras fotos',
    emptyDescription:
      'Estamos preparando nuestra galería de compromiso con mucho cariño. Vuelve pronto para descubrir cada momento.',
    lightboxClose: 'Cerrar galería',
    lightboxPrev: 'Foto anterior',
    lightboxNext: 'Siguiente foto',
    pauseLabel: 'Pausar carrusel',
    playLabel: 'Reanudar carrusel',
    expandLabel: 'Ver en pantalla completa',
  },

  footer: {
    note: 'Con todo nuestro cariño, Caro & Esteban',
    changeCodeLabel: 'Ingresar otro código',
    mockBadge: 'Modo de prueba local',
  },
} as const;
