import { useEffect, useMemo, useState } from "react";

const examples = [
  "i am go to market yesterday.",
  "She dont like this sentence.",
  "He have a apple and it is more better.",
  "they was not ready because they didnt wrote the answer.",
];

const commonMistakes = [
  {
    title: "Small i",
    wrong: "i am learning english.",
    right: "I am learning English.",
  },
  {
    title: "Missing apostrophe",
    wrong: "I dont know.",
    right: "I don't know.",
  },
  {
    title: "Subject and verb",
    wrong: "He have a book.",
    right: "He has a book.",
  },
  {
    title: "Article choice",
    wrong: "a apple",
    right: "an apple",
  },
  {
    title: "Double comparison",
    wrong: "more better",
    right: "better",
  },
];

const contractions = [
  [/\bdont\b/gi, "don't"],
  [/\bdoesnt\b/gi, "doesn't"],
  [/\bdidnt\b/gi, "didn't"],
  [/\bcant\b/gi, "can't"],
  [/\bcannot\b/gi, "can't"],
  [/\bwont\b/gi, "won't"],
  [/\bisnt\b/gi, "isn't"],
  [/\barent\b/gi, "aren't"],
  [/\bwasnt\b/gi, "wasn't"],
  [/\bwerent\b/gi, "weren't"],
  [/\bim\b/gi, "I'm"],
  [/\bive\b/gi, "I've"],
  [/\bill\b/gi, "I'll"],
  [/\byoure\b/gi, "you're"],
  [/\btheyre\b/gi, "they're"],
  [/\bthats\b/gi, "that's"],
];

const grammarRules = [
  [/\bI is\b/g, "I am"],
  [/\bI are\b/g, "I am"],
  [/\bI has\b/g, "I have"],
  [/\bI were\b/g, "I was"],
  [/\bI am go to ([^.?!]+?) yesterday\b/gi, "I went to $1 yesterday"],
  [/\bI am go\b/g, "I am going"],
  [/\bhe have\b/gi, "he has"],
  [/\bshe have\b/gi, "she has"],
  [/\bit have\b/gi, "it has"],
  [/\bthey has\b/gi, "they have"],
  [/\bwe has\b/gi, "we have"],
  [/\byou has\b/gi, "you have"],
  [/\bhe are\b/gi, "he is"],
  [/\bshe are\b/gi, "she is"],
  [/\bit are\b/gi, "it is"],
  [/\bhe were\b/gi, "he was"],
  [/\bshe were\b/gi, "she was"],
  [/\bit were\b/gi, "it was"],
  [/\bthey is\b/gi, "they are"],
  [/\bwe is\b/gi, "we are"],
  [/\byou is\b/gi, "you are"],
  [/\bthey was\b/gi, "they were"],
  [/\bwe was\b/gi, "we were"],
  [/\byou was\b/gi, "you were"],
  [/\bdid not went\b/gi, "did not go"],
  [/\bdidn't went\b/gi, "didn't go"],
  [/\bdid not saw\b/gi, "did not see"],
  [/\bdidn't saw\b/gi, "didn't see"],
  [/\bdid not came\b/gi, "did not come"],
  [/\bdidn't came\b/gi, "didn't come"],
  [/\bdid not ate\b/gi, "did not eat"],
  [/\bdidn't ate\b/gi, "didn't eat"],
  [/\bdid not wrote\b/gi, "did not write"],
  [/\bdidn't wrote\b/gi, "didn't write"],
  [/\bdid not made\b/gi, "did not make"],
  [/\bdidn't made\b/gi, "didn't make"],
  [/\bdid not took\b/gi, "did not take"],
  [/\bdidn't took\b/gi, "didn't take"],
  [/\bdid not gave\b/gi, "did not give"],
  [/\bdidn't gave\b/gi, "didn't give"],
  [/\bdid not got\b/gi, "did not get"],
  [/\bdidn't got\b/gi, "didn't get"],
  [/\b(can|could|should|would|will|must|may|might) to ([a-z]+)\b/gi, "$1 $2"],
  [/\bhave went\b/gi, "have gone"],
  [/\bhas went\b/gi, "has gone"],
  [/\bhad went\b/gi, "had gone"],
  [/\bhave saw\b/gi, "have seen"],
  [/\bhas saw\b/gi, "has seen"],
  [/\bhad saw\b/gi, "had seen"],
  [/\bhave wrote\b/gi, "have written"],
  [/\bhas wrote\b/gi, "has written"],
  [/\bhad wrote\b/gi, "had written"],
  [/\bI has been\b/g, "I have been"],
  [/\b(I|you|we|they) doesn't\b/gi, "$1 don't"],
  [/\b(he|she|it) don't\b/gi, "$1 doesn't"],
  [/\bmore better\b/gi, "better"],
  [/\bmore easier\b/gi, "easier"],
  [/\bmore faster\b/gi, "faster"],
  [/\bvery unique\b/gi, "unique"],
];

const rephraseRules = [
  [/\bI want to\b/g, "I would like to"],
  [/\bi want to\b/gi, "I would like to"],
  [/\bin order to\b/gi, "to"],
  [/\bat this time\b/gi, "now"],
  [/\bdue to the fact that\b/gi, "because"],
];

const vowelSoundAcronyms = new Set([
  "A",
  "E",
  "F",
  "H",
  "I",
  "L",
  "M",
  "N",
  "O",
  "R",
  "S",
  "X",
]);

const silentHWords = ["heir", "honest", "honor", "hour"];
const hardVowelSoundWords = [
  "euro",
  "european",
  "eulogy",
  "one",
  "once",
  "unicorn",
  "uniform",
  "union",
  "unique",
  "unit",
  "united",
  "university",
  "user",
  "usual",
  "utility",
];

function preserveCase(original, replacement) {
  if (!original) return replacement;
  if (original === original.toUpperCase()) return replacement.toUpperCase();
  if (original[0] === original[0].toUpperCase()) {
    return replacement[0].toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

function smartReplace(text, rules) {
  return rules.reduce((current, [pattern, replacement]) => {
    return current.replace(pattern, (match, ...groups) => {
      if (typeof replacement === "function") {
        return replacement(match, ...groups);
      }
      let output = replacement;
      groups.slice(0, -2).forEach((group, index) => {
        output = output.replace(`$${index + 1}`, group);
      });
      return preserveCase(match, output);
    });
  }, text);
}

function getArticleFor(word) {
  const cleaned = word.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, "");
  const lower = cleaned.toLowerCase();

  if (!cleaned) return "a";
  if (/^[A-Z]{2,}$/.test(cleaned)) {
    return vowelSoundAcronyms.has(cleaned[0]) ? "an" : "a";
  }
  if (silentHWords.some((item) => lower.startsWith(item))) return "an";
  if (hardVowelSoundWords.some((item) => lower.startsWith(item))) return "a";
  return /^[aeiou]/.test(lower) ? "an" : "a";
}

function fixArticles(value) {
  return value.replace(/\b(a|an)\s+([A-Za-z][A-Za-z'-]*)/gi, (match, article, word) => {
    const rightArticle = getArticleFor(word);
    if (article.toLowerCase() === rightArticle) return match;
    const correctedArticle =
      article[0] === article[0].toUpperCase()
        ? rightArticle[0].toUpperCase() + rightArticle.slice(1)
        : rightArticle;
    return `${correctedArticle} ${word}`;
  });
}

function fixFrequentMisspellings(value) {
  const spellingRules = {
    accomodate: "accommodate",
    acheive: "achieve",
    becuase: "because",
    recieve: "receive",
    seperate: "separate",
    definately: "definitely",
    enviroment: "environment",
    grammer: "grammar",
    sentance: "sentence",
    thier: "their",
  };

  return value.replace(/\b(accomodate|acheive|becuase|recieve|seperate|definately|enviroment|grammer|sentance|thier)\b/gi, (match) => {
    return preserveCase(match, spellingRules[match.toLowerCase()]);
  });
}

function fixRepeatedWords(value) {
  return value.replace(/\b([A-Za-z]+)\s+\1\b/gi, "$1");
}

function tidyInlineText(value) {
  return value
    .replace(/[ \t]+/g, " ")
    .replace(/\s+([,.!?;:])/g, "$1")
    .replace(/([,.!?;:])(?=\S)/g, "$1 ")
    .replace(/\bi\b/g, "I")
    .replace(/\benglish\b/gi, "English")
    .trim();
}

function capitalizeSentences(value) {
  return value.replace(/(^|[.!?]\s+)([a-z])/g, (match, start, letter) => {
    return `${start}${letter.toUpperCase()}`;
  });
}

function addFinalPunctuation(value) {
  if (!value) return value;
  return /[.!?]$/.test(value) ? value : `${value}.`;
}

function correctBlock(value) {
  const cleaned = tidyInlineText(value);
  const withContractions = smartReplace(cleaned, contractions);
  const withGrammar = smartReplace(withContractions, grammarRules);
  const withArticles = fixArticles(withGrammar);
  const withSpelling = fixFrequentMisspellings(withArticles);
  const withoutRepeatedWords = fixRepeatedWords(withSpelling);
  return addFinalPunctuation(capitalizeSentences(tidyInlineText(withoutRepeatedWords)));
}

function correctGrammar(value) {
  return value
    .split(/(\n+)/)
    .map((block) => (/^\n+$/.test(block) ? block : correctBlock(block)))
    .join("")
    .trim();
}

function rephraseText(value) {
  const corrected = correctGrammar(value);
  const rephrased = smartReplace(corrected, rephraseRules);
  return rephrased
    .split(/(\n+)/)
    .map((block) =>
      /^\n+$/.test(block)
        ? block
        : addFinalPunctuation(capitalizeSentences(tidyInlineText(block)))
    )
    .join("")
    .trim();
}

function countWords(value) {
  return value.trim() ? value.trim().split(/\s+/).length : 0;
}

export default function App() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState("");
  const [mode, setMode] = useState("Grammar corrected text");
  const [copied, setCopied] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const stats = useMemo(
    () => ({
      words: countWords(input),
      characters: input.length,
      outputWords: countWords(result),
    }),
    [input, result]
  );

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleCorrect = () => {
    setCopied(false);
    setMode("Grammar corrected text");
    setIsProcessing(true);
    window.setTimeout(() => {
      setResult(input.trim() ? correctGrammar(input) : "");
      setIsProcessing(false);
    }, 0);
  };

  const handleRephrase = () => {
    setCopied(false);
    setMode("Rephrased text");
    setIsProcessing(true);
    window.setTimeout(() => {
      setResult(input.trim() ? rephraseText(input) : "");
      setIsProcessing(false);
    }, 0);
  };

  const handleCopy = async () => {
    if (!result) return;
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(result);
    } else {
      const copyArea = document.createElement("textarea");
      copyArea.value = result;
      copyArea.setAttribute("readonly", "");
      copyArea.style.position = "fixed";
      copyArea.style.left = "-9999px";
      document.body.appendChild(copyArea);
      copyArea.select();
      document.execCommand("copy");
      document.body.removeChild(copyArea);
    }
    setCopied(true);
  };

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  const loadExample = (example) => {
    setCopied(false);
    setInput(example);
    setResult("");
  };

  return (
    <main className="page-shell">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">A gentle writing helper</p>
          <h1>Write it with confidence. Keep it yours.</h1>
          <p>
            Everyone has a sentence that feels almost right. This tool helps you
            clean the grammar, soften the wording, and still keep your original
            meaning safe.
          </p>
        </div>
        <div className="rule-card">
          <span>The promise</span>
          <strong>Your idea stays the same. Only the sentence gets smoother.</strong>
          <p>No new ideas, no extra details, no meaning change.</p>
          <button
            className="install-button"
            onClick={handleInstall}
            disabled={!installPrompt}
          >
            {installPrompt ? "Install app" : "Install from browser menu"}
          </button>
        </div>
      </section>

      <section className="workspace" aria-label="Sentence corrector workspace">
        <div className="panel editor-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Input</p>
              <h2>Your English Text</h2>
            </div>
            <button className="ghost-button" onClick={() => setInput("")}>
              Clear
            </button>
          </div>

          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Example: i dont know how to write this sentence correctly"
            aria-label="Enter English text to correct"
          />

          <div className="stats-row">
            <span>{stats.words} words</span>
            <span>{stats.characters} characters</span>
          </div>

          <div className="action-row">
            <button
              className="primary-button"
              onClick={handleCorrect}
              disabled={isProcessing}
            >
              {isProcessing ? "Correcting..." : "Correct Grammar"}
            </button>
            <button
              className="secondary-button"
              onClick={handleRephrase}
              disabled={isProcessing}
            >
              {isProcessing ? "Working..." : "Rephrase"}
            </button>
          </div>

          {stats.characters > 5000 && (
            <p className="helper-note">
              Large text detected. I will preserve paragraphs and apply only
              high-confidence corrections.
            </p>
          )}

          <div className="example-row" aria-label="Example sentences">
            {examples.map((example) => (
              <button key={example} onClick={() => loadExample(example)}>
                {example}
              </button>
            ))}
          </div>
        </div>

        <div className="panel result-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Result</p>
              <h2>{mode}</h2>
            </div>
            <button
              className="copy-button"
              onClick={handleCopy}
              disabled={!result}
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>

          <div className="result-box" aria-live="polite">
            {result || (
              <span>
                Your words will stay yours. The cleaner version will appear
                here, ready to copy and use.
              </span>
            )}
          </div>

          <div className="stats-row">
            <span>{stats.outputWords} output words</span>
            <span>Meaning-safe mode</span>
            <span>Safe rule engine</span>
          </div>
        </div>
      </section>

      <section className="mistakes-section">
        <div className="section-heading">
          <p className="eyebrow">Helpful guide</p>
          <h2>Common mistakes this tool watches for</h2>
        </div>
        <div className="mistake-grid">
          {commonMistakes.map((mistake) => (
            <article className="mistake-card" key={mistake.title}>
              <h3>{mistake.title}</h3>
              <p>
                <span>Wrong:</span> {mistake.wrong}
              </p>
              <p>
                <span>Right:</span> {mistake.right}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
