// === 技能数据表 (Gen 3, 火红/叶绿) ===
// 共188个技能, 覆盖第一世代151只宝可梦的升级配招
// 种族值来源: PokeAPI

const MOVES = {
  SweetScent: {
    id: 'SweetScent', name: 'sweet-scent', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  Growth: {
    id: 'Growth', name: 'growth', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  Synthesis: {
    id: 'Synthesis', name: 'synthesis', type: 'Grass', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  SolarBeam: {
    id: 'SolarBeam', name: 'solar-beam', type: 'Grass', category: 'Special',
    power: 120, accuracy: 100, pp: 10, priority: 0, effect: 'two_turn'
  },
  Flamethrower: {
    id: 'Flamethrower', name: 'flamethrower', type: 'Fire', category: 'Special',
    power: 90, accuracy: 100, pp: 15, priority: 0, effect: 'burn_chance:10'
  },
  Slash: {
    id: 'Slash', name: 'slash', type: 'Normal', category: 'Physical',
    power: 70, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  DragonRage: {
    id: 'DragonRage', name: 'dragon-rage', type: 'Dragon', category: 'Special',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  FireSpin: {
    id: 'FireSpin', name: 'fire-spin', type: 'Fire', category: 'Special',
    power: 35, accuracy: 85, pp: 15, priority: 0, effect: 'none'
  },
  WingAttack: {
    id: 'WingAttack', name: 'wing-attack', type: 'Flying', category: 'Physical',
    power: 60, accuracy: 100, pp: 35, priority: 0, effect: 'none'
  },
  Protect: {
    id: 'Protect', name: 'protect', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 4, effect: 'none'
  },
  RainDance: {
    id: 'RainDance', name: 'rain-dance', type: 'Water', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'weather_rain'
  },
  SkullBash: {
    id: 'SkullBash', name: 'skull-bash', type: 'Normal', category: 'Physical',
    power: 130, accuracy: 100, pp: 10, priority: 0, effect: 'two_turn'
  },
  HydroPump: {
    id: 'HydroPump', name: 'hydro-pump', type: 'Water', category: 'Special',
    power: 110, accuracy: 80, pp: 5, priority: 0, effect: 'none'
  },
  Tackle: {
    id: 'Tackle', name: 'tackle', type: 'Normal', category: 'Physical',
    power: 40, accuracy: 100, pp: 35, priority: 0, effect: 'none'
  },
  StringShot: {
    id: 'StringShot', name: 'string-shot', type: 'Bug', category: 'Status',
    power: 0, accuracy: 95, pp: 40, priority: 0, effect: 'none'
  },
  Harden: {
    id: 'Harden', name: 'harden', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 30, priority: 0, effect: 'none'
  },
  Gust: {
    id: 'Gust', name: 'gust', type: 'Flying', category: 'Physical',
    power: 40, accuracy: 100, pp: 35, priority: 0, effect: 'none'
  },
  Psybeam: {
    id: 'Psybeam', name: 'psybeam', type: 'Psychic', category: 'Special',
    power: 65, accuracy: 100, pp: 20, priority: 0, effect: 'confuse'
  },
  Safeguard: {
    id: 'Safeguard', name: 'safeguard', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 25, priority: 0, effect: 'safeguard'
  },
  SilverWind: {
    id: 'SilverWind', name: 'silver-wind', type: 'Bug', category: 'Physical',
    power: 60, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  PoisonSting: {
    id: 'PoisonSting', name: 'poison-sting', type: 'Poison', category: 'Physical',
    power: 15, accuracy: 100, pp: 35, priority: 0, effect: 'poison_chance:10'
  },
  Pursuit: {
    id: 'Pursuit', name: 'pursuit', type: 'Dark', category: 'Special',
    power: 40, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  PinMissile: {
    id: 'PinMissile', name: 'pin-missile', type: 'Bug', category: 'Physical',
    power: 25, accuracy: 95, pp: 20, priority: 0, effect: 'none'
  },
  Agility: {
    id: 'Agility', name: 'agility', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 30, priority: 0, effect: 'none'
  },
  Endeavor: {
    id: 'Endeavor', name: 'endeavor', type: 'Normal', category: 'Physical',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  FeatherDance: {
    id: 'FeatherDance', name: 'feather-dance', type: 'Flying', category: 'Status',
    power: 0, accuracy: 100, pp: 15, priority: 0, effect: 'none'
  },
  MirrorMove: {
    id: 'MirrorMove', name: 'mirror-move', type: 'Flying', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'mirror_move'
  },
  FocusEnergy: {
    id: 'FocusEnergy', name: 'focus-energy', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 30, priority: 0, effect: 'none'
  },
  SuperFang: {
    id: 'SuperFang', name: 'super-fang', type: 'Normal', category: 'Physical',
    power: 0, accuracy: 90, pp: 10, priority: 0, effect: 'none'
  },
  ScaryFace: {
    id: 'ScaryFace', name: 'scary-face', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  AerialAce: {
    id: 'AerialAce', name: 'aerial-ace', type: 'Flying', category: 'Physical',
    power: 60, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  DrillPeck: {
    id: 'DrillPeck', name: 'drill-peck', type: 'Flying', category: 'Physical',
    power: 80, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  Stockpile: {
    id: 'Stockpile', name: 'stockpile', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  SpitUp: {
    id: 'SpitUp', name: 'spit-up', type: 'Normal', category: 'Physical',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  Swallow: {
    id: 'Swallow', name: 'swallow', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  Haze: {
    id: 'Haze', name: 'haze', type: 'Ice', category: 'Status',
    power: 0, accuracy: 100, pp: 30, priority: 0, effect: 'none'
  },
  Thunderbolt: {
    id: 'Thunderbolt', name: 'thunderbolt', type: 'Electric', category: 'Special',
    power: 90, accuracy: 100, pp: 15, priority: 0, effect: 'paralyze_chance:10'
  },
  Thunder: {
    id: 'Thunder', name: 'thunder', type: 'Electric', category: 'Special',
    power: 110, accuracy: 70, pp: 10, priority: 0, effect: 'paralyze_chance:10'
  },
  LightScreen: {
    id: 'LightScreen', name: 'light-screen', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 30, priority: 0, effect: 'none'
  },
  TailWhip: {
    id: 'TailWhip', name: 'tail-whip', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 30, priority: 0, effect: 'none'
  },
  ThunderShock: {
    id: 'ThunderShock', name: 'thunder-shock', type: 'Electric', category: 'Special',
    power: 40, accuracy: 100, pp: 30, priority: 0, effect: 'paralyze_chance:10'
  },
  QuickAttack: {
    id: 'QuickAttack', name: 'quick-attack', type: 'Normal', category: 'Physical',
    power: 40, accuracy: 100, pp: 30, priority: 1, effect: 'none'
  },
  Swift: {
    id: 'Swift', name: 'swift', type: 'Normal', category: 'Physical',
    power: 60, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  FurySwipes: {
    id: 'FurySwipes', name: 'fury-swipes', type: 'Normal', category: 'Physical',
    power: 18, accuracy: 80, pp: 15, priority: 0, effect: 'none'
  },
  SandTomb: {
    id: 'SandTomb', name: 'sand-tomb', type: 'Ground', category: 'Physical',
    power: 35, accuracy: 85, pp: 15, priority: 0, effect: 'none'
  },
  Sandstorm: {
    id: 'Sandstorm', name: 'sandstorm', type: 'Rock', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  HelpingHand: {
    id: 'HelpingHand', name: 'helping-hand', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 5, effect: 'none'
  },
  Flatter: {
    id: 'Flatter', name: 'flatter', type: 'Dark', category: 'Status',
    power: 0, accuracy: 100, pp: 15, priority: 0, effect: 'confuse'
  },
  Crunch: {
    id: 'Crunch', name: 'crunch', type: 'Dark', category: 'Special',
    power: 80, accuracy: 100, pp: 15, priority: 0, effect: 'none'
  },
  BodySlam: {
    id: 'BodySlam', name: 'body-slam', type: 'Normal', category: 'Physical',
    power: 85, accuracy: 100, pp: 15, priority: 0, effect: 'paralyze_chance:10'
  },
  Superpower: {
    id: 'Superpower', name: 'superpower', type: 'Fighting', category: 'Physical',
    power: 120, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  FuryAttack: {
    id: 'FuryAttack', name: 'fury-attack', type: 'Normal', category: 'Physical',
    power: 15, accuracy: 85, pp: 20, priority: 0, effect: 'none'
  },
  HornDrill: {
    id: 'HornDrill', name: 'horn-drill', type: 'Normal', category: 'Physical',
    power: 0, accuracy: 30, pp: 5, priority: 0, effect: 'ohko'
  },
  Peck: {
    id: 'Peck', name: 'peck', type: 'Flying', category: 'Physical',
    power: 35, accuracy: 100, pp: 35, priority: 0, effect: 'none'
  },
  Thrash: {
    id: 'Thrash', name: 'thrash', type: 'Normal', category: 'Physical',
    power: 120, accuracy: 100, pp: 10, priority: 0, effect: 'confuse'
  },
  Megahorn: {
    id: 'Megahorn', name: 'megahorn', type: 'Bug', category: 'Physical',
    power: 120, accuracy: 85, pp: 10, priority: 0, effect: 'none'
  },
  CosmicPower: {
    id: 'CosmicPower', name: 'cosmic-power', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  Moonlight: {
    id: 'Moonlight', name: 'moonlight', type: 'Fairy', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  MeteorMash: {
    id: 'MeteorMash', name: 'meteor-mash', type: 'Steel', category: 'Physical',
    power: 90, accuracy: 90, pp: 10, priority: 0, effect: 'none'
  },
  DoubleSlap: {
    id: 'DoubleSlap', name: 'double-slap', type: 'Normal', category: 'Physical',
    power: 15, accuracy: 85, pp: 10, priority: 0, effect: 'none'
  },
  Sing: {
    id: 'Sing', name: 'sing', type: 'Normal', category: 'Status',
    power: 0, accuracy: 55, pp: 15, priority: 0, effect: 'sleep'
  },
  Minimize: {
    id: 'Minimize', name: 'minimize', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  Metronome: {
    id: 'Metronome', name: 'metronome', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  Grudge: {
    id: 'Grudge', name: 'grudge', type: 'Ghost', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  ConfuseRay: {
    id: 'ConfuseRay', name: 'confuse-ray', type: 'Ghost', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  Mimic: {
    id: 'Mimic', name: 'mimic', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  HyperVoice: {
    id: 'HyperVoice', name: 'hyper-voice', type: 'Normal', category: 'Physical',
    power: 90, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  DoubleEdge: {
    id: 'DoubleEdge', name: 'double-edge', type: 'Normal', category: 'Physical',
    power: 120, accuracy: 100, pp: 15, priority: 0, effect: 'recoil_percent:25'
  },
  Disable: {
    id: 'Disable', name: 'disable', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'disable'
  },
  DefenseCurl: {
    id: 'DefenseCurl', name: 'defense-curl', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 40, priority: 0, effect: 'none'
  },
  AirCutter: {
    id: 'AirCutter', name: 'air-cutter', type: 'Flying', category: 'Physical',
    power: 60, accuracy: 95, pp: 25, priority: 0, effect: 'none'
  },
  MeanLook: {
    id: 'MeanLook', name: 'mean-look', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  PoisonFang: {
    id: 'PoisonFang', name: 'poison-fang', type: 'Poison', category: 'Physical',
    power: 50, accuracy: 100, pp: 15, priority: 0, effect: 'poison_chance:10'
  },
  SleepPowder: {
    id: 'SleepPowder', name: 'sleep-powder', type: 'Grass', category: 'Status',
    power: 0, accuracy: 75, pp: 15, priority: 0, effect: 'sleep'
  },
  Acid: {
    id: 'Acid', name: 'acid', type: 'Poison', category: 'Physical',
    power: 40, accuracy: 100, pp: 30, priority: 0, effect: 'none'
  },
  PetalDance: {
    id: 'PetalDance', name: 'petal-dance', type: 'Grass', category: 'Special',
    power: 120, accuracy: 100, pp: 10, priority: 0, effect: 'confuse'
  },
  MegaDrain: {
    id: 'MegaDrain', name: 'mega-drain', type: 'Grass', category: 'Special',
    power: 40, accuracy: 100, pp: 15, priority: 0, effect: 'weather_rain'
  },
  StunSpore: {
    id: 'StunSpore', name: 'stun-spore', type: 'Grass', category: 'Status',
    power: 0, accuracy: 75, pp: 30, priority: 0, effect: 'none'
  },
  Aromatherapy: {
    id: 'Aromatherapy', name: 'aromatherapy', type: 'Grass', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  GigaDrain: {
    id: 'GigaDrain', name: 'giga-drain', type: 'Grass', category: 'Special',
    power: 75, accuracy: 100, pp: 10, priority: 0, effect: 'weather_rain'
  },
  Psychic: {
    id: 'Psychic', name: 'psychic', type: 'Psychic', category: 'Special',
    power: 90, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  MudSlap: {
    id: 'MudSlap', name: 'mud-slap', type: 'Ground', category: 'Physical',
    power: 20, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  Earthquake: {
    id: 'Earthquake', name: 'earthquake', type: 'Ground', category: 'Physical',
    power: 100, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  Fissure: {
    id: 'Fissure', name: 'fissure', type: 'Ground', category: 'Physical',
    power: 0, accuracy: 30, pp: 5, priority: 0, effect: 'ohko'
  },
  FakeOut: {
    id: 'FakeOut', name: 'fake-out', type: 'Normal', category: 'Physical',
    power: 40, accuracy: 100, pp: 10, priority: 3, effect: 'flinch_chance:30'
  },
  Swagger: {
    id: 'Swagger', name: 'swagger', type: 'Normal', category: 'Status',
    power: 0, accuracy: 85, pp: 15, priority: 0, effect: 'confuse'
  },
  Screech: {
    id: 'Screech', name: 'screech', type: 'Normal', category: 'Status',
    power: 0, accuracy: 85, pp: 40, priority: 0, effect: 'none'
  },
  PsychUp: {
    id: 'PsychUp', name: 'psych-up', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  CrossChop: {
    id: 'CrossChop', name: 'cross-chop', type: 'Fighting', category: 'Physical',
    power: 100, accuracy: 80, pp: 5, priority: 0, effect: 'none'
  },
  FlameWheel: {
    id: 'FlameWheel', name: 'flame-wheel', type: 'Fire', category: 'Special',
    power: 60, accuracy: 100, pp: 25, priority: 0, effect: 'burn_chance:10'
  },
  Roar: {
    id: 'Roar', name: 'roar', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: -6, effect: 'weather_rain'
  },
  Ember: {
    id: 'Ember', name: 'ember', type: 'Fire', category: 'Special',
    power: 40, accuracy: 100, pp: 25, priority: 0, effect: 'burn_chance:10'
  },
  OdorSleuth: {
    id: 'OdorSleuth', name: 'odor-sleuth', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 40, priority: 0, effect: 'none'
  },
  ExtremeSpeed: {
    id: 'ExtremeSpeed', name: 'extreme-speed', type: 'Normal', category: 'Physical',
    power: 80, accuracy: 100, pp: 5, priority: 2, effect: 'none'
  },
  BellyDrum: {
    id: 'BellyDrum', name: 'belly-drum', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  Submission: {
    id: 'Submission', name: 'submission', type: 'Fighting', category: 'Physical',
    power: 80, accuracy: 80, pp: 20, priority: 0, effect: 'recoil_percent:25'
  },
  Hypnosis: {
    id: 'Hypnosis', name: 'hypnosis', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 60, pp: 20, priority: 0, effect: 'sleep'
  },
  MindReader: {
    id: 'MindReader', name: 'mind-reader', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  Teleport: {
    id: 'Teleport', name: 'teleport', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: -6, effect: 'none'
  },
  FutureSight: {
    id: 'FutureSight', name: 'future-sight', type: 'Psychic', category: 'Special',
    power: 120, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  RolePlay: {
    id: 'RolePlay', name: 'role-play', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  Trick: {
    id: 'Trick', name: 'trick', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  CalmMind: {
    id: 'CalmMind', name: 'calm-mind', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  DynamicPunch: {
    id: 'DynamicPunch', name: 'dynamic-punch', type: 'Fighting', category: 'Physical',
    power: 100, accuracy: 50, pp: 5, priority: 0, effect: 'confuse'
  },
  RazorLeaf: {
    id: 'RazorLeaf', name: 'razor-leaf', type: 'Grass', category: 'Special',
    power: 55, accuracy: 95, pp: 25, priority: 0, effect: 'none'
  },
  Slam: {
    id: 'Slam', name: 'slam', type: 'Normal', category: 'Physical',
    power: 80, accuracy: 75, pp: 20, priority: 0, effect: 'none'
  },
  Wrap: {
    id: 'Wrap', name: 'wrap', type: 'Normal', category: 'Physical',
    power: 15, accuracy: 90, pp: 20, priority: 0, effect: 'none'
  },
  Barrier: {
    id: 'Barrier', name: 'barrier', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  RockBlast: {
    id: 'RockBlast', name: 'rock-blast', type: 'Rock', category: 'Physical',
    power: 25, accuracy: 90, pp: 10, priority: 0, effect: 'none'
  },
  Explosion: {
    id: 'Explosion', name: 'explosion', type: 'Normal', category: 'Physical',
    power: 250, accuracy: 100, pp: 5, priority: 0, effect: 'explosion'
  },
  TakeDown: {
    id: 'TakeDown', name: 'take-down', type: 'Normal', category: 'Physical',
    power: 90, accuracy: 85, pp: 20, priority: 0, effect: 'recoil_percent:25'
  },
  Bounce: {
    id: 'Bounce', name: 'bounce', type: 'Flying', category: 'Physical',
    power: 85, accuracy: 85, pp: 5, priority: 0, effect: 'none'
  },
  FireBlast: {
    id: 'FireBlast', name: 'fire-blast', type: 'Fire', category: 'Special',
    power: 110, accuracy: 85, pp: 5, priority: 0, effect: 'burn_chance:10'
  },
  Headbutt: {
    id: 'Headbutt', name: 'headbutt', type: 'Normal', category: 'Physical',
    power: 70, accuracy: 100, pp: 15, priority: 0, effect: 'flinch_chance:30'
  },
  Amnesia: {
    id: 'Amnesia', name: 'amnesia', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  Withdraw: {
    id: 'Withdraw', name: 'withdraw', type: 'Water', category: 'Status',
    power: 0, accuracy: 100, pp: 40, priority: 0, effect: 'none'
  },
  LockOn: {
    id: 'LockOn', name: 'lock-on', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'lock_on'
  },
  ZapCannon: {
    id: 'ZapCannon', name: 'zap-cannon', type: 'Electric', category: 'Special',
    power: 120, accuracy: 50, pp: 5, priority: 0, effect: 'paralyze_chance:10'
  },
  TriAttack: {
    id: 'TriAttack', name: 'tri-attack', type: 'Normal', category: 'Physical',
    power: 80, accuracy: 100, pp: 10, priority: 0, effect: 'burn_chance:10'
  },
  SwordsDance: {
    id: 'SwordsDance', name: 'swords-dance', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  FalseSwipe: {
    id: 'FalseSwipe', name: 'false-swipe', type: 'Normal', category: 'Physical',
    power: 40, accuracy: 100, pp: 40, priority: 0, effect: 'none'
  },
  Rage: {
    id: 'Rage', name: 'rage', type: 'Normal', category: 'Physical',
    power: 20, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  Uproar: {
    id: 'Uproar', name: 'uproar', type: 'Normal', category: 'Physical',
    power: 90, accuracy: 100, pp: 10, priority: 0, effect: 'sleep'
  },
  Rest: {
    id: 'Rest', name: 'rest', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'heal_full_sleep'
  },
  IceBeam: {
    id: 'IceBeam', name: 'ice-beam', type: 'Ice', category: 'Special',
    power: 90, accuracy: 100, pp: 10, priority: 0, effect: 'freeze_chance:10'
  },
  SheerCold: {
    id: 'SheerCold', name: 'sheer-cold', type: 'Ice', category: 'Special',
    power: 0, accuracy: 30, pp: 5, priority: 0, effect: 'ohko'
  },
  AcidArmor: {
    id: 'AcidArmor', name: 'acid-armor', type: 'Poison', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  SludgeBomb: {
    id: 'SludgeBomb', name: 'sludge-bomb', type: 'Poison', category: 'Physical',
    power: 90, accuracy: 100, pp: 10, priority: 0, effect: 'poison_chance:10'
  },
  Memento: {
    id: 'Memento', name: 'memento', type: 'Dark', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  Leer: {
    id: 'Leer', name: 'leer', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 30, priority: 0, effect: 'none'
  },
  Clamp: {
    id: 'Clamp', name: 'clamp', type: 'Water', category: 'Special',
    power: 35, accuracy: 85, pp: 15, priority: 0, effect: 'none'
  },
  Spikes: {
    id: 'Spikes', name: 'spikes', type: 'Ground', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'spikes'
  },
  SpikeCannon: {
    id: 'SpikeCannon', name: 'spike-cannon', type: 'Normal', category: 'Physical',
    power: 20, accuracy: 100, pp: 15, priority: 0, effect: 'none'
  },
  DestinyBond: {
    id: 'DestinyBond', name: 'destiny-bond', type: 'Ghost', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  ShadowBall: {
    id: 'ShadowBall', name: 'shadow-ball', type: 'Ghost', category: 'Physical',
    power: 80, accuracy: 100, pp: 15, priority: 0, effect: 'none'
  },
  Nightmare: {
    id: 'Nightmare', name: 'nightmare', type: 'Ghost', category: 'Status',
    power: 0, accuracy: 100, pp: 15, priority: 0, effect: 'sleep'
  },
  IronTail: {
    id: 'IronTail', name: 'iron-tail', type: 'Steel', category: 'Physical',
    power: 100, accuracy: 75, pp: 15, priority: 0, effect: 'none'
  },
  Guillotine: {
    id: 'Guillotine', name: 'guillotine', type: 'Normal', category: 'Physical',
    power: 0, accuracy: 30, pp: 5, priority: 0, effect: 'ohko'
  },
  Crabhammer: {
    id: 'Crabhammer', name: 'crabhammer', type: 'Water', category: 'Special',
    power: 100, accuracy: 90, pp: 10, priority: 0, effect: 'none'
  },
  Flail: {
    id: 'Flail', name: 'flail', type: 'Normal', category: 'Physical',
    power: 0, accuracy: 100, pp: 15, priority: 0, effect: 'none'
  },
  MirrorCoat: {
    id: 'MirrorCoat', name: 'mirror-coat', type: 'Psychic', category: 'Special',
    power: 0, accuracy: 100, pp: 20, priority: -5, effect: 'none'
  },
  PoisonPowder: {
    id: 'PoisonPowder', name: 'poison-powder', type: 'Poison', category: 'Status',
    power: 0, accuracy: 75, pp: 35, priority: 0, effect: 'none'
  },
  Barrage: {
    id: 'Barrage', name: 'barrage', type: 'Normal', category: 'Physical',
    power: 15, accuracy: 85, pp: 20, priority: 0, effect: 'none'
  },
  Stomp: {
    id: 'Stomp', name: 'stomp', type: 'Normal', category: 'Physical',
    power: 65, accuracy: 100, pp: 20, priority: 0, effect: 'flinch_chance:30'
  },
  EggBomb: {
    id: 'EggBomb', name: 'egg-bomb', type: 'Normal', category: 'Physical',
    power: 100, accuracy: 75, pp: 10, priority: 0, effect: 'none'
  },
  BoneRush: {
    id: 'BoneRush', name: 'bone-rush', type: 'Ground', category: 'Physical',
    power: 25, accuracy: 90, pp: 10, priority: 0, effect: 'none'
  },
  Foresight: {
    id: 'Foresight', name: 'foresight', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 40, priority: 0, effect: 'none'
  },
  Endure: {
    id: 'Endure', name: 'endure', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 4, effect: 'none'
  },
  MegaKick: {
    id: 'MegaKick', name: 'mega-kick', type: 'Normal', category: 'Physical',
    power: 120, accuracy: 75, pp: 5, priority: 0, effect: 'none'
  },
  Reversal: {
    id: 'Reversal', name: 'reversal', type: 'Fighting', category: 'Physical',
    power: 0, accuracy: 100, pp: 15, priority: 0, effect: 'none'
  },
  SkyUppercut: {
    id: 'SkyUppercut', name: 'sky-uppercut', type: 'Fighting', category: 'Physical',
    power: 85, accuracy: 90, pp: 15, priority: 0, effect: 'none'
  },
  MegaPunch: {
    id: 'MegaPunch', name: 'mega-punch', type: 'Normal', category: 'Physical',
    power: 80, accuracy: 85, pp: 20, priority: 0, effect: 'none'
  },
  Detect: {
    id: 'Detect', name: 'detect', type: 'Fighting', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 4, effect: 'none'
  },
  Counter: {
    id: 'Counter', name: 'counter', type: 'Fighting', category: 'Physical',
    power: 0, accuracy: 100, pp: 20, priority: -5, effect: 'none'
  },
  Refresh: {
    id: 'Refresh', name: 'refresh', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'burn_chance:10'
  },
  Tickle: {
    id: 'Tickle', name: 'tickle', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  DizzyPunch: {
    id: 'DizzyPunch', name: 'dizzy-punch', type: 'Normal', category: 'Physical',
    power: 70, accuracy: 100, pp: 10, priority: 0, effect: 'confuse'
  },
  Twister: {
    id: 'Twister', name: 'twister', type: 'Dragon', category: 'Special',
    power: 40, accuracy: 100, pp: 20, priority: 0, effect: 'flinch_chance:30'
  },
  DragonDance: {
    id: 'DragonDance', name: 'dragon-dance', type: 'Dragon', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  Waterfall: {
    id: 'Waterfall', name: 'waterfall', type: 'Water', category: 'Special',
    power: 80, accuracy: 100, pp: 15, priority: 0, effect: 'flinch_chance:30'
  },
  Recover: {
    id: 'Recover', name: 'recover', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  RapidSpin: {
    id: 'RapidSpin', name: 'rapid-spin', type: 'Normal', category: 'Physical',
    power: 50, accuracy: 100, pp: 40, priority: 0, effect: 'none'
  },
  BatonPass: {
    id: 'BatonPass', name: 'baton-pass', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 40, priority: 0, effect: 'weather_rain'
  },
  DoubleTeam: {
    id: 'DoubleTeam', name: 'double-team', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 15, priority: 0, effect: 'none'
  },
  FuryCutter: {
    id: 'FuryCutter', name: 'fury-cutter', type: 'Bug', category: 'Physical',
    power: 40, accuracy: 95, pp: 20, priority: 0, effect: 'none'
  },
  FakeTears: {
    id: 'FakeTears', name: 'fake-tears', type: 'Dark', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  PerishSong: {
    id: 'PerishSong', name: 'perish-song', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  Blizzard: {
    id: 'Blizzard', name: 'blizzard', type: 'Ice', category: 'Special',
    power: 110, accuracy: 70, pp: 5, priority: 0, effect: 'freeze_chance:10'
  },
  SunnyDay: {
    id: 'SunnyDay', name: 'sunny-day', type: 'Fire', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'weather_sun'
  },
  BrickBreak: {
    id: 'BrickBreak', name: 'brick-break', type: 'Fighting', category: 'Physical',
    power: 75, accuracy: 100, pp: 15, priority: 0, effect: 'none'
  },
  Splash: {
    id: 'Splash', name: 'splash', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 40, priority: 0, effect: 'none'
  },
  HyperBeam: {
    id: 'HyperBeam', name: 'hyper-beam', type: 'Normal', category: 'Physical',
    power: 150, accuracy: 90, pp: 5, priority: 0, effect: 'two_turn'
  },
  Transform: {
    id: 'Transform', name: 'transform', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  Bite: {
    id: 'Bite', name: 'bite', type: 'Dark', category: 'Special',
    power: 60, accuracy: 100, pp: 25, priority: 0, effect: 'flinch_chance:30'
  },
  AuroraBeam: {
    id: 'AuroraBeam', name: 'aurora-beam', type: 'Ice', category: 'Special',
    power: 65, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  ThunderWave: {
    id: 'ThunderWave', name: 'thunder-wave', type: 'Electric', category: 'Status',
    power: 0, accuracy: 90, pp: 20, priority: 0, effect: 'none'
  },
  Smog: {
    id: 'Smog', name: 'smog', type: 'Poison', category: 'Physical',
    power: 30, accuracy: 70, pp: 20, priority: 0, effect: 'poison_chance:10'
  },
  Recycle: {
    id: 'Recycle', name: 'recycle', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  AncientPower: {
    id: 'AncientPower', name: 'ancient-power', type: 'Rock', category: 'Physical',
    power: 60, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  MetalSound: {
    id: 'MetalSound', name: 'metal-sound', type: 'Steel', category: 'Status',
    power: 0, accuracy: 85, pp: 40, priority: 0, effect: 'none'
  },
  Block: {
    id: 'Block', name: 'block', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  Covet: {
    id: 'Covet', name: 'covet', type: 'Normal', category: 'Physical',
    power: 60, accuracy: 100, pp: 25, priority: 0, effect: 'none'
  },
  Rollout: {
    id: 'Rollout', name: 'rollout', type: 'Rock', category: 'Physical',
    power: 30, accuracy: 90, pp: 20, priority: 0, effect: 'none'
  },
  Reflect: {
    id: 'Reflect', name: 'reflect', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  Charge: {
    id: 'Charge', name: 'charge', type: 'Electric', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  HeatWave: {
    id: 'HeatWave', name: 'heat-wave', type: 'Fire', category: 'Special',
    power: 95, accuracy: 90, pp: 10, priority: 0, effect: 'burn_chance:10'
  },
  SkyAttack: {
    id: 'SkyAttack', name: 'sky-attack', type: 'Flying', category: 'Physical',
    power: 140, accuracy: 90, pp: 5, priority: 0, effect: 'flinch_chance:30'
  },
  Outrage: {
    id: 'Outrage', name: 'outrage', type: 'Dragon', category: 'Special',
    power: 120, accuracy: 100, pp: 10, priority: 0, effect: 'confuse'
  },
};

window.Moves = MOVES;