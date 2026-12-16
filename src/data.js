export const STARTER_LEGENDS = [
  { id: 'kai-starblade', name: 'Kai Starblade', title: 'The Rising Blade', rarity: 'RARE', role: 'STRIKER', level: 1, icon: '⚔️', color: 0xffa75c, hp: 520, atk: 62, def: 28, speed: 110 },
  { id: 'mira-prism', name: 'Mira Prism', title: 'Prismatic Mage', rarity: 'EPIC', role: 'MAGE', level: 1, icon: '🔮', color: 0x66d9ff, hp: 430, atk: 78, def: 19, speed: 95 }
];

export const STARTER_SAVE = {
  player_level: 1, exp: 0, gold: 500, gems: 100,
  chapter_id: 'pirate-frontier', stage: 1,
  owned_legends: ['kai-starblade'], party: ['kai-starblade'], updated_at: new Date().toISOString()
};
