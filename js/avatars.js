// Same identyfikatory, bez rysunków, żeby logika pokoju nie ciągnęła za sobą SVG.
export const AVATARS = {
  lis: 'Lis', kot: 'Kot', mis: 'Miś', zaba: 'Żaba', sowa: 'Sowa', swinka: 'Świnka', krolik: 'Królik', panda: 'Panda',
  pies: 'Pies', kaczka: 'Kaczka', jez: 'Jeż', krowa: 'Krowa', goblin: 'Goblin', taxi: 'Taryfa', robot: 'Robot', duch: 'Duch',
};
export const AVATAR_IDS = Object.keys(AVATARS);

/** Ekipa założycielska ma swoje postacie z urzędu. */
export function avatarForNick(nick) {
  const n = String(nick).toLowerCase();
  if (n.includes('lisek')) return 'lis';
  if (n.includes('pizdel')) return 'goblin';
  if (n.includes('brzydal')) return 'taxi';
  return null;
}
