// Pegar aquí los enlaces, entre las comillas
const ENLACES = {
  // Google Calendar > Agenda de citas > Compartir. Para verla dentro de la página,
  // usar el enlace largo (empieza con https://calendar.google.com/calendar/appointments/)
  agenda: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ0dtZthbvqQL0O2xK8UjAId-VbKN4bxa5yVWgymq8kQpx3lmCCan1p_8r3nmhj-kiGttBT-Zhc7',
  linkedin: '',
  instagram: '',
};

// Redes: sin enlace, el logo se ve pero no se puede tocar
document.querySelectorAll('[data-red]').forEach((a) => {
  const url = ENLACES[a.dataset.red];
  if (url) a.href = url;
});

// Agenda en línea
if (ENLACES.agenda) {
  const calendario = document.getElementById('calendario');
  if (ENLACES.agenda.startsWith('https://calendar.google.com/calendar/appointments/')) {
    const marco = document.createElement('iframe');
    const url = new URL(ENLACES.agenda);
    url.searchParams.set('gv', 'true');
    marco.src = url.href;
    marco.title = 'Agenda de consultas';
    calendario.replaceChildren(marco);
    calendario.classList.add('calendario--activo');

    // Alternativa por si el navegador no muestra el calendario insertado
    const aparte = document.createElement('a');
    aparte.href = ENLACES.agenda;
    aparte.target = '_blank';
    aparte.rel = 'noopener';
    aparte.className = 'calendario__aparte';
    aparte.textContent = 'Abrir la agenda en otra pestaña';
    calendario.after(aparte);
  } else {
    // Los enlaces cortos no se pueden insertar: se abren en otra pestaña
    const enlace = calendario.querySelector('a');
    enlace.href = ENLACES.agenda;
    enlace.textContent = 'Elegir día y horario';
    calendario.querySelector('p').textContent = 'La agenda se abre en Google Calendar.';
  }
}

// Servicios en pestañas (sin JavaScript se ven todas las áreas seguidas)
const indice = document.querySelector('.indice');
const pestanas = [...indice.querySelectorAll('a')];
const paneles = pestanas.map((a) => document.querySelector(a.getAttribute('href')));

function elegirArea(elegida) {
  const cambia = paneles[elegida].hidden;
  pestanas.forEach((pestana, i) => {
    const activa = i === elegida;
    pestana.setAttribute('aria-selected', String(activa));
    pestana.tabIndex = activa ? 0 : -1;
    paneles[i].hidden = !activa;
  });
  // Avisa a animaciones.js que se abrió otra área
  if (cambia) document.dispatchEvent(new CustomEvent('area-abierta', { detail: paneles[elegida] }));
}

indice.setAttribute('role', 'tablist');
pestanas.forEach((pestana, i) => {
  pestana.parentElement.setAttribute('role', 'presentation');
  pestana.setAttribute('role', 'tab');
  pestana.setAttribute('aria-controls', paneles[i].id);
  pestana.id = `pestana-${paneles[i].id}`;
  paneles[i].setAttribute('role', 'tabpanel');
  paneles[i].setAttribute('aria-labelledby', pestana.id);

  pestana.addEventListener('click', (e) => {
    e.preventDefault();
    elegirArea(i);
  });

  pestana.addEventListener('keydown', (e) => {
    const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!paso) return;
    e.preventDefault();
    const nueva = (i + paso + pestanas.length) % pestanas.length;
    elegirArea(nueva);
    pestanas[nueva].focus();
  });
});
elegirArea(0);

// Menú desplegable en celulares
const boton = document.querySelector('.menu-boton');
const menu = document.querySelector('.menu');

function abrirMenu(abierto) {
  menu.classList.toggle('abierto', abierto);
  boton.setAttribute('aria-expanded', String(abierto));
}

boton.addEventListener('click', () => abrirMenu(!menu.classList.contains('abierto')));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) abrirMenu(false); });

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('abierto')) {
    abrirMenu(false);
    boton.focus();
  }
});

// Marca en el menú la sección que se está viendo
const enlacesMenu = [...menu.querySelectorAll('a:not(.boton)')];
const observador = new IntersectionObserver((entradas) => {
  entradas.filter((entrada) => entrada.isIntersecting).forEach((entrada) => {
    enlacesMenu.forEach((a) => {
      if (a.hash === `#${entrada.target.id}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main > section').forEach((seccion) => observador.observe(seccion));

// Año del pie de página
document.getElementById('anio').textContent = new Date().getFullYear();
