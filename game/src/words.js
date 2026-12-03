// words.js — the word list for Word Surgeon.
// Every word is hand-written here: its syllable pieces and a one-line clue.
// The clue is the player's only hint at what the word is; the syllables are
// the pieces they must stitch back together in the right order.

export const WORDS = [
  // ---- 2 syllables (rounds 1-3) ----
  { word: "robot", parts: ["ro", "bot"], clue: "A machine that does jobs for people." },
  { word: "tiger", parts: ["ti", "ger"], clue: "A big striped wild cat." },
  { word: "rocket", parts: ["rock", "et"], clue: "It blasts off into space." },
  { word: "pirate", parts: ["pi", "rate"], clue: "Sails the seas hunting treasure." },
  { word: "castle", parts: ["cas", "tle"], clue: "A king lives in this stone fort." },
  { word: "dragon", parts: ["drag", "on"], clue: "It breathes fire and guards gold." },
  { word: "wizard", parts: ["wiz", "ard"], clue: "Casts spells with a wand." },
  { word: "garden", parts: ["gar", "den"], clue: "Flowers and vegetables grow here." },
  { word: "window", parts: ["win", "dow"], clue: "You look through it to see outside." },
  { word: "pencil", parts: ["pen", "cil"], clue: "You write with it, then erase." },
  { word: "monkey", parts: ["mon", "key"], clue: "A tree-swinging banana lover." },
  { word: "dolphin", parts: ["dol", "phin"], clue: "A clever sea mammal that jumps the waves." },
  { word: "island", parts: ["is", "land"], clue: "Land with water all around it." },
  { word: "forest", parts: ["for", "est"], clue: "A thick crowd of tall trees." },
  { word: "desert", parts: ["des", "ert"], clue: "Miles of sand and almost no rain." },
  { word: "harbor", parts: ["har", "bor"], clue: "Where ships rest safe from the storm." },
  { word: "popcorn", parts: ["pop", "corn"], clue: "It pops in the pan at movie night." },
  { word: "sandwich", parts: ["sand", "wich"], clue: "Lunch between two slices of bread." },
  // ---- 3 syllables (rounds 4-7) ----
  { word: "elephant", parts: ["el", "e", "phant"], clue: "A huge grey animal with a trunk." },
  { word: "butterfly", parts: ["but", "ter", "fly"], clue: "A caterpillar's winged second act." },
  { word: "computer", parts: ["com", "pu", "ter"], clue: "It runs programs and remembers everything." },
  { word: "adventure", parts: ["ad", "ven", "ture"], clue: "An exciting journey into the unknown." },
  { word: "mystery", parts: ["mys", "ter", "y"], clue: "A puzzle nobody has solved yet." },
  { word: "chocolate", parts: ["choc", "o", "late"], clue: "Sweet, brown, and hard to resist." },
  { word: "umbrella", parts: ["um", "brel", "la"], clue: "It keeps the rain off your head." },
  { word: "library", parts: ["li", "brar", "y"], clue: "A quiet house full of borrowed books." },
  { word: "hospital", parts: ["hos", "pi", "tal"], clue: "Doctors and nurses work here." },
  { word: "volcano", parts: ["vol", "ca", "no"], clue: "A mountain that can explode with lava." },
  { word: "pyramid", parts: ["py", "ra", "mid"], clue: "A pharaoh's triangular tomb." },
  { word: "telescope", parts: ["tel", "e", "scope"], clue: "Look through it to see distant stars." },
  { word: "satellite", parts: ["sat", "el", "lite"], clue: "It orbits Earth and beams signals down." },
  { word: "astronaut", parts: ["as", "tro", "naut"], clue: "Travels beyond Earth in a spacesuit." },
  { word: "spaghetti", parts: ["spa", "ghet", "ti"], clue: "Long noodles twirled on a fork." },
  { word: "pineapple", parts: ["pine", "ap", "ple"], clue: "A spiky tropical fruit with a crown." },
  { word: "strawberry", parts: ["straw", "ber", "ry"], clue: "A red heart-shaped summer berry." },
  { word: "sunflower", parts: ["sun", "flow", "er"], clue: "A tall flower that follows the sun." },
  { word: "hamburger", parts: ["ham", "burg", "er"], clue: "A grilled patty in a bun." },
  { word: "broccoli", parts: ["broc", "co", "li"], clue: "A little green tree you can eat." },
  { word: "potato", parts: ["po", "ta", "to"], clue: "Mashed, fried, or baked — a humble hero." },
  { word: "banana", parts: ["ba", "na", "na"], clue: "A yellow fruit monkeys adore." },
  // ---- 4 syllables (rounds 8-9) ----
  { word: "cauliflower", parts: ["cau", "li", "flow", "er"], clue: "A white vegetable that looks like a cloud." },
  { word: "caterpillar", parts: ["cat", "er", "pil", "lar"], clue: "A hungry crawler that dreams of wings." },
  { word: "helicopter", parts: ["hel", "i", "cop", "ter"], clue: "It lifts straight up with spinning blades." },
  { word: "watermelon", parts: ["wa", "ter", "mel", "on"], clue: "A giant green fruit, red inside." },
  { word: "alligator", parts: ["al", "li", "ga", "tor"], clue: "A swamp hunter with a toothy smile." },
  { word: "chameleon", parts: ["cha", "me", "le", "on"], clue: "It changes color to disappear." },
  { word: "motorcycle", parts: ["mo", "tor", "cy", "cle"], clue: "Two wheels and a roaring engine." },
  { word: "calculator", parts: ["cal", "cu", "la", "tor"], clue: "It crunches numbers in a blink." },
  { word: "elevator", parts: ["el", "e", "va", "tor"], clue: "A little room that climbs buildings." },
  // ---- 5 syllables (round 10, the finale) ----
  { word: "hippopotamus", parts: ["hip", "po", "pot", "a", "mus"], clue: "A river giant that yawns the widest." },
];

/** Pick the 10 words for one game: 3 two-syllable, 4 three-syllable,
 *  2 four-syllable, then the five-syllable finale. */
export function pickGameWords(rng) {
  const byLen = (n) => WORDS.filter((w) => w.parts.length === n);
  const draw = (pool, count) => {
    const copy = [...pool];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, count);
  };
  return [
    ...draw(byLen(2), 3),
    ...draw(byLen(3), 4),
    ...draw(byLen(4), 2),
    ...draw(byLen(5), 1),
  ];
}
