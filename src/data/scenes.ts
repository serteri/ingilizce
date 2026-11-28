/** Real-life conversation scenes for each level. */
import type { Snippet } from "./grammar";
import { LEVELS, type Level } from "./levels";
import { templateScenes } from "./sceneTemplates";

// Rows: speaker|English|Turkish
function scene(title: string, explanation: string, rows: string[]): Snippet {
  return {
    title,
    explanation,
    lines: rows.map((r) => {
      const [who, text, tr] = r.split("|");
      return { who, text, tr };
    }),
  };
}

const FEATURED: Record<Level, Snippet[]> = {
  A1: [
    scene("☕ Kafede sipariş", "Kibar sipariş için 'Can I have ...?' kullanılır.", [
      "A|Hello! What would you like?|Merhaba! Ne istersiniz?",
      "B|Can I have a coffee, please?|Bir kahve alabilir miyim?",
      "A|Large or small?|Büyük mü küçük mü?",
      "B|Small, please.|Küçük, lütfen.",
      "A|That is three pounds.|Üç sterlin.",
      "B|Here you are. Thank you.|Buyurun. Teşekkürler.",
    ]),
    scene("👋 Tanışma", "be fiiliyle kendini tanıt.", [
      "A|Hi, I am Tom. What is your name?|Merhaba, ben Tom. Adın ne?",
      "B|My name is Elif.|Adım Elif.",
      "A|Where are you from?|Nerelisin?",
      "B|I am from Turkey.|Türkiyeliyim.",
      "A|Nice to meet you.|Tanıştığımıza memnun oldum.",
      "B|Nice to meet you too.|Ben de memnun oldum.",
    ]),
  ],
  A2: [
    scene("🚆 Bilet alma", "Zaman ve fiyat sormayı çalış.", [
      "A|Can I help you?|Yardımcı olabilir miyim?",
      "B|I need a ticket to London, please.|Londra'ya bir bilet lazım.",
      "A|Single or return?|Tek yön mü gidiş-dönüş mü?",
      "B|Return. What time is the next train?|Gidiş-dönüş. Sonraki tren kaçta?",
      "A|It leaves at ten from platform two.|Onda ikinci perondan kalkıyor.",
      "B|Great, I will take it.|Harika, alıyorum.",
    ]),
    scene("🗓 Hafta sonu sohbeti", "Geçmiş ve planları anlat.", [
      "A|What did you do last weekend?|Geçen hafta sonu ne yaptın?",
      "B|I visited my cousin by the sea.|Deniz kenarındaki kuzenimi ziyaret ettim.",
      "A|Sounds nice. Was it warm?|Güzelmiş. Hava sıcak mıydı?",
      "B|Yes, we swam every day.|Evet, her gün yüzdük.",
      "A|I am going to go there in July.|Temmuzda oraya gideceğim.",
    ]),
  ],
  B1: [
    scene("💼 İşte yardım isteme", "Kibar istek ve süreç anlatımı.", [
      "A|Have you got a minute?|Bir dakikan var mı?",
      "B|Sure. What's the problem?|Tabii. Sorun ne?",
      "A|I've been trying to open this file all morning.|Bütün sabahtır bu dosyayı açmaya çalışıyorum.",
      "B|Have you tried restarting your computer?|Bilgisayarı yeniden başlatmayı denedin mi?",
      "A|Not yet. I was worried about losing my work.|Henüz değil. Çalışmamı kaybetmekten korktum.",
      "B|Save it first, and then we'll have a look.|Önce kaydet, sonra bakalım.",
    ]),
    scene("🏨 Otelde sorun", "Nazikçe şikâyet etme.", [
      "A|Good evening. How can I help?|İyi akşamlar. Nasıl yardımcı olabilirim?",
      "B|I'm afraid the air conditioning in my room isn't working.|Maalesef odamdaki klima çalışmıyor.",
      "A|I'm sorry. Would you like to change rooms?|Üzgünüm. Oda değiştirmek ister misiniz?",
      "B|If it's possible, that would be great.|Mümkünse harika olur.",
      "A|I'll have your bags moved right away.|Valizlerinizi hemen taşıtırım.",
    ]),
  ],
  B2: [
    scene("🤝 Teslim tarihini konuşma", "Pazarlık ve koşul cümleleri.", [
      "A|We were hoping to receive the design by Monday.|Tasarımı pazartesiye kadar almayı umuyorduk.",
      "B|That's tight. If we had one more day, we could test it properly.|Bu sıkışık. Bir gün daha olsa düzgünce test ederdik.",
      "A|The client was told it would be ready on Monday.|Müşteriye pazartesi hazır olacağı söylendi.",
      "B|In that case, what if we sent a first version then?|O halde pazartesi ilk sürümü yollasak?",
      "A|That sounds like a reasonable compromise.|Makul bir orta yol gibi.",
    ]),
    scene("🍽 Arkadaşla tartışma", "Görüş belirtme ve nazikçe itiraz.", [
      "A|Do you think working from home is better?|Sence evden çalışmak daha mı iyi?",
      "B|It depends. I get more done, but I miss the people.|Duruma bağlı. Daha çok iş yapıyorum ama insanları özlüyorum.",
      "A|I see your point, though I couldn't go back to commuting.|Haklısın ama ben yol çilesine dönemem.",
      "B|Fair enough. A mixed week might suit us both.|Haklısın. Karma bir hafta ikimize de uyabilir.",
    ]),
  ],
  C1: [
    scene("📊 Yönetim toplantısı", "Resmi vurgu ve ihtiyatlı dil.", [
      "A|Before we commit, could you walk us through the risks?|Karar vermeden önce riskleri anlatır mısın?",
      "B|Certainly. What concerns me most is the timeline.|Elbette. Beni en çok takvim kaygılandırıyor.",
      "A|Surely we've allowed enough contingency?|Yeterli pay bırakmadık mı?",
      "B|Not quite. Had we started in March, I'd be far more relaxed.|Tam değil. Martta başlasaydık çok daha rahat olurdum.",
      "A|So what would you propose?|Peki ne önerirsin?",
      "B|I'd suggest phasing the rollout and reviewing it monthly.|Yayılımı aşamalara bölüp aylık gözden geçirmeyi öneririm.",
    ]),
    scene("✈️ Aksayan seyahat", "Nazik ama kararlı talep.", [
      "A|I'm afraid your connecting flight has been cancelled.|Maalesef aktarma uçuşunuz iptal edildi.",
      "B|I see. Could you tell me what alternatives are available?|Anlıyorum. Hangi seçenekler var?",
      "A|The earliest seat is tomorrow afternoon.|En erken koltuk yarın öğleden sonra.",
      "B|That won't do, I'm afraid. Is there any chance of rerouting me tonight?|Bu olmaz. Beni bu gece başka rotadan gönderme şansı var mı?",
      "A|Let me see what I can arrange.|Neler ayarlayabileceğime bakayım.",
    ]),
  ],
};

/** Two longer hand-written scenes followed by thirty situation scenes. */
export const SCENES = Object.fromEntries(
  LEVELS.map((l) => [l, [...FEATURED[l], ...templateScenes(l)]]),
) as Record<Level, Snippet[]>;
