import type { TranslationKey } from "./en";

const ptBR: Record<TranslationKey, string> = {
  // Metadata
  "app.title": "Gerador de Playlists Spotify",
  "app.description":
    "Pesquise artistas, escolha seus favoritos e gere playlists diretamente na sua conta Spotify.",

  // Home page
  "home.heading": "Gerador de Playlists Spotify",
  "home.subtitle":
    "Pesquise seus artistas favoritos e crie uma playlist personalizada diretamente na sua conta Spotify.",
  "home.login": "Entrar com Spotify",

  // Steps
  "steps.select": "Selecionar",
  "steps.preview": "Prévia & Criar",

  // Create page
  "create.heading": "Crie sua playlist no Spotify",
  "create.subtitle": "Selecione artistas e crie sua playlist",

  // Step 1
  "step1.title": "Busque e selecione artistas",
  "step1.next": "Próximo",
  "step1.playlistName": "Nome da Playlist",
  "step1.playlistNamePlaceholder": "Digite um nome ou deixe para gerar automaticamente",
  "step1.duration": "Duração",

  // Step 2
  "step2.title": "Prévia & Criar",
  "step2.back": "Voltar",
  "step2.createButton": "Criar Playlist",
  "step2.creating": "Criando...",
  "step2.success": "Playlist criada com sucesso!",
  "step2.openSpotify": "Abrir no Spotify",
  "step2.createAnother": "Criar outra playlist",

  // Artist search
  "search.placeholder": "Busque artistas...",
  "search.ariaLabel": "Busque artistas",
  "search.noResults": 'Nenhum artista encontrado para "{query}"',
  "search.ok": "OK",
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

  // Logout
  "logout": "Sair",

  // Language switcher
  "language.label": "Idioma",
  "language.en": "English",
  "language.ptBR": "Português",
};

export default ptBR;
