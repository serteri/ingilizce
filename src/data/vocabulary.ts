/** Core bilingual vocabulary per level, with IPA. */
import type { Level } from "./levels";
import { WORD_BANK } from "./wordBank";
import type { CardWord } from "./wordExtras";
import { LESSONS, sortWords, type Word } from "./lessons";

// Rows: word|IPA|Turkish|example
function words(difficulty: Word["difficulty"], rows: string[]): Word[] {
  return rows.map((r) => {
    const [word, ipa, tr, example] = r.split("|");
    return { word, ipa, tr, example, difficulty };
  });
}

const CORE: Record<Level, Word[]> = {
  A1: words("easy", [
    "water|/ˈwɔːtər/|su|Can I have some water?",
    "house|/haʊs/|ev|My house is small.",
    "friend|/frend/|arkadaş|She is my best friend.",
    "family|/ˈfæməli/|aile|My family is big.",
    "school|/skuːl/|okul|The school is near here.",
    "work|/wɜːrk/|çalışmak, iş|I work every day.",
    "eat|/iːt/|yemek|We eat at seven.",
    "drink|/drɪŋk/|içmek|I drink tea.",
    "morning|/ˈmɔːrnɪŋ/|sabah|Good morning!",
    "buy|/baɪ/|satın almak|I want to buy bread.",
    "book|/bʊk/|kitap|This is my book.",
    "food|/fuːd/|yiyecek|The food is good.",
    "city|/ˈsɪti/|şehir|I live in a big city.",
    "car|/kɑːr/|araba|Her car is red.",
    "day|/deɪ/|gün|Have a nice day!",
    "night|/naɪt/|gece|Good night!",
    "name|/neɪm/|isim|My name is Ali.",
    "go|/ɡoʊ/|gitmek|I go to work by bus.",
    "come|/kʌm/|gelmek|Come with me.",
    "read|/riːd/|okumak|I read every night.",
    "write|/raɪt/|yazmak|Please write your name.",
    "open|/ˈoʊpən/|açmak, açık|Open the door, please.",
    "new|/nuː/|yeni|I have a new phone.",
    "old|/oʊld/|eski, yaşlı|This house is old.",
    "money|/ˈmʌni/|para|I need some money.",
  ]),
  A2: words("easy", [
    "journey|/ˈdʒɜːrni/|yolculuk|The journey takes two hours.",
    "ticket|/ˈtɪkɪt/|bilet|I booked a ticket online.",
    "weather|/ˈweðər/|hava durumu|The weather is lovely.",
    "invite|/ɪnˈvaɪt/|davet etmek|They invited us to dinner.",
    "borrow|/ˈbɑːroʊ/|ödünç almak|Can I borrow your pen?",
    "decide|/dɪˈsaɪd/|karar vermek|We decided to leave.",
    "healthy|/ˈhelθi/|sağlıklı|She eats healthy food.",
    "neighbour|/ˈneɪbər/|komşu|Our neighbour is friendly.",
    "arrive|/əˈraɪv/|varmak|The bus arrives at noon.",
    "receipt|/rɪˈsiːt/|fiş, makbuz|Keep the receipt.",
  ]),
  B1: words("medium", [
    "achieve|/əˈtʃiːv/|başarmak|You can achieve your goals.",
    "deadline|/ˈdedlaɪn/|son teslim tarihi|The deadline is Friday.",
    "environment|/ɪnˈvaɪrənmənt/|çevre|We must protect the environment.",
    "recommend|/ˌrekəˈmend/|tavsiye etmek|Can you recommend a hotel?",
    "experience|/ɪkˈspɪriəns/|deneyim|It was a great experience.",
    "improve|/ɪmˈpruːv/|geliştirmek|I want to improve my English.",
    "complain|/kəmˈpleɪn/|şikâyet etmek|He complained about the noise.",
    "opportunity|/ˌɑːpərˈtuːnəti/|fırsat|This is a good opportunity.",
  ]),
  B2: words("hard", [
    "negotiate|/nɪˈɡoʊʃieɪt/|pazarlık etmek, görüşmek|We negotiated a better price.",
    "reluctant|/rɪˈlʌktənt/|isteksiz|She was reluctant to speak.",
    "consequence|/ˈkɑːnsɪkwens/|sonuç|Think about the consequences.",
    "thorough|/ˈθɜːroʊ/|kapsamlı, titiz|They did a thorough check.",
    "acknowledge|/əkˈnɑːlɪdʒ/|kabul etmek|He acknowledged the problem.",
    "sustainable|/səˈsteɪnəbəl/|sürdürülebilir|We need sustainable energy.",
    "overcome|/ˌoʊvərˈkʌm/|üstesinden gelmek|She overcame her fear.",
    "ambiguous|/æmˈbɪɡjuəs/|belirsiz, iki anlamlı|The message was ambiguous.",
    "allocate|/ˈæləkeɪt/|tahsis etmek|We allocated more time.",
    "viable|/ˈvaɪəbəl/|uygulanabilir|Is it a viable plan?",
  ]),
  C1: words("hard", [
    "meticulous|/məˈtɪkjələs/|titiz|She keeps meticulous records.",
    "mitigate|/ˈmɪtɪɡeɪt/|hafifletmek|Steps were taken to mitigate the risk.",
    "pragmatic|/præɡˈmætɪk/|faydacı, gerçekçi|We need a pragmatic solution.",
    "scrutinise|/ˈskruːtənaɪz/|incelemek|The board will scrutinise the figures.",
    "discrepancy|/dɪˈskrepənsi/|tutarsızlık|There is a discrepancy in the totals.",
    "unprecedented|/ʌnˈpresɪdentɪd/|benzeri görülmemiş|Demand reached an unprecedented level.",
    "bolster|/ˈboʊlstər/|desteklemek, güçlendirmek|The news bolstered confidence.",
    "concede|/kənˈsiːd/|kabul etmek, teslim etmek|He conceded that I was right.",
    "nuance|/ˈnuːɑːns/|ince fark|Translation can miss nuance.",
    "resilient|/rɪˈzɪliənt/|dayanıklı, çabuk toparlanan|Children are remarkably resilient.",
    "feasible|/ˈfiːzəbəl/|yapılabilir|Is the schedule feasible?",
    "advocate|/ˈædvəkeɪt/|savunmak|Many advocate a shorter week.",
  ]),
};

// Words from the speaking lessons join the level that matches their difficulty.
const FROM_LESSONS: Record<Word["difficulty"], Level> = { easy: "A2", medium: "B1", hard: "B2" };

const DIFFICULTY: Record<Level, Word["difficulty"]> = {
  A1: "easy",
  A2: "easy",
  B1: "medium",
  B2: "hard",
  C1: "hard",
};

function bank(level: Level): CardWord[] {
  return WORD_BANK[level].map((row) => {
    const [word, ipa, tr, kind, frame, example] = row.split("|");
    return { word, ipa, tr, kind: kind as CardWord["kind"], frame, example, difficulty: DIFFICULTY[level] };
  });
}

/** Easy-to-hard cards of one level, without duplicates. */
export function levelWords(level: Level): CardWord[] {
  const extra = sortWords(LESSONS.flatMap((l) => l.words)).filter(
    (w) => FROM_LESSONS[w.difficulty] === level,
  );
  const merged = new Map<string, CardWord>();
  // A bank row adds sentence patterns to a core card with the same word.
  for (const w of [...CORE[level], ...bank(level), ...extra]) {
    const old = merged.get(w.word);
    merged.set(w.word, old ? { ...w, ...old, kind: old.kind ?? (w as CardWord).kind, frame: old.frame ?? (w as CardWord).frame } : w);
  }
  return [...merged.values()];
}
