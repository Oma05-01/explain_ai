// Real tokenization using cl100k_base, the tokenizer behind GPT-4-era models.
// Every AI company uses its own tokenizer, but they all work this way.
// The tokenizer data (~1 MB) is loaded only when this checkpoint opens.

let encoderPromise = null;

export function loadTokenizer() {
  if (!encoderPromise) {
    encoderPromise = Promise.all([
      import("js-tiktoken/lite"),
      import("js-tiktoken/ranks/cl100k_base"),
    ]).then(([{ Tiktoken }, ranks]) => new Tiktoken(ranks.default));
  }
  return encoderPromise;
}

const strict = new TextDecoder("utf-8", { fatal: true });
const encoder = new TextEncoder();

// Turns text into display-ready pieces.
// Some tokens are only part of a letter (common for accented letters, e.g. Yoruba ọ́).
// Those can't be shown on their own, so we label them with the letter they belong to
// and mark them as a fragment.
export function tokenize(enc, text) {
  const ids = enc.encode(text);
  const pieces = ids.map((id) => enc.textMap.get(id) ?? new Uint8Array());

  // Byte range of every character in the original text.
  const chars = [];
  let pos = 0;
  for (const ch of text) {
    const len = encoder.encode(ch).length;
    chars.push({ ch, start: pos, end: pos + len });
    pos += len;
  }

  let byte = 0;
  return ids.map((id, i) => {
    const bytes = pieces[i];
    const start = byte;
    const end = byte + bytes.length;
    byte = end;

    let label;
    let fragment = false;
    try {
      label = strict.decode(bytes);
    } catch {
      fragment = true;
      label = chars
        .filter((c) => c.start < end && c.end > start)
        .map((c) => c.ch)
        .join("");
    }
    return { id, label: showable(label), fragment, leadingSpace: label.startsWith(" ") };
  });
}

// Make spaces and lone accent marks visible.
function showable(label) {
  let out = label.replace(/^ /, "␣");
  // A combining accent alone (e.g. U+0301) renders on nothing; put it on a dotted circle.
  if (/^\p{M}+$/u.test(out)) out = "◌" + out;
  return out;
}

export function countWords(text) {
  const m = text.trim().match(/\S+/g);
  return m ? m.length : 0;
}

// Label for one dictionary entry, for the "AI's dictionary" view.
export function pieceLabel(enc, id) {
  const bytes = enc.textMap.get(id);
  if (!bytes) return null;
  try {
    return showable(strict.decode(bytes));
  } catch {
    return "(part of a letter)";
  }
}

export function dictionarySize(enc) {
  return enc.textMap.size;
}
