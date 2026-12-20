// Hand-written chapter notes. Short on purpose: the verses and the classes carry the depth.
export type Bi = { en: string; kn: string };

export const chapterInfo: Record<number, { sa: string; iast: string; name: Bi; summary: Bi; keys: string[] }> = {
  1: {
    sa: 'अर्जुनविषादयोगः',
    iast: 'Arjuna Viṣāda Yoga',
    name: { en: "Arjuna's despair", kn: 'ಅರ್ಜುನನ ವಿಷಾದ' },
    summary: {
      en: 'Two armies face each other at Kurukshetra. Arjuna sees teachers and relatives on the other side, his bow slips, and he refuses to fight. The whole teaching starts here: from a person who is honestly stuck.',
      kn: 'ಕುರುಕ್ಷೇತ್ರದಲ್ಲಿ ಎರಡು ಸೇನೆಗಳು ಎದುರುಬದುರು ನಿಂತಿವೆ. ಎದುರು ಪಕ್ಷದಲ್ಲಿ ಗುರುಗಳು, ಬಂಧುಗಳನ್ನು ಕಂಡು ಅರ್ಜುನನ ಕೈಯಿಂದ ಬಿಲ್ಲು ಜಾರುತ್ತದೆ; ಯುದ್ಧ ಮಾಡುವುದಿಲ್ಲ ಎನ್ನುತ್ತಾನೆ. ಗೀತೆಯ ಬೋಧನೆ ಇಲ್ಲಿಂದ, ನಿಜವಾಗಿಯೂ ದಾರಿ ಕಾಣದೆ ನಿಂತ ಒಬ್ಬನಿಂದ, ಶುರುವಾಗುತ್ತದೆ.',
    },
    keys: ['1.1', '1.28', '1.47'],
  },
  2: {
    sa: 'साङ्ख्ययोगः',
    iast: 'Sāṅkhya Yoga',
    name: { en: 'Knowledge of the Self', kn: 'ಆತ್ಮಜ್ಞಾನ' },
    summary: {
      en: 'Arjuna asks to be taught. Krishna answers with the core of Vedanta: you are not the body that dies but the Self that is never born. Then karma yoga, acting without clinging to results, and a portrait of the person whose wisdom is steady (sthita-prajña).',
      kn: 'ಅರ್ಜುನ ಶಿಷ್ಯನಾಗಿ ಉಪದೇಶ ಕೇಳುತ್ತಾನೆ. ಕೃಷ್ಣನ ಉತ್ತರವೇ ವೇದಾಂತದ ಸಾರ: ಸಾಯುವ ದೇಹ ನೀನಲ್ಲ, ಹುಟ್ಟೇ ಇಲ್ಲದ ಆತ್ಮ ನೀನು. ನಂತರ ಕರ್ಮಯೋಗ, ಫಲಕ್ಕೆ ಅಂಟಿಕೊಳ್ಳದೆ ಕರ್ಮ ಮಾಡುವುದು; ಕೊನೆಗೆ ಸ್ಥಿತಪ್ರಜ್ಞನ ಲಕ್ಷಣಗಳು.',
    },
    keys: ['2.11', '2.20', '2.47', '2.70'],
  },
  3: {
    sa: 'कर्मयोगः',
    iast: 'Karma Yoga',
    name: { en: 'The way of action', kn: 'ಕರ್ಮಯೋಗ' },
    summary: {
      en: 'If knowledge is higher, why act? Because no one can stay without acting, and action done as an offering purifies the mind. The chapter ends on desire, the real enemy, and how to master it.',
      kn: 'ಜ್ಞಾನವೇ ಶ್ರೇಷ್ಠವಾದರೆ ಕರ್ಮ ಏಕೆ? ಏಕೆಂದರೆ ಯಾರೂ ಕರ್ಮ ಮಾಡದೆ ಇರಲಾರರು; ಅರ್ಪಣಭಾವದಿಂದ ಮಾಡಿದ ಕರ್ಮ ಮನಸ್ಸನ್ನು ಶುದ್ಧಗೊಳಿಸುತ್ತದೆ. ಅಧ್ಯಾಯ ಕಾಮವೆಂಬ ನಿಜವಾದ ಶತ್ರುವನ್ನು ಗೆಲ್ಲುವುದರೊಂದಿಗೆ ಮುಗಿಯುತ್ತದೆ.',
    },
    keys: ['3.5', '3.19', '3.35', '3.37'],
  },
  4: {
    sa: 'ज्ञानकर्मसंन्यासयोगः',
    iast: 'Jñāna Karma Saṃnyāsa Yoga',
    name: { en: 'Knowledge, action and renunciation', kn: 'ಜ್ಞಾನ, ಕರ್ಮ, ಸಂನ್ಯಾಸ' },
    summary: {
      en: 'Krishna says he comes age after age when dharma declines. He shows how to see "inaction in action": the knower acts but is not the doer. Every act becomes an offering into Brahman, and nothing purifies like knowledge.',
      kn: 'ಧರ್ಮ ಕುಸಿದಾಗ ಯುಗಯುಗದಲ್ಲೂ ತಾನು ಬರುತ್ತೇನೆ ಎನ್ನುತ್ತಾನೆ ಕೃಷ್ಣ. "ಕರ್ಮದಲ್ಲಿ ಅಕರ್ಮ" ನೋಡುವುದನ್ನು ಕಲಿಸುತ್ತಾನೆ: ಜ್ಞಾನಿ ಕರ್ಮ ಮಾಡುತ್ತಾನೆ, ಆದರೆ ಕರ್ತನಲ್ಲ. ಪ್ರತಿ ಕರ್ಮವೂ ಬ್ರಹ್ಮಾರ್ಪಣವಾಗುತ್ತದೆ; ಜ್ಞಾನಕ್ಕೆ ಸಮಾನವಾದ ಪವಿತ್ರವಿಲ್ಲ.',
    },
    keys: ['4.7', '4.8', '4.18', '4.24', '4.38'],
  },
  5: {
    sa: 'कर्मसंन्यासयोगः',
    iast: 'Karma Saṃnyāsa Yoga',
    name: { en: 'Renunciation of action', kn: 'ಕರ್ಮಸಂನ್ಯಾಸ' },
    summary: {
      en: 'Renouncing action and acting without attachment lead to the same goal. The wise see the same Self in a scholar, a cow, an elephant and a dog, and find a happiness that does not depend on the senses.',
      kn: 'ಕರ್ಮವನ್ನು ತ್ಯಜಿಸುವುದೂ, ಅಂಟಿಲ್ಲದೆ ಕರ್ಮ ಮಾಡುವುದೂ ಒಂದೇ ಗುರಿಗೆ ಒಯ್ಯುತ್ತವೆ. ಜ್ಞಾನಿ ಪಂಡಿತನಲ್ಲೂ ಹಸುವಿನಲ್ಲೂ ಆನೆಯಲ್ಲೂ ನಾಯಿಯಲ್ಲೂ ಒಂದೇ ಆತ್ಮವನ್ನು ಕಾಣುತ್ತಾನೆ; ಇಂದ್ರಿಯಗಳನ್ನು ಅವಲಂಬಿಸದ ಸುಖವನ್ನು ಪಡೆಯುತ್ತಾನೆ.',
    },
    keys: ['5.10', '5.18', '5.29'],
  },
  6: {
    sa: 'ध्यानयोगः',
    iast: 'Dhyāna Yoga',
    name: { en: 'Meditation', kn: 'ಧ್ಯಾನಯೋಗ' },
    summary: {
      en: 'Lift yourself by yourself: the mind is your friend or your enemy. Practical instructions for meditation, the seat, posture, food and sleep, and the reassurance that no sincere effort is ever lost.',
      kn: 'ನಿನ್ನನ್ನು ನೀನೇ ಮೇಲೆತ್ತಿಕೋ: ಮನಸ್ಸೇ ಮಿತ್ರ, ಮನಸ್ಸೇ ಶತ್ರು. ಧ್ಯಾನಕ್ಕೆ ಆಸನ, ಭಂಗಿ, ಆಹಾರ, ನಿದ್ರೆ ಕುರಿತು ಪ್ರಾಯೋಗಿಕ ಸೂಚನೆಗಳು; ಶ್ರದ್ಧೆಯಿಂದ ಮಾಡಿದ ಪ್ರಯತ್ನ ಎಂದೂ ವ್ಯರ್ಥವಾಗದು ಎಂಬ ಭರವಸೆ.',
    },
    keys: ['6.5', '6.6', '6.17', '6.35', '6.40'],
  },
  7: {
    sa: 'ज्ञानविज्ञानयोगः',
    iast: 'Jñāna Vijñāna Yoga',
    name: { en: 'Knowledge and realisation', kn: 'ಜ್ಞಾನ ಮತ್ತು ವಿಜ್ಞಾನ' },
    summary: {
      en: 'Krishna describes his lower nature (the elements, mind, ego) and higher nature (consciousness). Everything is strung on him like pearls on a thread. Maya is hard to cross, except for those who turn to him.',
      kn: 'ಕೃಷ್ಣ ತನ್ನ ಅಪರಾ ಪ್ರಕೃತಿ (ಪಂಚಭೂತ, ಮನಸ್ಸು, ಅಹಂಕಾರ) ಮತ್ತು ಪರಾ ಪ್ರಕೃತಿ (ಚೈತನ್ಯ) ಬಗ್ಗೆ ಹೇಳುತ್ತಾನೆ. ದಾರದಲ್ಲಿ ಮಣಿಗಳಂತೆ ಎಲ್ಲವೂ ಅವನಲ್ಲಿ ಪೋಣಿಸಲ್ಪಟ್ಟಿವೆ. ಮಾಯೆಯನ್ನು ದಾಟುವುದು ಕಷ್ಟ, ಅವನನ್ನು ಆಶ್ರಯಿಸಿದವರಿಗೆ ಬಿಟ್ಟು.',
    },
    keys: ['7.4', '7.5', '7.7', '7.14', '7.19'],
  },
  8: {
    sa: 'अक्षरब्रह्मयोगः',
    iast: 'Akṣara Brahma Yoga',
    name: { en: 'The imperishable Brahman', kn: 'ಅಕ್ಷರ ಬ್ರಹ್ಮ' },
    summary: {
      en: 'Arjuna asks what Brahman, karma and the Self are. Krishna explains that what one dwells on at the end is what one becomes, so remember him at all times, and describes the cycles of creation.',
      kn: 'ಬ್ರಹ್ಮ, ಕರ್ಮ, ಅಧ್ಯಾತ್ಮ ಎಂದರೇನು ಎಂದು ಅರ್ಜುನ ಕೇಳುತ್ತಾನೆ. ಅಂತ್ಯಕಾಲದಲ್ಲಿ ಏನನ್ನು ಸ್ಮರಿಸುತ್ತೇವೋ ಅದೇ ಆಗುತ್ತೇವೆ, ಆದ್ದರಿಂದ ಸದಾ ತನ್ನನ್ನು ಸ್ಮರಿಸು ಎನ್ನುತ್ತಾನೆ ಕೃಷ್ಣ; ಸೃಷ್ಟಿಯ ಚಕ್ರಗಳನ್ನೂ ವಿವರಿಸುತ್ತಾನೆ.',
    },
    keys: ['8.3', '8.5', '8.7'],
  },
  9: {
    sa: 'राजविद्याराजगुह्ययोगः',
    iast: 'Rāja Vidyā Rāja Guhya Yoga',
    name: { en: 'The royal knowledge', kn: 'ರಾಜವಿದ್ಯೆ, ರಾಜಗುಹ್ಯ' },
    summary: {
      en: 'The sovereign secret: all beings rest in him, yet he does not rest in them. A leaf, a flower, a fruit or water offered with love is enough, and he carries what his devotees lack.',
      kn: 'ರಾಜರಹಸ್ಯ: ಎಲ್ಲ ಜೀವಿಗಳೂ ಅವನಲ್ಲಿವೆ, ಆದರೆ ಅವನು ಅವುಗಳಲ್ಲಿಲ್ಲ. ಪ್ರೀತಿಯಿಂದ ಅರ್ಪಿಸಿದ ಒಂದು ಎಲೆ, ಹೂವು, ಹಣ್ಣು ಅಥವಾ ನೀರೇ ಸಾಕು; ಭಕ್ತರ ಯೋಗಕ್ಷೇಮವನ್ನು ಅವನೇ ನೋಡಿಕೊಳ್ಳುತ್ತಾನೆ.',
    },
    keys: ['9.4', '9.22', '9.26', '9.34'],
  },
  10: {
    sa: 'विभूतियोगः',
    iast: 'Vibhūti Yoga',
    name: { en: 'Divine glories', kn: 'ವಿಭೂತಿಯೋಗ' },
    summary: {
      en: 'Arjuna asks how to think of God. Krishna names his glories: whatever is excellent, beautiful or powerful anywhere is a spark of his splendour. He is the Self in the heart of every being.',
      kn: 'ದೇವರನ್ನು ಹೇಗೆ ಚಿಂತಿಸಲಿ ಎಂದು ಅರ್ಜುನ ಕೇಳುತ್ತಾನೆ. ಕೃಷ್ಣ ತನ್ನ ವಿಭೂತಿಗಳನ್ನು ಹೇಳುತ್ತಾನೆ: ಎಲ್ಲಿ ಶ್ರೇಷ್ಠತೆ, ಸೌಂದರ್ಯ, ಶಕ್ತಿ ಕಾಣುತ್ತದೆಯೋ ಅದು ಅವನ ತೇಜಸ್ಸಿನ ಅಂಶ. ಪ್ರತಿ ಜೀವಿಯ ಹೃದಯದಲ್ಲಿರುವ ಆತ್ಮ ಅವನೇ.',
    },
    keys: ['10.8', '10.10', '10.20', '10.41'],
  },
  11: {
    sa: 'विश्वरूपदर्शनयोगः',
    iast: 'Viśvarūpa Darśana Yoga',
    name: { en: 'The cosmic form', kn: 'ವಿಶ್ವರೂಪ ದರ್ಶನ' },
    summary: {
      en: 'Arjuna is given divine sight and sees the universe in one form: all worlds, all beings, and time devouring everything. Overwhelmed, he praises and asks to see the familiar Krishna again.',
      kn: 'ದಿವ್ಯದೃಷ್ಟಿ ಪಡೆದ ಅರ್ಜುನ ಒಂದೇ ರೂಪದಲ್ಲಿ ಇಡೀ ವಿಶ್ವವನ್ನು ಕಾಣುತ್ತಾನೆ: ಎಲ್ಲ ಲೋಕಗಳು, ಎಲ್ಲ ಜೀವಿಗಳು, ಎಲ್ಲವನ್ನೂ ನುಂಗುವ ಕಾಲ. ಬೆರಗಾಗಿ ಸ್ತುತಿಸಿ, ಮತ್ತೆ ಪರಿಚಿತ ಕೃಷ್ಣನ ರೂಪವನ್ನು ತೋರಿಸು ಎಂದು ಬೇಡುತ್ತಾನೆ.',
    },
    keys: ['11.32', '11.33', '11.55'],
  },
  12: {
    sa: 'भक्तियोगः',
    iast: 'Bhakti Yoga',
    name: { en: 'Devotion', kn: 'ಭಕ್ತಿಯೋಗ' },
    summary: {
      en: 'Worship of the formless or of God with form? Both reach him; the path with form is easier for embodied people. The chapter closes with the qualities of the devotee he holds dear.',
      kn: 'ನಿರಾಕಾರದ ಉಪಾಸನೆಯೋ ಸಾಕಾರದ್ದೋ? ಎರಡೂ ಅವನನ್ನೇ ತಲುಪುತ್ತವೆ; ದೇಹಧಾರಿಗಳಿಗೆ ಸಾಕಾರ ಮಾರ್ಗ ಸುಲಭ. ತನಗೆ ಪ್ರಿಯನಾದ ಭಕ್ತನ ಲಕ್ಷಣಗಳೊಂದಿಗೆ ಅಧ್ಯಾಯ ಮುಗಿಯುತ್ತದೆ.',
    },
    keys: ['12.8', '12.13', '12.15', '12.20'],
  },
  13: {
    sa: 'क्षेत्रक्षेत्रज्ञविभागयोगः',
    iast: 'Kṣetra Kṣetrajña Vibhāga Yoga',
    name: { en: 'The field and its knower', kn: 'ಕ್ಷೇತ್ರ ಮತ್ತು ಕ್ಷೇತ್ರಜ್ಞ' },
    summary: {
      en: 'The body-mind is the field; the consciousness that knows it is the knower of the field, and that knower is the same in all. The chapter lists the values that make up real knowledge, and describes Brahman as what is to be known.',
      kn: 'ದೇಹ-ಮನಸ್ಸು ಕ್ಷೇತ್ರ; ಅದನ್ನು ತಿಳಿಯುವ ಚೈತನ್ಯ ಕ್ಷೇತ್ರಜ್ಞ, ಆ ಕ್ಷೇತ್ರಜ್ಞ ಎಲ್ಲರಲ್ಲೂ ಒಬ್ಬನೇ. ನಿಜವಾದ ಜ್ಞಾನವನ್ನು ರೂಪಿಸುವ ಗುಣಗಳ ಪಟ್ಟಿ ಮತ್ತು ತಿಳಿಯಬೇಕಾದ ಬ್ರಹ್ಮದ ವರ್ಣನೆ ಈ ಅಧ್ಯಾಯದಲ್ಲಿದೆ.',
    },
    keys: ['13.1', '13.2', '13.27', '13.32'],
  },
  14: {
    sa: 'गुणत्रयविभागयोगः',
    iast: 'Guṇatraya Vibhāga Yoga',
    name: { en: 'The three gunas', kn: 'ತ್ರಿಗುಣ' },
    summary: {
      en: 'Sattva, rajas and tamas: clarity, restlessness and inertia. How each binds, how to recognise them in yourself, and what a person who has gone beyond all three looks like.',
      kn: 'ಸತ್ತ್ವ, ರಜಸ್ಸು, ತಮಸ್ಸು: ಸ್ಪಷ್ಟತೆ, ಚಂಚಲತೆ, ಜಡತೆ. ಪ್ರತಿಯೊಂದೂ ಹೇಗೆ ಬಂಧಿಸುತ್ತದೆ, ನಮ್ಮಲ್ಲಿ ಅವುಗಳನ್ನು ಹೇಗೆ ಗುರುತಿಸುವುದು, ಮೂರನ್ನೂ ದಾಟಿದವನು (ಗುಣಾತೀತ) ಹೇಗಿರುತ್ತಾನೆ.',
    },
    keys: ['14.5', '14.19', '14.22', '14.26'],
  },
  15: {
    sa: 'पुरुषोत्तमयोगः',
    iast: 'Puruṣottama Yoga',
    name: { en: 'The supreme person', kn: 'ಪುರುಷೋತ್ತಮ ಯೋಗ' },
    summary: {
      en: 'The world as an upside-down ashvattha tree with roots above, to be cut with the axe of detachment. The individual soul is his own part; he is the light in the sun and the fire of digestion. Often chanted before meals.',
      kn: 'ಬೇರು ಮೇಲೆ ಇರುವ ತಲೆಕೆಳಗಾದ ಅಶ್ವತ್ಥ ವೃಕ್ಷವೇ ಸಂಸಾರ; ಅದನ್ನು ವೈರಾಗ್ಯದ ಕೊಡಲಿಯಿಂದ ಕಡಿಯಬೇಕು. ಜೀವ ಅವನದೇ ಅಂಶ; ಸೂರ್ಯನ ಬೆಳಕೂ ಜಠರಾಗ್ನಿಯೂ ಅವನೇ. ಊಟದ ಮುನ್ನ ಹೆಚ್ಚಾಗಿ ಪಠಿಸುವ ಅಧ್ಯಾಯ.',
    },
    keys: ['15.1', '15.7', '15.15'],
  },
  16: {
    sa: 'दैवासुरसम्पद्विभागयोगः',
    iast: 'Daivāsura Sampad Vibhāga Yoga',
    name: { en: 'Divine and demonic traits', kn: 'ದೈವೀ ಮತ್ತು ಆಸುರೀ ಸಂಪತ್ತು' },
    summary: {
      en: 'Two sets of traits: fearlessness, purity, compassion and humility lead to freedom; arrogance, anger and greed lead to bondage. Desire, anger and greed are the three gates to suffering.',
      kn: 'ಎರಡು ಬಗೆಯ ಗುಣಗಳು: ನಿರ್ಭಯತೆ, ಶುದ್ಧಿ, ದಯೆ, ವಿನಯ ಮುಕ್ತಿಗೆ ಒಯ್ಯುತ್ತವೆ; ದರ್ಪ, ಕ್ರೋಧ, ಲೋಭ ಬಂಧನಕ್ಕೆ. ಕಾಮ, ಕ್ರೋಧ, ಲೋಭ ನರಕದ ಮೂರು ಬಾಗಿಲುಗಳು.',
    },
    keys: ['16.1', '16.21'],
  },
  17: {
    sa: 'श्रद्धात्रयविभागयोगः',
    iast: 'Śraddhātraya Vibhāga Yoga',
    name: { en: 'Three kinds of faith', kn: 'ಮೂರು ಬಗೆಯ ಶ್ರದ್ಧೆ' },
    summary: {
      en: 'A person is made of their faith. Food, worship, austerity and giving are each sattvic, rajasic or tamasic. Om Tat Sat marks an act as offered to the highest.',
      kn: 'ಮನುಷ್ಯ ಶ್ರದ್ಧಾಮಯ; ಅವನ ಶ್ರದ್ಧೆ ಹೇಗೋ ಅವನೂ ಹಾಗೆ. ಆಹಾರ, ಯಜ್ಞ, ತಪಸ್ಸು, ದಾನ ಎಲ್ಲವೂ ಸಾತ್ತ್ವಿಕ, ರಾಜಸ, ತಾಮಸ ಎಂದು ಮೂರು ಬಗೆ. "ಓಂ ತತ್ ಸತ್" ಕರ್ಮವನ್ನು ಪರಮಾತ್ಮನಿಗೆ ಅರ್ಪಿಸುತ್ತದೆ.',
    },
    keys: ['17.3', '17.15', '17.20', '17.23'],
  },
  18: {
    sa: 'मोक्षसंन्यासयोगः',
    iast: 'Mokṣa Saṃnyāsa Yoga',
    name: { en: 'Liberation through renunciation', kn: 'ಮೋಕ್ಷಸಂನ್ಯಾಸ' },
    summary: {
      en: 'The whole Gita, gathered. Renunciation is giving up attachment, not action. Your own duty, done well, is worship. Then the final word: give up every refuge and come to me alone. Arjuna stands up: "My delusion is gone."',
      kn: 'ಇಡೀ ಗೀತೆಯ ಸಂಗ್ರಹ. ಸಂನ್ಯಾಸ ಎಂದರೆ ಕರ್ಮವನ್ನಲ್ಲ, ಆಸಕ್ತಿಯನ್ನು ಬಿಡುವುದು. ಸ್ವಧರ್ಮವನ್ನು ಚೆನ್ನಾಗಿ ಮಾಡುವುದೇ ಪೂಜೆ. ಕೊನೆಯ ಮಾತು: ಎಲ್ಲ ಆಶ್ರಯಗಳನ್ನು ಬಿಟ್ಟು ನನ್ನೊಬ್ಬನಲ್ಲೇ ಶರಣಾಗು. ಅರ್ಜುನ ಎದ್ದು ನಿಲ್ಲುತ್ತಾನೆ: "ನನ್ನ ಮೋಹ ನಾಶವಾಯಿತು."',
    },
    keys: ['18.46', '18.61', '18.66', '18.73', '18.78'],
  },
};

export const speakers: Record<string, Bi> = {
  dhritarashtra: { en: 'Dhritarashtra said', kn: 'ಧೃತರಾಷ್ಟ್ರ ಹೇಳಿದನು' },
  sanjaya: { en: 'Sanjaya said', kn: 'ಸಂಜಯ ಹೇಳಿದನು' },
  arjuna: { en: 'Arjuna said', kn: 'ಅರ್ಜುನ ಹೇಳಿದನು' },
  krishna: { en: 'The Lord said', kn: 'ಶ್ರೀಭಗವಾನ್ ಹೇಳಿದನು' },
};
