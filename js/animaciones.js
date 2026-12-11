// Animaciones con GSAP. Si la librería no carga, la página se ve completa igual.
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);

  // Solo para quienes no pidieron reducir el movimiento en su dispositivo
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    // Los elementos aparecen cuando llegan a la pantalla, uno detrás de otro.
    // Se usa "opacity" para que sigan disponibles para teclado y lectores de pantalla.
    const revelar = (selector, desde = { y: 40 }) => {
      const elementos = gsap.utils.toArray(selector);
      gsap.set(elementos, { opacity: 0, ...desde });
      ScrollTrigger.batch(elementos, {
        start: 'top 88%',
        once: true,
        onEnter: (grupo) => gsap.to(grupo, {
          opacity: 1, x: 0, y: 0, scale: 1,
          duration: 0.8, stagger: 0.12, ease: 'power3.out', overwrite: true,
          clearProps: 'opacity,transform',
        }),
      });
    };

    // Apertura de un área de servicios: la tarjeta entra, se dibujan las líneas
    // doradas y los tres servicios aparecen en orden
    const abrirArea = (panel) => {
      const filas = panel.querySelectorAll('dl > div');
      const partes = [panel, panel.querySelector('h3'), panel.querySelector('.area__resumen'), ...filas];
      gsap.killTweensOf(partes);
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .fromTo(panel, { opacity: 0, y: 28, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, clearProps: 'opacity,transform' })
        .fromTo(panel.querySelector('h3'), { opacity: 0, x: -36 }, { opacity: 1, x: 0, duration: 0.55 }, 0.1)
        .fromTo(panel.querySelector('.area__resumen'), { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.55 }, 0.2)
        .fromTo(filas, { '--trazo': 0 }, { '--trazo': 1, duration: 0.7, stagger: 0.14, ease: 'power2.inOut' }, 0.25)
        .fromTo(filas, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.55, stagger: 0.14 }, 0.35);
    };

    const alCambiarArea = (e) => {
      abrirArea(e.detail);
      ScrollTrigger.refresh(); // cada área tiene un alto distinto
    };
    document.addEventListener('area-abierta', alCambiarArea);

    // Portada
    gsap.timeline({ defaults: { duration: 0.8, ease: 'power3.out' } })
      .from('.portada h1', { y: 30, opacity: 0 })
      .from('.portada__bajada, .portada .acciones', { y: 20, opacity: 0, stagger: 0.12 }, '-=0.5')
      .from('.retrato', { scale: 0.85, rotation: -8, opacity: 0, duration: 1.1 }, 0.15)
      .from('.titulos li', { y: 12, opacity: 0, stagger: 0.1 }, '-=0.6');

    gsap.to('.retrato', {
      yPercent: 12,
      ease: 'none',
      scrollTrigger: { trigger: '.portada', start: 'top top', end: 'bottom top', scrub: true },
    });

    // Sobre mí
    revelar('.historia h2', { x: -50 });
    revelar('.historia__texto p');
    revelar('.pilares li', { y: 30, scale: 0.85 });

    // Servicios
    revelar('#servicios .encabezado > *');
    revelar('.indice li', { x: -30 });
    ScrollTrigger.create({
      trigger: '.servicios',
      start: 'top 80%',
      once: true,
      onEnter: () => abrirArea(document.querySelector('.area:not([hidden])')),
    });

    // Trayectoria y colaboradores
    revelar('#trayectoria .encabezado > *');
    revelar('.empresas li, .empresas__mas');
    revelar('#colaboradores .encabezado > *');
    revelar('.aliados li', { y: 50, scale: 0.94 });

    // Agenda y contacto
    revelar('.agenda > div:first-child > h2, .agenda > div:first-child > p');
    revelar('.pasos li', { x: -30 });
    revelar('.agenda > div:last-child', { y: 50 });
    revelar('.contacto h2, .contacto dl > div, .contacto .acciones', { x: -30 });
    revelar('.contacto > div:last-child', { scale: 0.92 });

    return () => document.removeEventListener('area-abierta', alCambiarArea);
  });

  // Línea de avance: acompaña el desplazamiento, así que se muestra siempre
  const avance = document.createElement('div');
  avance.className = 'avance';
  avance.setAttribute('aria-hidden', 'true');
  document.body.append(avance);
  gsap.to(avance, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  // Sombra en la cabecera cuando la página ya bajó
  ScrollTrigger.create({
    start: 10,
    end: 'max',
    toggleClass: { targets: '.cabecera', className: 'cabecera--bajada' },
  });
}
