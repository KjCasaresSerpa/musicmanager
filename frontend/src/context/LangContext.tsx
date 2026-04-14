import { createContext, useContext, useState, useEffect } from 'react';

type Lang = 'es' | 'en';

interface LangContextType {
  lang: Lang;
  toggleLang: () => void;
  t: (key: string) => string;
}

const translations = {
  es: {
    // Nav
    'nav.dashboard': 'Dashboard',
    'nav.artists': 'Artistas',
    'nav.albums': 'Álbumes',
    'nav.songs': 'Canciones',
    'nav.users': 'Usuarios',
    'nav.logout': 'Salir',
    // Dashboard
    'dashboard.welcome': 'Bienvenido',
    'dashboard.subtitle': 'Resumen de tu sistema musical',
    'dashboard.songs': 'Canciones',
    'dashboard.artists': 'Artistas',
    'dashboard.albums': 'Álbumes',
    'dashboard.users': 'Usuarios',
    'dashboard.plays': 'Reproducciones',
    'dashboard.explicit': 'Explícitas',
    'dashboard.topSongs': 'Top Canciones',
    'dashboard.byPlays': 'Por reproducciones',
    'dashboard.genres': 'Géneros',
    'dashboard.genresDist': 'Distribución de canciones',
    'dashboard.albumsByYear': 'Álbumes por año',
    'dashboard.historical': 'Lanzamientos históricos',
    // Artists
    'artists.title': 'Artistas',
    'artists.new': 'Nuevo Artista',
    'artists.search': 'Buscar artistas...',
    'artists.empty': 'No hay artistas registrados',
    'artists.filterAll': 'Todos',
    'artists.albums': 'álbumes',
    'artists.since': 'Desde',
    'artists.edit': 'Editar',
    'artists.delete': 'Eliminar',
    'artists.name': 'Nombre',
    'artists.genre': 'Género',
    'artists.country': 'País',
    'artists.year': 'Año',
    'artists.bio': 'Biografía',
    'artists.save': 'Guardar Cambios',
    'artists.create': 'Crear Artista',
    'artists.imageUrl': 'URL de imagen',
    // Albums
    'albums.title': 'Álbumes',
    'albums.new': 'Nuevo Álbum',
    'albums.search': 'Buscar álbumes...',
    'albums.empty': 'No hay álbumes registrados',
    'albums.artist': 'Artista',
    'albums.year': 'Año',
    'albums.songs': 'canciones',
    'albums.description': 'Descripción',
    'albums.coverUrl': 'URL de portada',
    'albums.save': 'Guardar Cambios',
    'albums.create': 'Crear Álbum',
    // Songs
    'songs.title': 'Canciones',
    'songs.new': 'Nueva Canción',
    'songs.search': 'Buscar canciones...',
    'songs.empty': 'No hay canciones registradas',
    'songs.artist': 'Artista',
    'songs.album': 'Álbum',
    'songs.genre': 'Género',
    'songs.duration': 'Duración',
    'songs.plays': 'Plays',
    'songs.explicit': 'Explícita',
    'songs.save': 'Guardar Cambios',
    'songs.create': 'Crear Canción',
    'songs.noAlbum': 'Sin álbum',
    'songs.trackNumber': 'Número de pista',
    'songs.durationSeconds': 'Duración (segundos)',
    // Common
    'common.edit': 'Editar',
    'common.delete': 'Eliminar',
    'common.cancel': 'Cancelar',
    'common.save': 'Guardar',
    'common.create': 'Crear',
    'common.search': 'Buscar',
    'common.loading': 'Cargando...',
    'common.noData': 'Sin datos',
    'common.confirm': '¿Estás seguro?',
    'common.back': '← Dashboard',
  },
  en: {
    // Nav
    'nav.dashboard': 'Dashboard',
    'nav.artists': 'Artists',
    'nav.albums': 'Albums',
    'nav.songs': 'Songs',
    'nav.users': 'Users',
    'nav.logout': 'Logout',
    // Dashboard
    'dashboard.welcome': 'Welcome',
    'dashboard.subtitle': 'Your music system overview',
    'dashboard.songs': 'Songs',
    'dashboard.artists': 'Artists',
    'dashboard.albums': 'Albums',
    'dashboard.users': 'Users',
    'dashboard.plays': 'Plays',
    'dashboard.explicit': 'Explicit',
    'dashboard.topSongs': 'Top Songs',
    'dashboard.byPlays': 'By plays',
    'dashboard.genres': 'Genres',
    'dashboard.genresDist': 'Song distribution',
    'dashboard.albumsByYear': 'Albums by year',
    'dashboard.historical': 'Historical releases',
    // Artists
    'artists.title': 'Artists',
    'artists.new': 'New Artist',
    'artists.search': 'Search artists...',
    'artists.empty': 'No artists registered',
    'artists.filterAll': 'All',
    'artists.albums': 'albums',
    'artists.since': 'Since',
    'artists.edit': 'Edit',
    'artists.delete': 'Delete',
    'artists.name': 'Name',
    'artists.genre': 'Genre',
    'artists.country': 'Country',
    'artists.year': 'Year',
    'artists.bio': 'Biography',
    'artists.save': 'Save Changes',
    'artists.create': 'Create Artist',
    'artists.imageUrl': 'Image URL',
    // Albums
    'albums.title': 'Albums',
    'albums.new': 'New Album',
    'albums.search': 'Search albums...',
    'albums.empty': 'No albums registered',
    'albums.artist': 'Artist',
    'albums.year': 'Year',
    'albums.songs': 'songs',
    'albums.description': 'Description',
    'albums.coverUrl': 'Cover URL',
    'albums.save': 'Save Changes',
    'albums.create': 'Create Album',
    // Songs
    'songs.title': 'Songs',
    'songs.new': 'New Song',
    'songs.search': 'Search songs...',
    'songs.empty': 'No songs registered',
    'songs.artist': 'Artist',
    'songs.album': 'Album',
    'songs.genre': 'Genre',
    'songs.duration': 'Duration',
    'songs.plays': 'Plays',
    'songs.explicit': 'Explicit',
    'songs.save': 'Save Changes',
    'songs.create': 'Create Song',
    'songs.noAlbum': 'No album',
    'songs.trackNumber': 'Track number',
    'songs.durationSeconds': 'Duration (seconds)',
    // Common
    'common.edit': 'Edit',
    'common.delete': 'Delete',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.create': 'Create',
    'common.search': 'Search',
    'common.loading': 'Loading...',
    'common.noData': 'No data',
    'common.confirm': 'Are you sure?',
    'common.back': '← Dashboard',
  },
};

const LangContext = createContext<LangContextType | null>(null);

export const LangProvider = ({ children }: { children: React.ReactNode }) => {
  const [lang, setLang] = useState<Lang>('es');

  useEffect(() => {
    const saved = localStorage.getItem('lang') as Lang;
    if (saved) setLang(saved);
  }, []);

  const toggleLang = () => {
    const next = lang === 'es' ? 'en' : 'es';
    setLang(next);
    localStorage.setItem('lang', next);
  };

  const t = (key: string): string => {
    return (translations[lang] as any)[key] || key;
  };

  return (
    <LangContext.Provider value={{ lang, toggleLang, t }}>
      {children}
    </LangContext.Provider>
  );
};

export const useLang = () => {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang debe usarse dentro de LangProvider');
  return ctx;
};