export type MediaType = 'video' | 'image';

export interface ShowcaseItem {
  id: string;
  mediaType: MediaType;
  title: string;
  subtitle: string;
  category: 'Performance' | 'Family Mobility' | 'Expedition' | 'Cinematic Short';
  year: string;
  durationOrSpec: string;
  views?: string;
  description: string;
  youtubeId?: string;
  posterImage: string;
  accentTone: string;
  cameraSpec: string;
}

export interface VfxGradePreset {
  id: 'cinema-amber' | 'noir-silver' | 'golden-horizon' | 'studio-raw';
  label: string;
  description: string;
  filterCss: string;
}

export interface VfxSettings {
  gradeId: VfxGradePreset['id'];
  filmGrain: boolean;
  anamorphicFlare: boolean;
  cinemaScope: boolean;
  ambientParticles: boolean;
  particleMode: 'embers' | 'wind-tunnel' | 'dust-motes';
}

export interface CareerMilestone {
  period: string;
  role: string;
  summary: string;
}

export const CHANNEL_INFO = {
  companyName: 'Rahesh Creations',
  fullCompanyName: 'Rahesh Creations Company',
  creatorName: 'Rahesh',
  yearsExperience: 14,
  channelHandle: '@yexoria',
  channelDisplayName: 'RG — Dream It. Create It.',
  channelUrl: 'https://youtube.com/@yexoria?si=PtaWfmdga00BA4KT',
  directorPortrait: '/src/assets/images/director_rahesh_portrait_1796884609497.jpg',
};

export const GENERATED_STILLS = {
  maserati: '/src/assets/images/hero_maserati_concept_1796884609108.jpg',
  veltron: '/src/assets/images/concept_peugeot_veltron_1796884607302.jpg',
  famio: '/src/assets/images/concept_hyundai_famio_1796884607466.jpg',
  avento: '/src/assets/images/concept_citroen_avento_1796884608896.jpg',
  travon: '/src/assets/images/concept_tata_travon_1796884611816.jpg',
};

/**
 * Curated YouTube concept films directly from https://youtube.com/@yexoria
 * Played sequentially one by one on the full-screen Hero cinema stage.
 */
export const HERO_VIDEO_SEQUENCE: ShowcaseItem[] = [
  {
    id: 'maserati-levante-gt',
    mediaType: 'video',
    title: 'Maserati Levante GT',
    subtitle: 'Supercar SUV Concept Model',
    category: 'Performance',
    year: '2026',
    durationOrSpec: '4K Cinema Reel',
    views: '37 views',
    description:
      'A bold reimagination of Italian luxury and aggressive grand-touring proportion—sculpted with liquid gunmetal surfacing and studio tungsten reflection choreography.',
    youtubeId: 'iv4C3DZGyEU',
    posterImage: GENERATED_STILLS.maserati,
    accentTone: '#E5A93B',
    cameraSpec: 'Anamorphic 50mm · 24fps',
  },
  {
    id: 'peugeot-veltron',
    mediaType: 'video',
    title: 'Peugeot Veltron',
    subtitle: 'Future of Performance Concept',
    category: 'Performance',
    year: '2026',
    durationOrSpec: '4K Cinema Reel',
    views: '161 views',
    description:
      'Aggressive aerodynamic silhouette, brushed satin titanium panels, and razor-thin amber light signatures engineered for high-altitude dusk cinematography.',
    youtubeId: 'YKqqqJhubyQ',
    posterImage: GENERATED_STILLS.veltron,
    accentTone: '#D49A3A',
    cameraSpec: 'Anamorphic 35mm · 24fps',
  },
  {
    id: 'hyundai-famio',
    mediaType: 'video',
    title: 'Hyundai Famio',
    subtitle: 'Futuristic Family Concept Model',
    category: 'Family Mobility',
    year: '2026',
    durationOrSpec: 'Featured Channel Hit',
    views: '2.5K+ views',
    description:
      'Most-watched channel concept on @yexoria—combining architectural glass canopies, warm ambient cabin illumination, and next-generation urban serenity.',
    youtubeId: 'IgauzwsC1Sc',
    posterImage: GENERATED_STILLS.famio,
    accentTone: '#E5A93B',
    cameraSpec: 'Wide Prime 28mm · 24fps',
  },
  {
    id: 'citroen-avento',
    mediaType: 'video',
    title: 'Citroën Avento',
    subtitle: 'European Future Mobility Concept',
    category: 'Family Mobility',
    year: '2026',
    durationOrSpec: '4K Cinema Reel',
    views: '873 views',
    description:
      'Sculptural liquid silver surfacing and a floating panoramic roof crafted around European touring comfort, coastal golden-hour reflections, and quiet electric poise.',
    youtubeId: 'gjyjE1OYhzo',
    posterImage: GENERATED_STILLS.avento,
    accentTone: '#E8B34F',
    cameraSpec: 'Telephoto 85mm · 24fps',
  },
  {
    id: 'tata-travon',
    mediaType: 'video',
    title: 'Tata Travon',
    subtitle: '16-Seater Expedition Van Concept',
    category: 'Expedition',
    year: '2026',
    durationOrSpec: '4K Cinema Reel',
    views: '94 views',
    description:
      'A 16-seater luxury touring expedition platform built for highland journeys—pairing basalt matte armor, bronze detailing, and panoramic horizon glass.',
    youtubeId: '9OlIFmFl14c',
    posterImage: GENERATED_STILLS.travon,
    accentTone: '#C89242',
    cameraSpec: 'Aerial 40mm · 24fps',
  },
  {
    id: 'honda-nexora-u',
    mediaType: 'video',
    title: 'Honda Nexora U',
    subtitle: '5-Seater Microvan EV / Hybrid Concept',
    category: 'Family Mobility',
    year: '2026',
    durationOrSpec: 'Latest Release',
    views: '33 views',
    description:
      'Compact urban intelligence meets futuristic EV/hybrid versatility—visualized from exterior studio sweeps through tactile interior lighting stories.',
    youtubeId: '1fYyUOYtUss',
    posterImage: GENERATED_STILLS.avento,
    accentTone: '#E5A93B',
    cameraSpec: 'Cinema Prime 35mm · 24fps',
  },
];

/**
 * Full sequential showcase mixing @yexoria YouTube films and bespoke high-resolution
 * concept frames so visitors can watch images and videos play one by one.
 */
export const SEQUENTIAL_ARCHIVE: ShowcaseItem[] = [
  HERO_VIDEO_SEQUENCE[0],
  {
    id: 'still-maserati-studio',
    mediaType: 'image',
    title: 'Levante GT — Obsidian Studio Keyframe',
    subtitle: 'Lighting & Surface Study 01',
    category: 'Performance',
    year: '2026',
    durationOrSpec: '8K Still Frame',
    description:
      'High-contrast wet-slate reflection study exploring liquid gunmetal clearcoat response under a single linear tungsten cinema softbox.',
    posterImage: GENERATED_STILLS.maserati,
    accentTone: '#E5A93B',
    cameraSpec: '65mm Digital · f/2.0',
  },
  HERO_VIDEO_SEQUENCE[1],
  {
    id: 'still-veltron-alpine',
    mediaType: 'image',
    title: 'Veltron — Alpine Viaduct Twilight',
    subtitle: 'Atmospheric VFX Plate 02',
    category: 'Performance',
    year: '2026',
    durationOrSpec: '8K Still Frame',
    description:
      'Blue-hour elevation plate balancing cold mountain mist against warm amber light-blade reflections trailing across rain-slicked concrete.',
    posterImage: GENERATED_STILLS.veltron,
    accentTone: '#D49A3A',
    cameraSpec: '35mm Anamorphic · f/2.8',
  },
  HERO_VIDEO_SEQUENCE[2],
  {
    id: 'still-famio-pavilion',
    mediaType: 'image',
    title: 'Famio — Brutalist Gallery Dusk',
    subtitle: 'Architectural Context Frame 03',
    category: 'Family Mobility',
    year: '2026',
    durationOrSpec: '8K Still Frame',
    description:
      'Monolithic concrete architecture contrasted with an illuminated lounge cabin—demonstrating how vehicle silhouettes converse with urban space.',
    posterImage: GENERATED_STILLS.famio,
    accentTone: '#E5A93B',
    cameraSpec: '28mm Prime · f/1.8',
  },
  {
    id: 'hyundai-vany',
    mediaType: 'video',
    title: 'Hyundai Vany',
    subtitle: 'Next-Generation Family MPV Concept',
    category: 'Family Mobility',
    year: '2026',
    durationOrSpec: '4K Cinema Reel',
    views: '400 views',
    description:
      'Bold MPV stance crafted for spacious comfort, crisp ambient lighting signatures, and refined family-first road presence.',
    youtubeId: '6s32_I8dHAA',
    posterImage: GENERATED_STILLS.famio,
    accentTone: '#E5A93B',
    cameraSpec: 'Cinema 40mm · 24fps',
  },
  HERO_VIDEO_SEQUENCE[3],
  {
    id: 'still-avento-coastal',
    mediaType: 'image',
    title: 'Avento — Golden Hour Viaduct',
    subtitle: 'Natural Sun & Rim Study 04',
    category: 'Family Mobility',
    year: '2026',
    durationOrSpec: '8K Still Frame',
    description:
      'Mediterranean coastal bridge pass capturing low-angle sun flares, metallic body highlights, and dynamic motion realism.',
    posterImage: GENERATED_STILLS.avento,
    accentTone: '#E8B34F',
    cameraSpec: '50mm Prime · f/2.2',
  },
  {
    id: 'renault-nesto',
    mediaType: 'video',
    title: 'Renault Nesto',
    subtitle: 'Best-in-Segment MPV Concept Model',
    category: 'Family Mobility',
    year: '2026',
    durationOrSpec: '4K Cinema Reel',
    views: '378 views',
    description:
      'An independent design exploration reinterpreting French automotive elegance with confident horizontal lighting and sculptural surfacing.',
    youtubeId: 'cfkFNR4UUho',
    posterImage: GENERATED_STILLS.avento,
    accentTone: '#E5A93B',
    cameraSpec: 'Anamorphic 50mm · 24fps',
  },
  HERO_VIDEO_SEQUENCE[4],
  {
    id: 'still-travon-ridge',
    mediaType: 'image',
    title: 'Travon — Highland Sunrise Expedition',
    subtitle: 'Volumetric Atmosphere Plate 05',
    category: 'Expedition',
    year: '2026',
    durationOrSpec: '8K Still Frame',
    description:
      'Dawn break above alpine clouds highlighting matte basalt panels, bronze expedition trim, and long-range adventure presence.',
    posterImage: GENERATED_STILLS.travon,
    accentTone: '#C89242',
    cameraSpec: '35mm Wide · f/4.0',
  },
  HERO_VIDEO_SEQUENCE[5],
  {
    id: 'jai-hanuman',
    mediaType: 'video',
    title: 'Jai Hanuman',
    subtitle: 'Cinematic Visual Tribute Short',
    category: 'Cinematic Short',
    year: '2026',
    durationOrSpec: 'Visual Effects Short',
    views: '11 views',
    description:
      'A devotional cinematic visual short from the @yexoria channel demonstrating atmospheric lighting, mythical scale, and dramatic color storytelling.',
    youtubeId: 'bwF4L9VY3GY',
    posterImage: GENERATED_STILLS.travon,
    accentTone: '#E5A93B',
    cameraSpec: 'Vertical Cinema · 24fps',
  },
];

export const VFX_GRADES: VfxGradePreset[] = [
  {
    id: 'cinema-amber',
    label: 'Anamorphic Amber',
    description: 'Warm tungsten highlights with deep cool obsidian shadows.',
    filterCss: 'contrast(1.08) saturate(1.06) sepia(0.08)',
  },
  {
    id: 'noir-silver',
    label: 'Noir Silver Halide',
    description: 'High-contrast monochrome film stock inspired by 35mm cinema prints.',
    filterCss: 'grayscale(0.92) contrast(1.22) brightness(0.98)',
  },
  {
    id: 'golden-horizon',
    label: 'Golden Hour LUT',
    description: 'Sun-drenched automotive commercial warmth and soft midtones.',
    filterCss: 'contrast(1.05) saturate(1.22) sepia(0.16) brightness(1.02)',
  },
  {
    id: 'studio-raw',
    label: 'Raw Studio Neutral',
    description: 'Uncorrected neutral calibration straight from the render pipeline.',
    filterCss: 'none',
  },
];

export const RAHESH_TIMELINE: CareerMilestone[] = [
  {
    period: '2012 – 2015',
    role: 'Visual Effects & Compositing Foundations',
    summary:
      'Began his craft in commercial post-production, mastering match-moving, multi-pass CGI compositing, and editorial color grading across regional and broadcast campaigns.',
  },
  {
    period: '2016 – 2019',
    role: 'Lead Automotive CGI & Motion Direction',
    summary:
      'Specialized in photorealistic vehicle surfacing, studio softbox lighting simulation, and high-speed virtual camera choreography for concept launches.',
  },
  {
    period: '2020 – 2023',
    role: 'Real-Time 3D & Interactive VR Pipelines',
    summary:
      'Expanded Rahesh Creations into real-time WebGL and VR spatial showrooms, enabling design teams and audiences to inspect unreleased concepts in 360° scale.',
  },
  {
    period: '2024 – 2026',
    role: 'Founder & Director — Rahesh Creations & @yexoria',
    summary:
      'Launched RG — Dream It. Create It. (@yexoria), uniting 14 years of cinematic VFX expertise with AI-accelerated concept prototyping to unveil original mobility visions.',
  },
];

export const STUDIO_METRICS = [
  { value: '14 Years', label: 'Industry Experience in Film, VFX & Visualization' },
  { value: '9+', label: 'Original Concept Reels Published on @yexoria' },
  { value: '4K / 360°', label: 'Cinema, Stereoscopic VR & Real-Time Pipelines' },
  { value: 'End-to-End', label: 'From Exterior Concepting to Final Color Grade' },
];
