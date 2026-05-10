export const PARAGRAPHS = [
  "The rapid evolution of web technologies has fundamentally transformed how we interact with digital environments. Modern frameworks enable developers to build highly interactive and responsive user interfaces that rival native applications in performance and capability.",
  "In the dense jungles of the Amazon, countless species of flora and fauna coexist in a delicate ecological balance. Exploring these vibrant ecosystems reveals the astonishing adaptability of life, from microscopic organisms to towering canopy giants.",
  "Artificial intelligence continues to push the boundaries of machine learning and natural language processing. Autonomous systems can now perform complex analytical tasks, recognizing subtle patterns in massive datasets with unprecedented accuracy and speed.",
  "Space exploration challenges humanity to overcome astronomical distances and hostile environments. Innovations in propulsion and life support systems are essential for establishing sustainable outposts on distant planets and expanding our cosmic footprint.",
  "The philosophical implications of quantum mechanics often challenge our classical intuition about reality. Particles existing in superposition and demonstrating spooky action at a distance force us to reconsider the fundamental nature of the universe."
];

export const getRandomParagraphWords = () => {
  const p = PARAGRAPHS[Math.floor(Math.random() * PARAGRAPHS.length)];
  return p.split(' ').map(w => w.replace(/[^a-zA-Z]/g, '').toLowerCase()).filter(w => w.length > 0);
};
