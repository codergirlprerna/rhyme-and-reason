export function generatePoetry(word, difficulty = "easy") {
  let templates = [];

  if (difficulty === "easy") {
    templates = [
      `A whisper of ${word} drifts through the night,`,
      `${word} blooms softly in silent skies,`,
      `I see the ${word} in my dreams,`,
    ];
  } 
  else if (difficulty === "emotional" || difficulty === "romantic") {
    templates = [
      `The ${word} lingers softly where your name still glows,`,
      `I carry the ${word} like a promise in moonlight,`,
      `Every ${word} sounds like a heartbeat beside mine,`,
    ];
  } 
  else if (difficulty === "dramatic") {
    templates = [
      `In the fire of stars, ${word} screams its truth,`,
      `${word} shatters the silence of eternity,`,
      `Under the storm, the ${word} commands the sky,`,
    ];
  } 
  else {
    throw new Error(`Invalid difficulty: ${difficulty}`);
  }

  return templates[Math.floor(Math.random() * templates.length)];
}
