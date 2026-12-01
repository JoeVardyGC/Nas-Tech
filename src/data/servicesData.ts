import { Product } from '@/types';

export type GamePlatformCategory =
  | 'PS Games'
  | 'Xbox Games'
  | 'PC Games'
  | 'Mobile Phone Games'
  | 'Console Classics';

export interface GameSystemRequirements {
  os: string;
  storage: string;
  ram: string;
  gpuOrProcessor: string;
  additionalNotes?: string;
}

export interface InstallableGame {
  id: string;
  title: string;
  platformCategory: GamePlatformCategory;
  platforms: string[];
  category: string; // for compatibility with Navbar: 'Action' | 'Sports' | 'RPG / Adventure' | 'Racing' | 'Shooter' | 'Simulation'
  installPriceGHS: number;
  originalPriceGHS?: number;
  sizeGB: number;
  coverImage: string;
  rating: number;
  badge?: string;
  details: string;
  systemRequirements: GameSystemRequirements;
}

const RAW_INSTALLABLE_GAMES: InstallableGame[] = [
  // -------------------------------------------------------------
  // PS GAMES (PlayStation 5 & PS4)
  // -------------------------------------------------------------
  {
    id: 'game-spiderman-2',
    title: "Marvel's Spider-Man 2",
    platformCategory: 'PS Games',
    platforms: ['PS5'],
    category: 'Action',
    installPriceGHS: 60,
    originalPriceGHS: 80,
    sizeGB: 86,
    coverImage: '/assets/hero/spiderman_card_art.jpg',
    rating: 4.9,
    badge: 'Top PS5 Pick',
    details: "Play as Peter Parker and Miles Morales swinging through an expanded Marvel's New York. Features fast-switching between heroes, Symbiote abilities, Kraven the Hunter, and Venom boss encounters.",
    systemRequirements: {
      os: 'PS5 System Software 8.0+',
      storage: '86 GB Ultra-Fast Internal SSD',
      ram: '16 GB GDDR6 Unified Memory',
      gpuOrProcessor: 'Custom AMD RDNA 2 GPU (10.3 TFLOPS) / Zen 2 8-Core CPU',
      additionalNotes: 'DualSense Wireless Controller with Haptic Feedback & Adaptive Triggers recommended',
    },
  },
  {
    id: 'game-god-of-war-ragnarok',
    title: 'God of War: Ragnarök',
    platformCategory: 'PS Games',
    platforms: ['PS5', 'PS4'],
    category: 'RPG / Adventure',
    installPriceGHS: 60,
    originalPriceGHS: 75,
    sizeGB: 84,
    coverImage: '',
    rating: 5.0,
    badge: 'Masterpiece',
    details: 'Join Kratos and Atreus on a mythic journey for answers before Ragnarök arrives. Journey through nine realms with dynamic Leviathan axe combat, Blades of Chaos, and all-new runic attacks.',
    systemRequirements: {
      os: 'PS5 / PS4 System Firmware 9.0+',
      storage: '84 GB Free Storage (SSD or Internal HDD)',
      ram: '8 GB (PS4) / 16 GB (PS5) System Memory',
      gpuOrProcessor: 'PlayStation 4 / PlayStation 5 APU',
      additionalNotes: 'Full DualSense haptics and DualShock 4 vibration supported',
    },
  },
  {
    id: 'game-ghost-of-tsushima',
    title: "Ghost of Tsushima: Director's Cut",
    platformCategory: 'PS Games',
    platforms: ['PS5', 'PS4'],
    category: 'Action',
    installPriceGHS: 55,
    originalPriceGHS: 70,
    sizeGB: 60,
    coverImage: '/assets/hero/ghost_tsushima_card_art.jpg',
    rating: 4.9,
    badge: 'Director Edition',
    details: "Forge a new path as Jin Sakai and wage an unconventional war for Tsushima's freedom. Includes the complete Iki Island expansion and Legends online co-op mode.",
    systemRequirements: {
      os: 'PlayStation 4 / PlayStation 5 System OS',
      storage: '60 GB Free Storage Space',
      ram: '8 GB / 16 GB Console Memory',
      gpuOrProcessor: 'PS4 Pro Enhanced / PS5 Dynamic 4K 60FPS',
      additionalNotes: 'Full Japanese lip-sync and 3D Audio enabled',
    },
  },
  {
    id: 'game-gran-turismo-7',
    title: 'Gran Turismo 7 (Real Driving Simulator)',
    platformCategory: 'PS Games',
    platforms: ['PS5', 'PS4'],
    category: 'Racing',
    installPriceGHS: 55,
    originalPriceGHS: 75,
    sizeGB: 110,
    coverImage: '',
    rating: 4.8,
    details: 'Over 400 cars modeled to exacting detail across 90 track layouts in dynamic weather. Complete with GT Simulation Campaign, tuning shop, and ultra-realistic driving physics.',
    systemRequirements: {
      os: 'PS5 OS / PS4 System Software 9.50+',
      storage: '110 GB Free SSD / HDD Space',
      ram: '16 GB High-Bandwidth Memory',
      gpuOrProcessor: 'PS5 Ray-Tracing Mode / 60FPS Fidelity',
      additionalNotes: 'Compatible with DualSense adaptive triggers and Logitech racing steering wheels',
    },
  },
  {
    id: 'game-last-of-us-remastered',
    title: 'The Last of Us Part I & Part II Remastered',
    platformCategory: 'PS Games',
    platforms: ['PS5'],
    category: 'Action',
    installPriceGHS: 60,
    originalPriceGHS: 80,
    sizeGB: 79,
    coverImage: '',
    rating: 5.0,
    badge: 'Award Winner',
    details: 'Experience the emotional storytelling and unforgettable characters of Joel and Ellie. Features modernized gameplay mechanics, improved controls, and expanded accessibility options.',
    systemRequirements: {
      os: 'PS5 OS 7.0+',
      storage: '79 GB Internal SSD Storage',
      ram: '16 GB Unified System Memory',
      gpuOrProcessor: 'Custom AMD RDNA 2 with Tempest 3D Audio',
      additionalNotes: 'Target 60FPS in Performance Mode or Native 4K in Fidelity Mode',
    },
  },
  {
    id: 'game-fc25-ps',
    title: 'EA Sports FC 25 (PS Edition)',
    platformCategory: 'PS Games',
    platforms: ['PS5', 'PS4'],
    category: 'Sports',
    installPriceGHS: 60,
    originalPriceGHS: 75,
    sizeGB: 52,
    coverImage: '/assets/hero/fc25_cover.jpg',
    rating: 4.8,
    badge: 'Latest Squads',
    details: 'Featuring HyperMotionV and FC IQ tactical foundations. Includes latest 2024/2025 summer transfer updates, UEFA Champions League, Rush 5v5 mode, and updated Black Stars kit options.',
    systemRequirements: {
      os: 'PS5 / PS4 Latest System Firmware',
      storage: '52 GB Free Drive Space',
      ram: '8 GB - 16 GB Console RAM',
      gpuOrProcessor: 'PlayStation Native Hardware',
      additionalNotes: 'Supports 1 to 4 local players on couch play',
    },
  },

  // -------------------------------------------------------------
  // XBOX GAMES (Xbox Series X|S & Xbox One)
  // -------------------------------------------------------------
  {
    id: 'game-forza-horizon-5',
    title: 'Forza Horizon 5: Premium Edition',
    platformCategory: 'Xbox Games',
    platforms: ['Xbox Series X|S', 'Xbox One'],
    category: 'Racing',
    installPriceGHS: 55,
    originalPriceGHS: 70,
    sizeGB: 110,
    coverImage: '',
    rating: 4.9,
    badge: 'Hot Wheels & Rally',
    details: "Lead breathtaking expeditions across the vibrant and ever-evolving open world landscapes of Mexico in hundreds of the world's greatest cars. Includes Hot Wheels and Rally Adventure DLCs.",
    systemRequirements: {
      os: 'Xbox OS (Series X|S or Xbox One)',
      storage: '110 GB High-Speed Storage',
      ram: '10 GB (Series S) / 16 GB (Series X)',
      gpuOrProcessor: 'Optimized for Xbox Series X|S (4K 60FPS)',
      additionalNotes: 'Xbox Wireless Controller supported with impulse trigger haptics',
    },
  },
  {
    id: 'game-halo-infinite',
    title: 'Halo Infinite (Campaign + Multiplayer)',
    platformCategory: 'Xbox Games',
    platforms: ['Xbox Series X|S', 'Xbox One'],
    category: 'Shooter',
    installPriceGHS: 50,
    originalPriceGHS: 65,
    sizeGB: 68,
    coverImage: '',
    rating: 4.7,
    details: 'Step inside the armor of humanity’s greatest hero, the Master Chief, and explore Zeta Halo. Features an open campaign world with Grappleshot mobility and free-to-play arena multiplayer.',
    systemRequirements: {
      os: 'Xbox Series X|S or Xbox One Family',
      storage: '68 GB Free Space',
      ram: '12 GB Unified Xbox Architecture',
      gpuOrProcessor: 'Xbox Velocity Architecture / 120Hz Target',
      additionalNotes: 'HDR10 and Dolby Vision Gaming ready',
    },
  },
  {
    id: 'game-starfield',
    title: 'Starfield (Shattered Space Edition)',
    platformCategory: 'Xbox Games',
    platforms: ['Xbox Series X|S'],
    category: 'RPG / Adventure',
    installPriceGHS: 60,
    originalPriceGHS: 80,
    sizeGB: 125,
    coverImage: '',
    rating: 4.6,
    details: 'Bethesda Game Studios vast space RPG spanning over 1,000 planets. Build custom starships, recruit crew members, mine alien resources, and unravel the greatest mystery of humanity.',
    systemRequirements: {
      os: 'Xbox Series X|S Operating System',
      storage: '125 GB Fast Internal NVMe SSD',
      ram: '16 GB High-Speed GDDR6',
      gpuOrProcessor: 'Custom AMD Zen 2 CPU & RDNA 2 GPU',
      additionalNotes: 'Requires internal SSD or official Seagate Storage Expansion Card',
    },
  },
  {
    id: 'game-gears-5',
    title: 'Gears 5: Game of the Year Edition',
    platformCategory: 'Xbox Games',
    platforms: ['Xbox Series X|S', 'Xbox One'],
    category: 'Shooter',
    installPriceGHS: 45,
    originalPriceGHS: 60,
    sizeGB: 70,
    coverImage: '',
    rating: 4.8,
    details: 'With all-out war descending, Kait Diaz breaks away to uncover her connection to the enemy. Features 3-player co-op campaign, Escape mode, Versus 60FPS/120FPS, and Hivebusters expansion.',
    systemRequirements: {
      os: 'Xbox Series X|S / Xbox One',
      storage: '70 GB Free Storage Space',
      ram: '8 GB - 16 GB Console RAM',
      gpuOrProcessor: 'Xbox Optimized (Up to 4K Ultra HD)',
      additionalNotes: 'Split-screen co-op fully supported',
    },
  },
  {
    id: 'game-ms-flight-sim',
    title: 'Microsoft Flight Simulator (40th Anniversary)',
    platformCategory: 'Xbox Games',
    platforms: ['Xbox Series X|S'],
    category: 'Simulation',
    installPriceGHS: 65,
    originalPriceGHS: 85,
    sizeGB: 130,
    coverImage: '',
    rating: 4.9,
    details: 'Test your piloting skills against real-time atmospheric simulation, live weather, and true-to-life aerodynamics in aircraft ranging from light planes to wide-body commercial jets.',
    systemRequirements: {
      os: 'Xbox Series X|S System Software',
      storage: '130 GB Free Internal NVMe SSD',
      ram: '16 GB GDDR6',
      gpuOrProcessor: 'DirectX Ray-Tracing / Photogrammetry Engine',
      additionalNotes: 'Fast offline world cache pre-installed for offline flying',
    },
  },

  // -------------------------------------------------------------
  // PC GAMES (Windows Gaming Laptops & PCs)
  // -------------------------------------------------------------
  {
    id: 'game-gta-v-pc',
    title: 'Grand Theft Auto V: Enhanced (FiveM Ready)',
    platformCategory: 'PC Games',
    platforms: ['PC / Laptop'],
    category: 'Action',
    installPriceGHS: 50,
    originalPriceGHS: 70,
    sizeGB: 95,
    coverImage: '/assets/hero/gtav_cover.jpg',
    rating: 5.0,
    badge: 'FiveM Ready',
    details: 'The benchmark open-world crime thriller in Los Santos. Pre-loaded with latest updates, optimized graphics profiles for Intel/AMD/NVIDIA laptops, and pre-configured for FiveM roleplay.',
    systemRequirements: {
      os: 'Windows 10 / Windows 11 64-bit',
      storage: '95 GB SSD or Fast HDD Space',
      ram: '8 GB (16 GB Recommended for FiveM RP)',
      gpuOrProcessor: 'Intel Core i5-6600 / AMD Ryzen 5 + NVIDIA GTX 1060 / AMD RX 580',
      additionalNotes: 'DirectX 11 / 12 compatible audio and video',
    },
  },
  {
    id: 'game-cyberpunk-pc',
    title: 'Cyberpunk 2077: Phantom Liberty 2.1',
    platformCategory: 'PC Games',
    platforms: ['PC / Laptop'],
    category: 'RPG / Adventure',
    installPriceGHS: 55,
    originalPriceGHS: 75,
    sizeGB: 75,
    coverImage: '',
    rating: 4.9,
    badge: 'Patch 2.1 + DLC',
    details: 'An open-world, action-adventure RPG set in the megalopolis of Night City. Features revamped cyberware skill trees, vehicle combat, police chases, and the high-stakes spy thriller Phantom Liberty.',
    systemRequirements: {
      os: 'Windows 10 / 11 64-bit',
      storage: '75 GB SSD (Solid State Drive Mandatory)',
      ram: '16 GB Dual-Channel RAM',
      gpuOrProcessor: 'Intel Core i7-6700 / Ryzen 5 3600 + NVIDIA RTX 2060 (6GB) / Radeon RX 5700 XT',
      additionalNotes: 'DLSS 3.5 / FSR 3 frame generation enabled',
    },
  },
  {
    id: 'game-fc-25-pc',
    title: 'EA Sports FC 25 (PC / Laptop Edition)',
    platformCategory: 'PC Games',
    platforms: ['PC / Laptop'],
    category: 'Sports',
    installPriceGHS: 60,
    originalPriceGHS: 80,
    sizeGB: 48,
    coverImage: '/assets/hero/fc25_cover.jpg',
    rating: 4.8,
    badge: 'Latest Transfers',
    details: "The world's game on PC. Fully unlocked with 2024/2025 roster transfers, Career Mode enhancements, controller plug-and-play support for Xbox/PS controllers, and ultra-wide monitor scaling.",
    systemRequirements: {
      os: 'Windows 10 / 11 64-bit',
      storage: '50 GB SSD or Fast HDD',
      ram: '8 GB Minimum (12 GB Recommended)',
      gpuOrProcessor: 'Intel Core i5-6600K / Ryzen 5 1600 + GTX 1050 Ti / Radeon RX 570',
      additionalNotes: 'Compatible with Xbox One / PS4 / PS5 gamepads natively',
    },
  },
  {
    id: 'game-cod-mw3-pc',
    title: 'Call of Duty: Modern Warfare III (PC Edition)',
    platformCategory: 'PC Games',
    platforms: ['PC / Laptop'],
    category: 'Shooter',
    installPriceGHS: 70,
    originalPriceGHS: 90,
    sizeGB: 135,
    coverImage: '',
    rating: 4.7,
    details: 'Captain Price and Task Force 141 face off against the ultimate threat: Vladimir Makarov. Includes Open Combat Missions, modern tactical arsenal, and optimized graphics presets for high FPS.',
    systemRequirements: {
      os: 'Windows 10 / 11 64-bit with latest updates',
      storage: '135 GB SSD Space',
      ram: '16 GB High-Speed RAM',
      gpuOrProcessor: 'Intel Core i5-9600K / Ryzen 5 3600 + NVIDIA RTX 3060 / Radeon RX 6600 XT',
      additionalNotes: 'Supports NVIDIA Reflex low latency and DLSS 3',
    },
  },
  {
    id: 'game-rdr2-pc',
    title: 'Red Dead Redemption 2: Ultimate Edition',
    platformCategory: 'PC Games',
    platforms: ['PC / Laptop'],
    category: 'RPG / Adventure',
    installPriceGHS: 55,
    originalPriceGHS: 75,
    sizeGB: 120,
    coverImage: '',
    rating: 5.0,
    badge: 'Legendary Story',
    details: 'America, 1899. The end of the Wild West era has begun. Arthur Morgan and the Van der Linde gang must rob, steal and fight their way across the rugged heartland of America to survive.',
    systemRequirements: {
      os: 'Windows 10 / 11 64-bit',
      storage: '120 GB Storage Space',
      ram: '12 GB RAM',
      gpuOrProcessor: 'Intel Core i7-4770K / Ryzen 5 1500X + NVIDIA GTX 1060 (6GB) / AMD Radeon RX 480',
      additionalNotes: 'Vulkan API / DirectX 12 graphics engine',
    },
  },
  {
    id: 'game-wukong-pc',
    title: 'Black Myth: Wukong (Full Offline Benchmark Edition)',
    platformCategory: 'PC Games',
    platforms: ['PC / Laptop'],
    category: 'Action',
    installPriceGHS: 65,
    originalPriceGHS: 85,
    sizeGB: 130,
    coverImage: '',
    rating: 4.9,
    badge: 'Ray-Tracing Ready',
    details: 'Rooted in Chinese mythology and based on Journey to the West. As the Destined One, master staff techniques, transformations, spells, and battle legendary mythical adversaries.',
    systemRequirements: {
      os: 'Windows 10 / 11 64-bit',
      storage: '130 GB SSD (NVMe Preferred)',
      ram: '16 GB DDR4/DDR5',
      gpuOrProcessor: 'Intel Core i7-9700 / Ryzen 5 5500 + NVIDIA RTX 2060 / AMD RX 5700 XT',
      additionalNotes: 'Unreal Engine 5 full Lumen lighting',
    },
  },
  {
    id: 'game-witcher-3-pc',
    title: 'The Witcher 3: Wild Hunt Next-Gen Complete',
    platformCategory: 'PC Games',
    platforms: ['PC / Laptop'],
    category: 'RPG / Adventure',
    installPriceGHS: 45,
    originalPriceGHS: 60,
    sizeGB: 60,
    coverImage: '',
    rating: 5.0,
    details: 'Includes Hearts of Stone and Blood and Wine expansions, integrated Netflix series DLC, 4K textures, photorealistic ray tracing, and quality of life combat upgrades.',
    systemRequirements: {
      os: 'Windows 10 / 11 64-bit',
      storage: '60 GB Free Space',
      ram: '16 GB RAM',
      gpuOrProcessor: 'Intel Core i5-7400 + GTX 1070 / Radeon RX 480',
      additionalNotes: 'DirectX 12 mode with DLSS / FSR 2.1',
    },
  },

  // -------------------------------------------------------------
  // MOBILE PHONE GAMES (Android & iOS)
  // -------------------------------------------------------------
  {
    id: 'game-codm-mobile',
    title: 'Call of Duty: Mobile (Ultra HD 120FPS Texture Pack)',
    platformCategory: 'Mobile Phone Games',
    platforms: ['Android', 'iOS'],
    category: 'Shooter',
    installPriceGHS: 30,
    originalPriceGHS: 45,
    sizeGB: 18,
    coverImage: '',
    rating: 4.8,
    badge: 'High-Res Assets',
    details: 'Pre-loaded with all high-definition operator textures, weapon skins, Battle Royale map cache, and Zombies mode data. Avoids 15GB+ in-app downloads over cellular data.',
    systemRequirements: {
      os: 'Android 9.0+ / iOS 14.0+',
      storage: '20 GB Free Internal Device Storage',
      ram: '4 GB RAM (6 GB+ for 120FPS mode)',
      gpuOrProcessor: 'Snapdragon 720G / Apple A12 Bionic or higher',
      additionalNotes: 'Supports external Bluetooth gamepads (PS4/PS5/Xbox)',
    },
  },
  {
    id: 'game-efootball-mobile',
    title: 'eFootball 2025 Mobile (Unlocked HD Clubs & Data)',
    platformCategory: 'Mobile Phone Games',
    platforms: ['Android', 'iOS'],
    category: 'Sports',
    installPriceGHS: 30,
    originalPriceGHS: 45,
    sizeGB: 8,
    coverImage: '',
    rating: 4.7,
    badge: 'Complete Patch',
    details: 'Console-level tactile football on mobile with Unreal Engine touch controls. Pre-loaded with latest team rosters, authentic stadium audio, and 60FPS high graphic unlock.',
    systemRequirements: {
      os: 'Android 8.0+ / iOS 13+',
      storage: '10 GB Free Storage Space',
      ram: '4 GB+ RAM',
      gpuOrProcessor: 'Snapdragon 680 / MediaTek Helio G85 or better',
      additionalNotes: 'Touch controls with configurable floating virtual sticks',
    },
  },
  {
    id: 'game-genshin-mobile',
    title: 'Genshin Impact Mobile (Full 32GB World Cache)',
    platformCategory: 'Mobile Phone Games',
    platforms: ['Android', 'iOS'],
    category: 'RPG / Adventure',
    installPriceGHS: 35,
    originalPriceGHS: 50,
    sizeGB: 32,
    coverImage: '',
    rating: 4.9,
    badge: 'Zero Mobile Data',
    details: 'Massive open-world action RPG across Teyvat. Pre-installed with all seven regions (Fontaine, Natlan, Sumeru), voice-over audio packs, and shader caches to bypass 30GB cellular downloads.',
    systemRequirements: {
      os: 'Android 10+ / iOS 15+',
      storage: '35 GB Free Internal Storage',
      ram: '6 GB RAM Minimum (8 GB Recommended)',
      gpuOrProcessor: 'Snapdragon 870 / Dimensity 8100 / Apple A14 Bionic or newer',
      additionalNotes: 'High thermal throttling headroom advised',
    },
  },
  {
    id: 'game-gta-sa-mobile',
    title: 'Grand Theft Auto: San Andreas (The Definitive Edition Mobile)',
    platformCategory: 'Mobile Phone Games',
    platforms: ['Android', 'iOS'],
    category: 'Action',
    installPriceGHS: 30,
    originalPriceGHS: 45,
    sizeGB: 12,
    coverImage: '',
    rating: 4.8,
    details: 'The iconic classic rebuilt for mobile with high-resolution lighting, enhanced character models, refined classic weapon wheel, and gyro aiming support.',
    systemRequirements: {
      os: 'Android 11+ / iOS 16+',
      storage: '14 GB Free Internal Memory',
      ram: '4 GB RAM',
      gpuOrProcessor: 'Qualcomm Snapdragon 7-series / Apple A13+',
      additionalNotes: 'Native physical gamepad support',
    },
  },
  {
    id: 'game-pubg-mobile',
    title: 'PUBG Mobile (Ultra HD 90FPS Asset Pack)',
    platformCategory: 'Mobile Phone Games',
    platforms: ['Android', 'iOS'],
    category: 'Shooter',
    installPriceGHS: 30,
    originalPriceGHS: 45,
    sizeGB: 15,
    coverImage: '',
    rating: 4.7,
    details: 'Battle Royale 100-player tactical combat. Pre-installed with Erangel, Miramar, Sanhok HD resource packs, weapon sound enhancements, and 90FPS smooth profile.',
    systemRequirements: {
      os: 'Android 10+ / iOS 14+',
      storage: '16 GB Free Storage',
      ram: '4 GB - 8 GB RAM',
      gpuOrProcessor: 'Adreno 618+ / Mali-G76+ / Apple A12+',
      additionalNotes: 'Gyroscope aiming calibrated',
    },
  },

  // -------------------------------------------------------------
  // CONSOLE CLASSICS (PS3, Xbox 360 & Retro)
  // -------------------------------------------------------------
  {
    id: 'game-gow-3-classic',
    title: 'God of War III Remastered',
    platformCategory: 'Console Classics',
    platforms: ['PS3', 'PS4'],
    category: 'Action',
    installPriceGHS: 35,
    originalPriceGHS: 50,
    sizeGB: 42,
    coverImage: '',
    rating: 5.0,
    badge: 'Classic Masterpiece',
    details: 'Kratos climbs Mount Olympus to unleash pure Spartan carnage upon Zeus and the Olympian gods. 1080p 60FPS visceral hack-and-slash action with all original DLC costumes.',
    systemRequirements: {
      os: 'PS4 / PS3 System Software',
      storage: '42 GB Internal HDD or SSD',
      ram: 'PlayStation Hardware Architecture',
      gpuOrProcessor: 'Cell Broadband Engine (PS3) / PS4 APU',
      additionalNotes: 'DualShock 3 / DualShock 4 Controller',
    },
  },
  {
    id: 'game-gta-sa-classic',
    title: 'Grand Theft Auto: San Andreas (Original Classic)',
    platformCategory: 'Console Classics',
    platforms: ['PS3', 'Xbox 360', 'PC'],
    category: 'Action',
    installPriceGHS: 25,
    originalPriceGHS: 40,
    sizeGB: 4.5,
    coverImage: '',
    rating: 5.0,
    badge: 'Retro Legend',
    details: 'Follow CJ through Los Santos, San Fierro, and Las Venturas in 1992. Uncensored classic soundtrack with West Coast hip-hop, turf wars, gym training, and driving schools.',
    systemRequirements: {
      os: 'PS3 / Xbox 360 / Windows XP/7/10/11',
      storage: '5 GB Free Space',
      ram: '512 MB Console / 2 GB PC RAM',
      gpuOrProcessor: 'Any standard console or modern integrated graphics',
      additionalNotes: 'Original cheat codes fully supported',
    },
  },
  {
    id: 'game-nfs-most-wanted-2005',
    title: 'Need for Speed: Most Wanted (Black Edition - 2005)',
    platformCategory: 'Console Classics',
    platforms: ['PS3', 'Xbox 360', 'PC'],
    category: 'Racing',
    installPriceGHS: 25,
    originalPriceGHS: 40,
    sizeGB: 3.5,
    coverImage: '',
    rating: 5.0,
    badge: 'Blacklist #1',
    details: 'The undisputed king of street racing. Outrun Rockport Police Department in heat level 5 pursuits, climb the 15 Blacklist rivals, and win back your custom BMW M3 GTR.',
    systemRequirements: {
      os: 'PS3 / Xbox 360 / Windows 7/10/11 (Widescreen Patch)',
      storage: '4 GB Free Drive Space',
      ram: '1 GB - 2 GB RAM',
      gpuOrProcessor: 'Legacy Direct3D 9.0c / Modern Intel UHD Graphics',
      additionalNotes: 'Pre-patched with 1080p/4K 60FPS widescreen fix',
    },
  },
  {
    id: 'game-rdr-1-classic',
    title: 'Red Dead Redemption (Original + Undead Nightmare)',
    platformCategory: 'Console Classics',
    platforms: ['PS3', 'Xbox 360'],
    category: 'RPG / Adventure',
    installPriceGHS: 35,
    originalPriceGHS: 50,
    sizeGB: 10,
    coverImage: '',
    rating: 4.9,
    details: "John Marston's iconic frontier western saga across New Austin and Nuevo Paraíso. Includes the full zombie horror expansion Undead Nightmare with mythic horses.",
    systemRequirements: {
      os: 'PS3 (HEN / CFW) or Xbox 360 (RGH / JTAG / Retail)',
      storage: '10 GB Free Console Storage',
      ram: '512 MB System Memory',
      gpuOrProcessor: 'Xenos / RSX Reality Synthesizer',
      additionalNotes: 'Controller vibration and Dead Eye aiming supported',
    },
  },
  {
    id: 'game-pes-2013-classic',
    title: 'PES 2013 / eFootball Season 2024 Patch (PS3 / PC)',
    platformCategory: 'Console Classics',
    platforms: ['PS3', 'PC'],
    category: 'Sports',
    installPriceGHS: 30,
    originalPriceGHS: 45,
    sizeGB: 12,
    coverImage: '',
    rating: 5.0,
    badge: 'Fan Favorite',
    details: 'The most beloved Pro Evolution Soccer engine of all time, completely modernized with the latest 2024/2025 squads, modern kits, HD boot packs, and UEFA Champions League scoreboards.',
    systemRequirements: {
      os: 'PS3 (All models) or Windows PC',
      storage: '12 GB Free Storage',
      ram: 'Standard PS3 Memory / 2 GB PC',
      gpuOrProcessor: 'PS3 GPU / PC Dual-Core',
      additionalNotes: 'Master League with updated wonderkids pre-loaded',
    },
  },
  {
    id: 'game-mortal-kombat-komplete',
    title: 'Mortal Kombat: Komplete Edition',
    platformCategory: 'Console Classics',
    platforms: ['PS3', 'Xbox 360', 'PC'],
    category: 'Action',
    installPriceGHS: 30,
    originalPriceGHS: 45,
    sizeGB: 15,
    coverImage: '',
    rating: 4.8,
    details: 'The definitive 2.5D tournament fighter that rebooted the franchise. Includes all DLC warriors: Skarlet, Kenshi, Rain, and the nightmare icon Freddy Krueger with X-Ray moves.',
    systemRequirements: {
      os: 'PS3 / Xbox 360 / Windows 7/10/11',
      storage: '15 GB Storage',
      ram: '2 GB - 4 GB RAM',
      gpuOrProcessor: 'DirectX 9 / 10 / 11 graphics',
      additionalNotes: 'Supports 2-player arcade stick and controller multiplayer',
    },
  },
];

/** Helper function to convert an InstallableGame into a cart Product */
// -------------------------------------------------------------
// Generated title covers
// Games without real cover art get a clean, branded SVG cover
// (platform colours + game title) instead of an unrelated stock photo.
// To use real art, set `coverImage` to a file in /public, e.g.
// '/assets/games/game-god-of-war-ragnarok.jpg'.
// -------------------------------------------------------------
const COVER_PALETTES: Record<GamePlatformCategory, [string, string, string]> = {
  'PS Games': ['#0b1f4d', '#0070d1', 'PLAYSTATION'],
  'Xbox Games': ['#06260f', '#107c10', 'XBOX'],
  'PC Games': ['#1e1033', '#7c3aed', 'PC / LAPTOP'],
  'Mobile Phone Games': ['#2a0a1f', '#db2777', 'MOBILE'],
  'Console Classics': ['#2b1605', '#d97706', 'CLASSIC'],
};

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

function wrapTitle(title: string, maxChars: number, maxLines: number): string[] {
  // Drop parenthetical edition notes so the main name gets the space.
  const main = title.replace(/\s*\(.*?\)\s*/g, ' ').trim();
  const words = main.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = kept[maxLines - 1].replace(/\s*\S*$/, '') + '…';
    return kept;
  }
  return lines;
}

export function generatedGameCover(game: Pick<InstallableGame, 'title' | 'platformCategory'>): string {
  const [bg, accent, label] = COVER_PALETTES[game.platformCategory];
  const lines = wrapTitle(game.title, 16, 3);
  const fontSize = lines.length >= 3 ? 50 : 58;
  const lineHeight = fontSize * 1.12;
  const startY = 250 - ((lines.length - 1) * lineHeight) / 2 + fontSize * 0.35;
  const text = lines
    .map((l, i) => `<tspan x="60" y="${(startY + i * lineHeight).toFixed(0)}">${escapeXml(l)}</tspan>`)
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
<defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="${accent}"/></linearGradient>
<pattern id="p" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.6" fill="#fff" fill-opacity="0.07"/></pattern>
</defs>
<rect width="800" height="500" fill="url(#g)"/>
<rect width="800" height="500" fill="url(#p)"/>
<circle cx="690" cy="90" r="190" fill="#fff" fill-opacity="0.06"/>
<circle cx="740" cy="430" r="120" fill="#fff" fill-opacity="0.05"/>
<text x="60" y="${(startY - lineHeight * 0.95).toFixed(0)}" font-family="Montserrat, Arial, sans-serif" font-size="20" font-weight="700" letter-spacing="5" fill="#fff" fill-opacity="0.75">${label}</text>
<text font-family="Montserrat, Arial, sans-serif" font-size="${fontSize}" font-weight="900" fill="#fff">${text}</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const INSTALLABLE_GAMES: InstallableGame[] = RAW_INSTALLABLE_GAMES.map((game) => ({
  ...game,
  coverImage: game.coverImage || generatedGameCover(game),
}));

export function gameToProduct(game: InstallableGame): Product {
  return {
    id: `game-install-${game.id}`,
    name: `${game.title} (In-Shop Install)`,
    category: 'discs',
    brand: game.platformCategory,
    condition: 'Brand New',
    priceGHS: game.installPriceGHS,
    originalPriceGHS: game.originalPriceGHS,
    rating: game.rating,
    reviewsCount: 42,
    inStock: true,
    stockCount: 99,
    badge: game.badge || 'Digital Install',
    swapEligible: false,
    image: game.coverImage,
    gallery: [game.coverImage],
    kind: 'game_install',
    installMeta: {
      platformCategory: game.platformCategory,
      sizeGB: game.sizeGB,
      requirements: [
        game.systemRequirements.os,
        game.systemRequirements.ram,
        game.systemRequirements.storage,
        game.systemRequirements.gpuOrProcessor,
      ],
    },
    specs: {
      storage: game.systemRequirements.storage,
      ram: game.systemRequirements.ram,
      processor: game.systemRequirements.gpuOrProcessor,
      compatibility: game.platforms.join(', '),
      edition: game.platformCategory,
    },
    description: `Digital Game Installation for ${game.platforms.join(', ')}. Requirements: ${game.systemRequirements.os}, ${game.systemRequirements.ram} RAM, ${game.systemRequirements.storage} Storage. ${game.details}`,
  };
}

export interface RepairServiceItem {
  id: string;
  deviceType: 'Xbox Console' | 'PlayStation Console' | 'Gaming Laptop' | 'Business Laptop';
  issueTitle: string;
  symptoms: string;
  turnaroundTime: string;
  estimatedPriceGHS: number;
  partsUsed: string;
  warrantyPeriod: string;
}

export const REPAIR_SERVICES: RepairServiceItem[] = [
  {
    id: 'rep-xbox-hdmi',
    deviceType: 'Xbox Console',
    issueTitle: 'Xbox Series X / One HDMI Port Replacement',
    symptoms: 'No signal on TV, black screen, wobbly HDMI port, bent internal pins',
    turnaroundTime: '2 - 4 Hours',
    estimatedPriceGHS: 450,
    partsUsed: 'OEM High-Temp Solid Pin HDMI 2.1 Connector',
    warrantyPeriod: '90 Days Shop Warranty',
  },
  {
    id: 'rep-ps5-overheat',
    deviceType: 'PlayStation Console',
    issueTitle: 'PS5 Liquid Metal Clean & Thermal Overhaul',
    symptoms: 'Console shuts off after 15 mins of gaming, loud fan, beep warning',
    turnaroundTime: '3 Hours',
    estimatedPriceGHS: 350,
    partsUsed: 'High-purity Liquid Metal + APU foam dam replacement',
    warrantyPeriod: '60 Days Warranty',
  },
  {
    id: 'rep-laptop-screen',
    deviceType: 'Gaming Laptop',
    issueTitle: '144Hz / 165Hz IPS Laptop Screen Replacement',
    symptoms: 'Cracked LCD, vertical lines, flickering panel, black screen',
    turnaroundTime: 'Same Day (2 - 5 Hours)',
    estimatedPriceGHS: 1250,
    partsUsed: 'Brand New 15.6" / 16" 144Hz IPS OEM Display Panel',
    warrantyPeriod: '90 Days Warranty',
  },
  {
    id: 'rep-laptop-troubleshoot',
    deviceType: 'Business Laptop',
    issueTitle: 'Laptop Troubleshooting, Clean Windows 11 & Thermal Repasting',
    symptoms: 'Extremely slow, BSOD crashes, malware, overheating keyboard',
    turnaroundTime: '2 Hours',
    estimatedPriceGHS: 200,
    partsUsed: 'Arctic MX-4 Thermal Paste + Full OS Diagnostic',
    warrantyPeriod: '30 Days Software Guarantee',
  },
  {
    id: 'rep-controller-drift',
    deviceType: 'PlayStation Console',
    issueTitle: 'DualSense / Xbox Analog Stick Drift Fix (Hall Effect Upgrade)',
    symptoms: 'Character walks on their own, jittery aim, camera spins',
    turnaroundTime: '1 Hour',
    estimatedPriceGHS: 150,
    partsUsed: 'Anti-Drift Magnetic Hall Effect Sensor Analog Module',
    warrantyPeriod: '90 Days Warranty',
  },
];

export interface RepairTicketLookup {
  ticketCode: string;
  customerName: string;
  device: string;
  issue: string;
  currentStage: 'Intake Registered' | 'Diagnostics Complete' | 'Parts Installed & Soldering' | 'Thermal & Benchmarking Test' | 'Ready for Pickup';
  stageIndex: number; // 1 to 5
  estimatedCompletion: string;
  assignedTechnician: string;
  totalCostGHS: number;
  partsConsumed: string[];
}

export const SAMPLE_TICKETS: Record<string, RepairTicketLookup> = {
  'NT-REP-1048': {
    ticketCode: 'NT-REP-1048',
    customerName: 'Kweku A.',
    device: 'Xbox Series X 1TB',
    issue: 'HDMI Port bent (No display output on Samsung TV)',
    currentStage: 'Thermal & Benchmarking Test',
    stageIndex: 4,
    estimatedCompletion: 'Today by 5:30 PM',
    assignedTechnician: 'Master Solder Tech (Nas Tech Lab)',
    totalCostGHS: 450,
    partsConsumed: ['OEM Xbox Series X HDMI 2.1 Gold Connector', 'Lead-Free Solder Alloy'],
  },
  'NT-REP-2091': {
    ticketCode: 'NT-REP-2091',
    customerName: 'Emmanuel O.',
    device: 'ASUS TUF Gaming A15',
    issue: 'Overheating shutoff under Call of Duty + 512GB SSD Upgrade to 1TB',
    currentStage: 'Ready for Pickup',
    stageIndex: 5,
    estimatedCompletion: 'Ready for Pickup Right Now',
    assignedTechnician: 'Hardware & OS Specialist',
    totalCostGHS: 1050,
    partsConsumed: ['Kingston NV2 1TB PCIe 4.0 SSD', 'Noctua NT-H2 Thermal Compound'],
  },
};
