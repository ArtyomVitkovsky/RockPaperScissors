export interface NounIdea {
  name: string;
  emoji: string;
}

export const MOVE_NOUNS: readonly NounIdea[] = [
  { name: "Falcon", emoji: "🦅" },
  { name: "Wolf", emoji: "🐺" },
  { name: "Tiger", emoji: "🐯" },
  { name: "Dragon", emoji: "🐉" },
  { name: "Cobra", emoji: "🐍" },
  { name: "Owl", emoji: "🦉" },
  { name: "Shark", emoji: "🦈" },
  { name: "Unicorn", emoji: "🦄" },
  { name: "Octopus", emoji: "🐙" },
  { name: "Scorpion", emoji: "🦂" },
  { name: "Wizard", emoji: "🧙" },
  { name: "Ghost", emoji: "👻" },
  { name: "Golem", emoji: "🗿" },
  { name: "Ninja", emoji: "🥷" },
  { name: "Knight", emoji: "🛡️" },
  { name: "Oracle", emoji: "🔮" },
  { name: "Borg", emoji: "🤖" },
  { name: "Fire", emoji: "🔥" },
  { name: "Frost", emoji: "❄️" },
  { name: "Storm", emoji: "⛈️" },
  { name: "Thunder", emoji: "⚡" },
  { name: "Vortex", emoji: "🌀" },
  { name: "Tsunami", emoji: "🌊" },
  { name: "Volcano", emoji: "🌋" },
  { name: "Comet", emoji: "☄️" },
  { name: "Crown", emoji: "👑" },
  { name: "Blade", emoji: "⚔️" },
  { name: "Potion", emoji: "🧪" },
  { name: "Rocket", emoji: "🚀" },
  { name: "Crystal", emoji: "💎" },
  { name: "Scroll", emoji: "📜" },
  { name: "Lantern", emoji: "🏮" },
];

export const NOUN_NAMES: string[] = MOVE_NOUNS.map((noun) => noun.name);

export const NOUN_EMOJI: ReadonlyMap<string, string> = new Map(
  MOVE_NOUNS.map((noun) => [noun.name.toLowerCase(), noun.emoji]),
);
