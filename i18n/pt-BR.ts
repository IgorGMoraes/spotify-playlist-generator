import type { TranslationKey } from "./en";

const ptBR: Record<TranslationKey, string> = {
  // Metadata
  "app.title": "Gerador de Playlists Spotify",
  "app.description":
    "Pesquise artistas, escolha seus favoritos e gere playlists diretamente na sua conta Spotify.",

  // Home page
  "home.heading": "Gerador de Playlists Spotify",
  "home.subtitle":
    "Pesquise seus artistas favoritos, escolha as melhores músicas e crie uma playlist personalizada diretamente na sua conta Spotify.",
  "home.login": "Entrar com Spotify",

  // Steps
  "steps.artists": "Artistas",
  "steps.configure": "Configurar",
  "steps.preview": "Prévia",
  "steps.create": "Criar",

  // Create page
  "create.heading": "Monte Sua Playlist",
  "create.subtitle": "Siga os passos para criar a playlist perfeita",

  // Step 1
  "step1.title": "Buscar e Selecionar Artistas",
  "step1.next": "Próximo: Configurar",

  // Step 2
  "step2.title": "Configure Sua Playlist",
  "step2.back": "Voltar",
  "step2.next": "Próximo: Prévia",
  "step2.playlistName": "Nome da Playlist",
  "step2.playlistNamePlaceholder": "Digite um nome ou deixe para gerar automaticamente",
  "step2.duration": "Duração Desejada",
  "step2.tracksPerArtist": "Músicas por Artista: {count}",

  // Step 3
  "step3.title": "Prévia das Músicas",
  "step3.back": "Voltar",
  "step3.next": "Próximo: Criar",

  // Step 4
  "step4.title": "Criar Playlist",
  "step4.confirm": 'Pronto para criar "{name}" com {count} músicas?',
  "step4.confirmFallback": 'Pronto para criar "sua playlist" com {count} músicas?',
  "step4.creating": "Criando...",
  "step4.createButton": "Criar Playlist no Spotify",
  "step4.success": "Playlist criada com sucesso!",
  "step4.openSpotify": "Abrir no Spotify",
  "step4.createAnother": "Criar outra playlist",
  "step4.backToPreview": "Voltar à prévia",

  // Artist search
  "search.placeholder": "Buscar artistas...",
  "search.ariaLabel": "Buscar artistas",
  "search.noResults": 'Nenhum artista encontrado para "{query}"',
  "search.error": "Falha ao buscar artistas. Tente novamente.",

  // Selected artists
  "selected.title": "Artistas Selecionados ({count})",
  "selected.remove": "Remover {name}",

  // Artist card
  "artist.noGenres": "Sem gêneros",

  // Track list
  "tracks.summary": "{count} músicas · {duration}",
  "tracks.empty":
    "Nenhuma música carregada ainda. Volte e selecione artistas para ver suas melhores músicas.",
  "tracks.remove": "Remover {name}",

  // Toast messages
  "toast.playlistCreated": "Playlist criada com sucesso!",
  "toast.tracksFailed": "Falha ao carregar músicas. Tente novamente.",
  "toast.createFailed": "Falha ao criar playlist. Tente novamente.",

  // Playlist name generation
  "playlist.defaultName": "Minha Playlist Mix",

  // Duration options
  "duration.15min": "15 min",
  "duration.30min": "30 min",
  "duration.1h": "1h",
  "duration.1h30": "1h30",
  "duration.2h": "2h",

  // Language switcher
  "language.label": "Idioma",
  "language.en": "English",
  "language.ptBR": "Português",
};

export default ptBR;
