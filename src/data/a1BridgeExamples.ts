import type { A1Example } from "./a1GrammarUnits";

/**
 * Extra everyday sentences the learner hears and says in the pronounce steps.
 * They teach the content words that later practice questions use.
 */
export const A1_BRIDGE: Record<string, A1Example[]> = {
  "a1-word-order": [
    { en: "Tell me about yourself. I am a student.", tr: "Bana kendinden bahset. Ben öğrenciyim." },
    { en: "He plays tennis on Saturdays.", tr: "O cumartesileri tenis oynar." },
    { en: "I see my friends on Saturdays.", tr: "Cumartesileri arkadaşlarımı görürüm." },
  ],
  "a1-be": [
    { en: "I am from Turkey.", tr: "Ben Türkiye'denim." },
    { en: "He is my brother.", tr: "O benim erkek kardeşim." },
    { en: "I am fine, thank you.", tr: "İyiyim, teşekkürler." },
    { en: "She is in the kitchen.", tr: "O mutfakta." },
    { en: "I want some tea.", tr: "Biraz çay istiyorum." },
    { en: "My age is twenty.", tr: "Yaşım yirmi." },
  ],
  "a1-have-there": [
    { en: "She has long hair.", tr: "Onun uzun saçı var." },
    { en: "There are ten students in the class.", tr: "Sınıfta on öğrenci var." },
    { en: "There is a sofa in the room.", tr: "Odada bir koltuk var." },
    { en: "There is milk in the fridge.", tr: "Buzdolabında süt var." },
    { en: "I have a bike.", tr: "Benim bir bisikletim var." },
  ],
  "a1-present-simple": [
    { en: "She works in a hospital.", tr: "O bir hastanede çalışır." },
    { en: "I drink milk every day.", tr: "Her gün süt içerim." },
    { en: "He doesn't eat meat.", tr: "O et yemez." },
    { en: "We go to the cinema on Friday.", tr: "Cuma günü sinemaya gideriz." },
    { en: "I study in the evening.", tr: "Akşamları ders çalışırım." },
    { en: "The bus leaves at eight.", tr: "Otobüs sekizde kalkar." },
    { en: "I stay at home on Sundays.", tr: "Pazarları evde kalırım." },
    { en: "What time does the shop open?", tr: "Dükkân saat kaçta açılır?" },
  ],
  "a1-present-continuous": [
    { en: "The baby is sleeping.", tr: "Bebek uyuyor." },
    { en: "We are watching a film.", tr: "Bir film izliyoruz." },
    { en: "Someone is knocking on the door.", tr: "Biri kapıyı çalıyor." },
    { en: "Take an umbrella. It is raining.", tr: "Şemsiye al. Yağmur yağıyor." },
  ],
  "a1-questions-possessives": [
    { en: "Is the blue bag yours?", tr: "Mavi çanta senin mi?" },
    { en: "Is the bank far? No, it is over there.", tr: "Banka uzak mı? Hayır, şurada." },
    { en: "Why are you sad?", tr: "Neden üzgünsün?" },
  ],
  "a1-can-imperatives": [
    { en: "She can play the piano.", tr: "O piyano çalabilir." },
    { en: "Close the door, please.", tr: "Lütfen kapıyı kapat." },
    { en: "He can play tennis.", tr: "O tenis oynayabilir." },
    { en: "Humans can't fly, but birds can fly.", tr: "İnsanlar uçamaz ama kuşlar uçabilir." },
    { en: "Can you come next week?", tr: "Gelecek hafta gelebilir misin?" },
    { en: "Can I sit here? Of course!", tr: "Buraya oturabilir miyim? Tabii ki!" },
  ],
  "a1-prepositions-frequency": [
    { en: "I wake up at seven.", tr: "Yedide uyanırım." },
    { en: "My birthday is in June.", tr: "Doğum günüm haziranda." },
    { en: "I go to the cinema on Saturday.", tr: "Cumartesi sinemaya giderim." },
  ],
};

/** Node 1 sentences: they teach the words that the first practice questions use. */
export const A1_BRIDGE_N1: Record<string, A1Example[]> = {
  "a1-word-order": [
    { en: "I eat an apple.", tr: "Bir elma yerim." },
    { en: "He eats slowly.", tr: "O yavaş yer." },
    { en: "She cooks dinner at six.", tr: "O altıda akşam yemeği pişirir." },
  ],
  "a1-be": [{ en: "I am fine, thanks.", tr: "İyiyim, teşekkürler." }],
  "a1-have-there": [
    { en: "She has long hair.", tr: "Onun uzun saçı var." },
    { en: "I have a pen.", tr: "Benim bir kalemim var." },
  ],
  "a1-present-simple": [
    { en: "I stay at home on Sundays.", tr: "Pazarları evde kalırım." },
    { en: "My father works at a bank.", tr: "Babam bankada çalışır." },
  ],
  "a1-present-continuous": [
    { en: "The baby is sleeping.", tr: "Bebek uyuyor." },
    { en: "I know the answer.", tr: "Cevabı biliyorum." },
  ],
  "a1-questions-possessives": [
    { en: "Is the bank far? No, it is over there.", tr: "Banka uzak mı? Hayır, şurada." },
    { en: "These are my shoes.", tr: "Bunlar benim ayakkabılarım." },
  ],
  "a1-can-imperatives": [
    { en: "She can play the piano.", tr: "O piyano çalabilir." },
    { en: "Can you come next week?", tr: "Gelecek hafta gelebilir misin?" },
    { en: "The room is at the end of the corridor.", tr: "Oda koridorun sonunda." },
  ],
  "a1-prepositions-frequency": [
    { en: "I wake up at six.", tr: "Altıda uyanırım." },
    { en: "My birthday is in June.", tr: "Doğum günüm haziranda." },
    { en: "I sometimes go out on Friday.", tr: "Bazen cuma günü dışarı çıkarım." },
  ],
};
