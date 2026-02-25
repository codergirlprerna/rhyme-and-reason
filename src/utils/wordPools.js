export const wordPools = {
  Nature: [
    "moon", "river", "storm", "forest", "tide", "bloom", "frost",
    "ember", "dusk", "petal", "thunder", "willow", "fog", "ash", "dawn"
  ],
  Love: [
    "longing", "touch", "absence", "promise", "surrender", "warmth",
    "whisper", "return", "heartbeat", "silence", "devotion", "ache"
  ],
  Quirky: [
    "umbrella", "Tuesday", "pickle", "elevator", "gravity", "socks",
    "detour", "glitch", "noodle", "ceiling", "hiccup", "compass"
  ],
  "Sci-Fi": [
    "orbit", "signal", "void", "remnant", "terraform", "echo",
    "singularity", "drift", "cypher", "static", "warp", "phantom"
  ]
};

export const getRandomWord = (theme = "Nature") => {
  const pool = wordPools[theme] || wordPools.Nature;
  return pool[Math.floor(Math.random() * pool.length)];
};