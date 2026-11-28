/** More everyday idioms with Turkish meanings, graded A1 to C1. */
import type { Entry } from "./library";
import type { Level } from "./levels";

// Rows: idiom|Turkish|English meaning|example|example Turkish
function level(lv: Level, group: string, rows: string[]): Entry[] {
  return rows.map((r) => {
    const [term, tr, def, example, exampleTr] = r.split("|");
    return { level: lv, group, term, tr, note: `${def} → ${tr}`, example, exampleTr };
  });
}

const DAILY = "Daily life / Günlük hayat";
const WORK = "Work & study / İş ve okul";
const PEOPLE = "People & feelings / İnsanlar ve duygular";

export const MORE_IDIOMS: Entry[] = [
  ...level("A1", DAILY, [
    "all right|tamam, iyi|okay|Are you all right?|İyi misin?",
    "of course|tabii ki|certainly|Of course you can come.|Tabii gelebilirsin.",
    "see you later|sonra görüşürüz|goodbye for now|I have to go. See you later!|Gitmeliyim. Görüşürüz!",
    "never mind|boş ver|it is not important|Never mind, I found it.|Boş ver, buldum.",
    "good luck|bol şans|I hope you succeed|Good luck in your exam!|Sınavda bol şans!",
    "take care|kendine iyi bak|a friendly goodbye|Bye, take care.|Hoşça kal, kendine iyi bak.",
    "hang on|bekle bir saniye|wait a moment|Hang on, I'm coming.|Bekle, geliyorum.",
    "no way|olamaz|I can't believe it|No way! Is that true?|Olamaz! Gerçek mi?",
  ]),
  ...level("A1", PEOPLE, [
    "feel blue|keyifsiz olmak|feel sad|I feel blue today.|Bugün keyfim yok.",
    "big heart|iyi kalplilik|a very kind nature|She has a big heart.|Çok iyi kalplidir.",
  ]),
  ...level("A2", DAILY, [
    "once in a while|arada sırada|occasionally|We eat out once in a while.|Arada sırada dışarıda yeriz.",
    "make up your mind|karar ver|decide|Make up your mind: tea or coffee?|Karar ver: çay mı kahve mi?",
    "in a hurry|acelesi olmak|needing to be quick|Sorry, I'm in a hurry.|Üzgünüm, acelem var.",
    "for now|şimdilik|temporarily|That's enough for now.|Şimdilik yeter.",
    "just in case|ne olur ne olmaz|to be safe|Take an umbrella, just in case.|Ne olur ne olmaz, şemsiye al.",
  ]),
  ...level("A2", PEOPLE, [
    "cheer up|neşelen|become happier|Cheer up! It's Friday.|Neşelen! Bugün cuma.",
    "get on well|iyi anlaşmak|have a good relationship|We get on well.|İyi anlaşırız.",
    "pull someone's leg|takılmak, şaka yapmak|joke with someone|Are you pulling my leg?|Benimle dalga mı geçiyorsun?",
  ]),
  ...level("B1", DAILY, [
    "better late than never|geç olsun güç olmasın|late is better than not at all|You came! Better late than never.|Geldin! Geç olsun güç olmasın.",
    "out of the blue|durup dururken|unexpectedly|He called me out of the blue.|Durup dururken aradı.",
    "on the go|koşuşturma içinde|very busy|I've been on the go all day.|Bütün gün koşturdum.",
    "sleep on it|bir gece düşünmek|decide tomorrow|Let me sleep on it.|Bir gece düşüneyim.",
  ]),
  ...level("B1", WORK, [
    "learn the ropes|işi öğrenmek|learn how a job works|I'm still learning the ropes.|Hâlâ işi öğreniyorum.",
    "up in the air|belirsiz|not decided|Our plans are still up in the air.|Planlar hâlâ belirsiz.",
    "keep an eye on|göz kulak olmak|watch carefully|Can you keep an eye on my bag?|Çantama göz kulak olur musun?",
  ]),
  ...level("B2", DAILY, [
    "the last straw|bardağı taşıran damla|the final problem that is too much|That email was the last straw.|O e-posta bardağı taşırdı.",
    "cut corners|baştan savma yapmak|do something cheaply or badly|Don't cut corners on safety.|Güvenlikte baştan savma yapma.",
    "a blessing in disguise|her işte bir hayır|bad luck that turns out well|Losing that job was a blessing in disguise.|O işi kaybetmem hayırlı oldu.",
    "miss the boat|treni kaçırmak|lose an opportunity|Apply now or you'll miss the boat.|Şimdi başvur, yoksa fırsat kaçar.",
  ]),
  ...level("B2", WORK, [
    "touch base|kısaca görüşmek|make brief contact|Let's touch base on Monday.|Pazartesi kısaca görüşelim.",
    "in the long run|uzun vadede|eventually|It will save money in the long run.|Uzun vadede tasarruf sağlar.",
    "back to the drawing board|başa dönmek|start planning again|The plan failed, so it's back to the drawing board.|Plan tutmadı, başa döndük.",
  ]),
  ...level("B2", PEOPLE, [
    "beat around the bush|lafı dolandırmak|avoid the main point|Stop beating around the bush.|Lafı dolandırma.",
    "let off steam|stres atmak|release tension|I run to let off steam.|Stres atmak için koşarım.",
  ]),
  ...level("C1", DAILY, [
    "a double-edged sword|iki ucu keskin bıçak|something with both benefits and harm|Fame is a double-edged sword.|Şöhret iki ucu keskin bıçaktır.",
    "the tip of the iceberg|buzdağının görünen kısmı|a small part of a bigger problem|These complaints are the tip of the iceberg.|Bu şikâyetler buzdağının görünen kısmı.",
    "throw caution to the wind|riski göze almak|act boldly|She threw caution to the wind and resigned.|Riski göze alıp istifa etti.",
  ]),
  ...level("C1", WORK, [
    "toe the line|kurallara uymak|obey the official position|He refused to toe the line.|Çizgiye uymayı reddetti.",
    "hedge your bets|işi sağlama almak|protect yourself against loss|Investors are hedging their bets.|Yatırımcılar işi sağlama alıyor.",
    "play devil's advocate|şeytanın avukatlığını yapmak|argue the opposite on purpose|Let me play devil's advocate.|Şeytanın avukatlığını yapayım.",
  ]),
  ...level("C1", PEOPLE, [
    "wear your heart on your sleeve|duygularını belli etmek|show feelings openly|He wears his heart on his sleeve.|Duygularını saklamaz.",
    "give the benefit of the doubt|iyi niyet göstermek|trust without proof|I'll give her the benefit of the doubt.|Ona şimdilik inanacağım.",
  ]),
];
