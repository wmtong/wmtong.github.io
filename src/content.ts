/* Every word on the site lives here. Edit this file to change what visitors read.
   Empty lists are fine: the place stays up and says the list is on its way.
   Any item can have a link: { title, note, link } */
import type { Item, Named } from './types';

/* The street's name: shown on the title screen and the sign at the corner. (The browser tab title is in index.html.) */
export const street = {
  name: 'Will’s Way',
  line: 'Welcome to my little street on the internet. Look around and make yourself at home.',
};

export const me = {
  name: 'William Tong',
  links: [{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/wmtong' }],
};

export const cafe = {
  name: 'Tong Cafe',
  line: 'Coffee, matcha, and what I’m cooking.',
  coffee: { name: 'Sidequest Espresso', text: ['The coffee here is a shoutout to Sidequest Espresso.'], link: '' },
  matcha: { title: 'Matcha', text: ['Whisked to order.'], items: [] as Item[] },
  /* food and recipes: { title, note, link } */
  cooking: [
    { title: 'Chicken congee', note: '' },
    { title: 'Hainanese chicken', note: '' },
    { title: 'Spare rib stew', note: '' },
    { title: 'Mapo tofu', note: '' },
    { title: 'Birria tacos', note: '' },
  ] as Item[],
  interests: [
    { title: 'Climbing', note: 'Some of the best routes aren’t in a gym.' },
    { title: 'Tennis', note: 'The court is always open.' },
    { title: 'Mini golf', note: 'Three holes, a few doors down.' },
    { title: 'Chess and old games', note: 'In the Entertainment Room.' },
  ] as Item[],
};
export const library = {
  name: 'The library',
  line: 'What I’ve been reading and hearing.',
  /* read lately: { title, note: 'author, or why', link } */
  books: [
    { title: 'The Happiest Man on Earth', note: 'Eddie Jaku' },
    { title: 'The Dutch House', note: 'Ann Patchett' },
    { title: 'Atomic Habits', note: 'James Clear' },
  ] as Item[],
  /* the to-read list. When you finish one, move its line up into books. */
  goal: 'One book a month this year.',
  upNext: [
    { title: 'Pachinko', note: 'Min Jin Lee' },
    { title: 'Demon Copperhead', note: 'Barbara Kingsolver' },
    { title: 'A Place for Us', note: 'Fatima Farheen Mirza' },
  ] as Item[],
  /* { title, note, link } */
  podcasts: [] as Item[],
};
export const games = {
  name: 'Entertainment Room',
  line: 'Video games on one side, everything else on the other.',
  chess: { name: 'Will', elo: 2400 },
  favorites: [
    { title: 'Pokémon Emerald', note: '' },
    { title: 'Chess', note: 'There’s a board set up. Play it.' },
  ] as Item[],
};
/* The four plots in the empty lot. Fill in title and note when a dream has a name. */
export interface Dream {
  shape: 'tower' | 'house' | 'dome' | 'stair';
  title: string;
  note: string;
  link?: string;
}
export const dreams: Dream[] = [
  { shape: 'tower', title: '', note: '' },
  { shape: 'house', title: '', note: '' },
  { shape: 'dome', title: '', note: '' },
  { shape: 'stair', title: '', note: '' },
];
export const places = {
  roofs: { name: 'The rooftops', line: 'Not everyone finds the way up.' },
  lot: { name: 'Dreams to be built', line: 'Walk in and the plots wake up.' },
  garage: { name: 'The garage', line: 'Work in progress.' }, // off the street for now
  court: { name: 'Tennis court', line: 'Pick up a ball and hit it.' },
  golf: { name: 'Mini golf', line: 'Three holes. Walk up to a ball.' },
  park: { name: 'The lawn', line: 'A bench and the mountain.' },
  chapel: { name: 'The chapel', line: 'The doors are open.' }, // off the street for now, see street.ts
  waterfront: { name: 'The waterfront', line: 'Turn around for the mountain.' },
} satisfies Record<string, Named>;
