const AI_PHRASES = [
  "in conclusion",
  "it is important to note",
  "furthermore",
  "moreover",
  "additionally",
  "it is worth noting",
  "in today's world",
  "in the modern world",
  "in this day and age",
  "it goes without saying",
  "on the other hand",
  "as a matter of fact",
  "in light of",
  "taking into consideration",
  "at the end of the day",
  "needless to say",
  "in the grand scheme of things",
  "when all is said and done",
  "to put it simply",
  "in a nutshell",
  "as previously mentioned",
  "it is evident that",
  "it is clear that",
  "it can be seen that",
  "one could argue",
  "it stands to reason",
  "it is widely acknowledged",
  "research has shown",
  "studies have shown",
  "it has been demonstrated",
  "a myriad of",
  "a plethora of",
  "an array of",
  "delve into",
  "navigate the complexities",
  "landscape",
  "realm",
  "embark on a journey",
  "foster",
  "leverage",
  "harness",
  "pivotal",
  "nuanced",
  "multifaceted",
  "paramount",
  "tapestry",
  "in essence",
  "ultimately",
  "comprehensive",
  "intricacies",
  "underscore",
  "underscored",
  "notably",
  "significantly",
  "subsequently",
  "consequently",
  "nevertheless",
  "notwithstanding",
  "thereby",
  "wherein",
  "henceforth",
  "whilst",
  "amongst",
];

function sentenceComplexity(text) {
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  if (sentences.length === 0) return 0;

  const lengths = sentences.map((s) => s.trim().split(/\s+/).length);
  const avgLen = lengths.reduce((a, b) => a + b, 0) / lengths.length;

  const variance =
    lengths.reduce((sum, l) => sum + Math.pow(l - avgLen, 2), 0) / lengths.length;
  const stdDev = Math.sqrt(variance);

  const uniformityScore = stdDev < 3 ? 0.4 : stdDev < 5 ? 0.2 : 0;
  const lengthScore = avgLen > 20 ? 0.3 : avgLen > 15 ? 0.15 : 0;

  return uniformityScore + lengthScore;
}

function vocabularyRichness(text) {
  const words = text.toLowerCase().split(/\s+/).filter((w) => w.length > 0);
  if (words.length < 10) return 0;

  const uniqueWords = new Set(words);
  const ttr = uniqueWords.size / words.length;

  if (ttr > 0.8) return 0;
  if (ttr > 0.65) return 0.15;
  if (ttr > 0.5) return 0.3;
  return 0.4;
}

function repetitionPattern(text) {
  const words = text.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
  if (words.length < 10) return 0;

  const freq = {};
  words.forEach((w) => (freq[w] = (freq[w] || 0) + 1));

  const repeated = Object.values(freq).filter((c) => c > 2).length;
  const ratio = repeated / Object.keys(freq).length;

  return ratio > 0.3 ? 0.3 : ratio > 0.15 ? 0.15 : 0;
}

function transitionDensity(text) {
  const transitions = [
    "however",
    "therefore",
    "consequently",
    "furthermore",
    "moreover",
    "nevertheless",
    "additionally",
    "subsequently",
    "meanwhile",
    "conversely",
    "alternatively",
    "accordingly",
    "thus",
    "hence",
    "indeed",
    "specifically",
    "particularly",
    "notably",
    "surprisingly",
    "importantly",
  ];

  const words = text.toLowerCase().split(/\s+/);
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  if (sentences.length === 0) return 0;

  let count = 0;
  transitions.forEach((t) => {
    const regex = new RegExp(`\\b${t}\\b`, "gi");
    const matches = text.match(regex);
    if (matches) count += matches.length;
  });

  const density = count / sentences.length;
  return density > 1.5 ? 0.4 : density > 0.8 ? 0.2 : 0;
}

function averageWordLength(text) {
  const words = text.split(/\s+/).filter((w) => w.length > 0);
  if (words.length === 0) return 0;

  const avgLen = words.reduce((sum, w) => sum + w.length, 0) / words.length;
  return avgLen > 5.5 ? 0.2 : avgLen > 5 ? 0.1 : 0;
}

function paragraphStructure(text) {
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim().length > 0);
  if (paragraphs.length < 2) return 0;

  const lengths = paragraphs.map((p) => p.trim().split(/\s+/).length);
  const avgLen = lengths.reduce((a, b) => a + b, 0) / lengths.length;
  const variance =
    lengths.reduce((sum, l) => sum + Math.pow(l - avgLen, 2), 0) / lengths.length;
  const stdDev = Math.sqrt(variance);

  return stdDev < 10 ? 0.15 : 0;
}

export function analyzeText(text) {
  if (!text || text.trim().length < 50) {
    return {
      score: 0,
      label: "Too Short",
      color: "#6b7280",
      details: {
        phraseMatch: 0,
        sentenceComplexity: 0,
        vocabularyRichness: 0,
        transitionDensity: 0,
        averageWordLength: 0,
        paragraphStructure: 0,
        repetitionPattern: 0,
      },
      matchedPhrases: [],
      wordCount: text ? text.trim().split(/\s+/).length : 0,
    };
  }

  const lowerText = text.toLowerCase();
  const matchedPhrases = AI_PHRASES.filter(
    (phrase) => lowerText.includes(phrase)
  );

  const phraseScore = Math.min(matchedPhrases.length * 0.06, 0.35);

  const complexityScore = sentenceComplexity(text);
  const vocabScore = vocabularyRichness(text);
  const transitionScore = transitionDensity(text);
  const wordLenScore = averageWordLength(text);
  const paraScore = paragraphStructure(text);
  const repeatScore = repetitionPattern(text);

  const rawScore =
    phraseScore +
    complexityScore +
    vocabScore +
    transitionScore +
    wordLenScore +
    paraScore +
    repeatScore;

  const score = Math.min(Math.round(rawScore * 100), 100);

  let label, color;
  if (score < 20) {
    label = "Likely Human";
    color = "#22c55e";
  } else if (score < 40) {
    label = "Possibly Human";
    color = "#84cc16";
  } else if (score < 60) {
    label = "Uncertain";
    color = "#eab308";
  } else if (score < 80) {
    label = "Possibly AI";
    color = "#f97316";
  } else {
    label = "Likely AI";
    color = "#ef4444";
  }

  return {
    score,
    label,
    color,
    details: {
      phraseMatch: Math.round(phraseScore * 100),
      sentenceComplexity: Math.round(complexityScore * 100),
      vocabularyRichness: Math.round(vocabScore * 100),
      transitionDensity: Math.round(transitionScore * 100),
      averageWordLength: Math.round(wordLenScore * 100),
      paragraphStructure: Math.round(paraScore * 100),
      repetitionPattern: Math.round(repeatScore * 100),
    },
    matchedPhrases,
    wordCount: text.trim().split(/\s+/).length,
  };
}
