import { readStore, writeStore } from '../app/storage';

/**
 * Letters from Khaled to Sama. Chapter IV shows one of these each time it is opened,
 * and never the same one twice in a row.
 * Every letter is a short paragraph set: warm, respectful, and about her, never about anyone else.
 */
export interface Letter {
  ar: string[];
  en: string[];
}

export const LETTERS: Letter[] = [
  {
    ar: [
      'في حاجات كتير إنتي بتعمليها وإنتي فاكراها عادية، وأنا شايفها كبيرة.',
      'اجتهادك، وإنك تكمّلي حتى وإنتي تعبانة، دول حاجتين بيخلّوني أفتخر إني واقف جنبك.',
    ],
    en: [
      'There are things you do and think are ordinary, and I see them as big.',
      'Your effort, and the way you keep going even when you are tired, are why I am proud to stand beside you.',
    ],
  },
  {
    ar: [
      'يارب أيامك تبقى هادية، ويكون فيها مساحة كفاية إنك ترتاحي من غير ما حد يستعجلك.',
      'ولو الدنيا زحمت يوم، افتكري إنك مش مضطرة تحلّي كل حاجة في نفس اللحظة.',
    ],
    en: [
      'May your days be calm, with enough room to rest without anyone rushing you.',
      'And if the world gets crowded one day, remember you do not have to solve everything at once.',
    ],
  },
  {
    ar: [
      'ضحكتك أحلى حاجة في اليوم بتاعي، ومش بقولها مجاملة.',
      'فضلّي تضحكي بنفس الطريقة، حتى لو على حاجة تافهة.',
      'الضحكة دي بتغيّر الجو كله، وبتخلّي أي يوم تقيل أخف.',
    ],
    en: [
      'Your laugh is the best part of my day, and I am not saying that to be polite.',
      'Keep laughing the same way, even at something silly.',
      'That laugh changes the whole room and makes any heavy day lighter.',
    ],
  },
  {
    ar: [
      'أنا بحترم عقلك قبل أي حاجة. طريقة تفكيرك، ورأيك اللي مش بيمشي ورا حد، دول حاجتين بستفيد منهم بجد.',
      'كمّلي في اللي إنتي مؤمنة بيه، ولو حد قالك إنه صعب متسمعيش.',
      'وأنا أول واحد هيساندك، وهفضل أقول للناس إني فخور بيكي.',
    ],
    en: [
      'I respect your mind before anything else. The way you think, and an opinion that does not just follow the crowd, are two things I genuinely learn from.',
      'Keep going after what you believe in, and if someone tells you it is too hard, do not listen.',
      'I will be the first to support it, and I will keep telling people how proud I am of you.',
    ],
  },
  {
    ar: [
      'مش لازم تبقى قوية طول الوقت. لما اليوم يبقى تقيل، قوليلي وأنا هسمعك، من غير ما أحاول أصلّح كل حاجة على طول.',
      'وجودي جنبك مش عشان أقولك إنتي تعملي إيه، هو عشان متبقّيش لوحدك.',
    ],
    en: [
      'You do not have to be strong all the time. When the day is heavy, tell me and I will listen, without rushing to fix everything.',
      'I am beside you not to tell you what to do, but so you are not alone.',
    ],
  },
  {
    ar: [
      'الغرفة دي اتعملت عشانك، وكل مرة بضيف فيها حاجة بكتشف إن الحاجة الحقيقية هي إنك موجودة.',
      'شكرًا إنك بتردي، وبتحكي، وبتخلّي الحاجات العادية يبقى ليها طعم.',
    ],
    en: [
      'This room was built for you, and every time I add something to it I find that the real thing is you being here.',
      'Thank you for replying, for talking, and for making ordinary things taste better.',
    ],
  },
  {
    ar: [
      'متستعجليش على نفسك. إنتي في المكان الصح وفي التوقيت الصح، حتى لو الطريق لسه باين طويل.',
      'أنا شايف إنتي بتتقدمي قد إيه، حتى في الأيام اللي إنتي مش شايفاها.',
    ],
    en: [
      'Do not rush yourself. You are in the right place at the right time, even when the road still looks long.',
      'I can see how far you are moving, even on the days you cannot see it.',
    ],
  },
  {
    ar: [
      'يارب يباركلك في صحتك، وفي أهلك، وفي كل خطوة جاية.',
      'ويارب تبقى مبسوطة من جواكي، مش بس مبتسمة للناس.',
      'الفرق بين الاتنين هو اللي يهمني.',
    ],
    en: [
      'May God bless your health, your family, and every step ahead.',
      'And may you be happy on the inside, not just smiling for people.',
      'The difference between the two is what matters to me.',
    ],
  },
  {
    ar: [
      'أحلى حاجة فيكي إن الواحد بيرتاح وهو معاكي. مش محتاج يتكلّف ولا يمثّل ولا يختار كلامه.',
      'الإحساس ده نادر، ومش ناوي أسيبه يضيع.',
    ],
    en: [
      'The best thing about you is how easy it is to rest around you. No pretending, no performing, no choosing every word.',
      'That feeling is rare, and I am not letting it go.',
    ],
  },
  {
    ar: [
      'مش مستعجل على حاجة. عايز أمشي معاكي واحدة واحدة، ونبني حاجة تبقى على قدنا.',
      'وكل يوم نضيف فيه سطر جديد، يبقى كسبناه.',
      'والباقي مش مهم.',
    ],
    en: [
      'I am not in a hurry for anything. I want to walk with you step by step and build something that fits us.',
      'Every day we add a new line to it, we have won that day.',
      'The rest does not matter.',
    ],
  },
];

const LAST_LETTER_KEY = 'trr:letter:last';

/**
 * Picks the letter to show now. It never repeats the previous one, and the previous
 * pick is remembered on this device so a reload does not serve the same letter again.
 */
export function pickLetterIndex(): number {
  const total = LETTERS.length;
  if (total <= 1) return 0;

  const raw = readStore(LAST_LETTER_KEY);
  const parsed = raw === null ? Number.NaN : Number.parseInt(raw, 10);
  const last = Number.isInteger(parsed) && parsed >= 0 && parsed < total ? parsed : -1;

  let next = Math.floor(Math.random() * total);
  if (next === last) next = (next + 1 + Math.floor(Math.random() * (total - 1))) % total;

  writeStore(LAST_LETTER_KEY, String(next));
  return next;
}
