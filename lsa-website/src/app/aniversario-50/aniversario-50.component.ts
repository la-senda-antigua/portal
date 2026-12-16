import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { AppConfigService } from '../app-config/app-config.service';

export interface Hito {
  anio: string;
  titulo: string;
  texto: string;
  imagen: string;
  /** Color del círculo decorativo detrás de la imagen. */
  tono: 'primario' | 'terciario';
}

/**
 * Página especial por los 50 años de La Senda Antigua.
 * Contenido provisional: textos e imágenes de ejemplo.
 */
@Component({
  selector: 'lsa-aniversario-50',
  templateUrl: './aniversario-50.component.html',
  styleUrl: './aniversario-50.component.scss',
})
export class Aniversario50Component {
  private readonly destroyRef = inject(DestroyRef);
  private readonly appConfig = inject(AppConfigService);

  private readonly resena = viewChild.required<ElementRef<HTMLElement>>('resena');
  private readonly timeline = viewChild.required<ElementRef<HTMLElement>>('timeline');
  private readonly pasos = viewChildren<ElementRef<HTMLElement>>('paso');

  /** Porcentaje (0–100) de la línea de tiempo que ya se recorrió. */
  readonly progreso = signal(0);
  /** Índices de los hitos que ya entraron en pantalla. */
  readonly visibles = signal<ReadonlySet<number>>(new Set());

  // TODO: cifras provisionales.
  readonly cifras = [
    { valor: '50', etiqueta: 'años de historia' },
    { valor: '300+', etiqueta: 'familias' },
    { valor: '12', etiqueta: 'ministerios' },
    { valor: '8', etiqueta: 'países con obra misionera' },
  ];

  // TODO: reemplazar por la historia real de la iglesia.
  readonly hitos: Hito[] = [
    {
      anio: '1976',
      titulo: 'Los primeros pasos',
      texto:
        'Texto provisional. Un pequeño grupo de familias comienza a reunirse en una casa para orar y estudiar la Palabra.',
      imagen: 'assets/images/pastors.jpeg',
      tono: 'primario',
    },
    {
      anio: '1986',
      titulo: 'Un lugar propio',
      texto:
        'Texto provisional. La congregación crece y se construye el primer templo con el esfuerzo de todos.',
      imagen: 'assets/images/pastor_preaching_sepia.jpeg',
      tono: 'terciario',
    },
    {
      anio: '1996',
      titulo: 'Alabanza y música',
      texto:
        'Texto provisional. Nace el coro y la música se vuelve parte central de cada servicio.',
      imagen: 'assets/images/choir.jpeg',
      tono: 'primario',
    },
    {
      anio: '2006',
      titulo: 'Más allá de nuestras fronteras',
      texto:
        'Texto provisional. Comienzan los viajes misioneros y se abren nuevas obras en otras ciudades.',
      imagen: 'assets/images/missions.jpg',
      tono: 'terciario',
    },
    {
      anio: '2016',
      titulo: 'Una nueva generación',
      texto:
        'Texto provisional. Se fortalecen los ministerios de niños y jóvenes, y la escuela en casa.',
      imagen: 'assets/images/kids.webp',
      tono: 'primario',
    },
    {
      anio: '2026',
      titulo: '50 años de fidelidad',
      texto:
        'Texto provisional. Celebramos medio siglo andando en las sendas antiguas, con la mirada puesta en lo que viene.',
      imagen: 'assets/images/thankyou.jpg',
      tono: 'terciario',
    },
  ];

  constructor() {
    // Esta página no viene de la configuración remota: así la barra de
    // navegación usa sus valores por defecto (texto claro sobre la foto)
    // y no hereda los de la página anterior.
    this.appConfig.currentPageName.set('aniversario-50');

    afterNextRender(() => {
      this.observarPasos();
      this.escucharScroll();
    });
  }

  irAResena(): void {
    this.resena().nativeElement.scrollIntoView({ behavior: 'smooth' });
  }

  estaVisible(indice: number): boolean {
    return this.visibles().has(indice);
  }

  private observarPasos(): void {
    const observer = new IntersectionObserver(
      (entradas) => {
        const nuevos = new Set(this.visibles());
        for (const entrada of entradas) {
          if (entrada.isIntersecting) {
            nuevos.add(Number((entrada.target as HTMLElement).dataset['indice']));
            observer.unobserve(entrada.target);
          }
        }
        this.visibles.set(nuevos);
      },
      { rootMargin: '0px 0px -20% 0px', threshold: 0.2 }
    );
    this.pasos().forEach((paso) => observer.observe(paso.nativeElement));
    this.destroyRef.onDestroy(() => observer.disconnect());
  }

  private escucharScroll(): void {
    let pendiente = false;
    const actualizar = () => {
      pendiente = false;
      const caja = this.timeline().nativeElement.getBoundingClientRect();
      // La línea se llena según el centro de la pantalla avanza por la sección.
      const recorrido = window.innerHeight / 2 - caja.top;
      const pct = (recorrido / caja.height) * 100;
      this.progreso.set(Math.min(100, Math.max(0, pct)));
    };
    const alScroll = () => {
      if (!pendiente) {
        pendiente = true;
        requestAnimationFrame(actualizar);
      }
    };
    // El sitio hace scroll dentro de mat-drawer-content, no en window:
    // escuchamos en fase de captura para recibir el scroll de cualquier contenedor.
    const opciones = { capture: true, passive: true };
    document.addEventListener('scroll', alScroll, opciones);
    window.addEventListener('resize', alScroll, { passive: true });
    actualizar();
    this.destroyRef.onDestroy(() => {
      document.removeEventListener('scroll', alScroll, opciones);
      window.removeEventListener('resize', alScroll);
    });
  }
}
