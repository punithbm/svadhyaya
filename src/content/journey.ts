import type { Bi } from './chapters';

// Swami Sarvapriyananda's text series (Vedanta Society of New York playlists), grouped by
// where they sit on the path. Notes are short on purpose: what the text is, and when to take it up.
export type Text = {
  slug: string;
  playlist: string; // key in data/raw/playlists
  list: string; // YouTube playlist id
  name: string;
  sa: string;
  by: Bi;
  about: Bi;
  when: Bi;
};

export const texts: Text[] = [
  // first texts: short, systematic introductions
  {
    slug: 'drg-drsya-viveka', playlist: 'drgdrsya', list: 'PLDqahtm2vA728mT-GFH6F-vN2YsS1h72x',
    name: 'Dṛg Dṛśya Viveka', sa: 'दृग्दृश्यविवेकः',
    by: { en: 'Traditionally attributed to Bharati Tirtha or Shankaracharya · 46 verses', kn: 'ಭಾರತೀತೀರ್ಥರು ಅಥವಾ ಶಂಕರಾಚಾರ್ಯರದ್ದೆಂದು ಪರಂಪರೆ · 46 ಶ್ಲೋಕಗಳು' },
    about: { en: '"Discriminating the seer from the seen." The eye sees forms, the mind sees the eye, and awareness sees the mind, but nothing sees awareness. The clearest short entry into the method of Vedanta.', kn: '"ದೃಷ್ಟಾರ ಮತ್ತು ದೃಶ್ಯದ ವಿವೇಕ." ಕಣ್ಣು ರೂಪಗಳನ್ನು ನೋಡುತ್ತದೆ, ಮನಸ್ಸು ಕಣ್ಣನ್ನು, ಸಾಕ್ಷಿ ಚೈತನ್ಯ ಮನಸ್ಸನ್ನು; ಆದರೆ ಆ ಸಾಕ್ಷಿಯನ್ನು ಯಾವುದೂ ನೋಡದು. ವೇದಾಂತದ ವಿಧಾನಕ್ಕೆ ಅತ್ಯಂತ ಸ್ಪಷ್ಟವಾದ ಚಿಕ್ಕ ಪ್ರವೇಶ.' },
    when: { en: 'Early, alongside Gita chapter 2. Short enough to finish in a few weeks.', kn: 'ಆರಂಭದಲ್ಲೇ, ಗೀತೆಯ 2ನೇ ಅಧ್ಯಾಯದ ಜೊತೆ. ಕೆಲವು ವಾರಗಳಲ್ಲಿ ಮುಗಿಸಬಹುದು.' },
  },
  {
    slug: 'vakya-vritti', playlist: 'vakyavritti', list: 'PLDqahtm2vA73W7LK13e9K9Uy1rKcKa1ay',
    name: 'Vākya Vṛtti', sa: 'वाक्यवृत्तिः',
    by: { en: 'Shankaracharya · 53 verses', kn: 'ಶಂಕರಾಚಾರ್ಯರು · 53 ಶ್ಲೋಕಗಳು' },
    about: { en: 'How the sentence "tat tvam asi", you are That, actually works: what "you" means, what "That" means, and why they turn out to be one.', kn: '"ತತ್ ತ್ವಮ್ ಅಸಿ", ನೀನೇ ಅದು, ಎಂಬ ವಾಕ್ಯ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ: "ನೀನು" ಎಂದರೇನು, "ಅದು" ಎಂದರೇನು, ಎರಡೂ ಏಕೆ ಒಂದೇ.' },
    when: { en: 'After Drg Drsya Viveka. Six classes.', kn: 'ದೃಗ್ದೃಶ್ಯವಿವೇಕದ ನಂತರ. ಆರು ತರಗತಿಗಳು.' },
  },
  {
    slug: 'upadesa-saram', playlist: 'upadesasaram', list: 'PLDqahtm2vA72mjPDT6KaPiKdcjlWQC83s',
    name: 'Upadeśa Sāram', sa: 'उपदेशसारम्',
    by: { en: 'Ramana Maharshi · 30 verses', kn: 'ರಮಣ ಮಹರ್ಷಿ · 30 ಶ್ಲೋಕಗಳು' },
    about: { en: 'The whole path in thirty verses: action as worship, then prayer and meditation, then the question "who am I?" until only the Self remains.', kn: 'ಮೂವತ್ತು ಶ್ಲೋಕಗಳಲ್ಲಿ ಇಡೀ ದಾರಿ: ಪೂಜೆಯಾಗಿ ಕರ್ಮ, ನಂತರ ಜಪ-ಧ್ಯಾನ, ನಂತರ "ನಾನು ಯಾರು?" ಎಂಬ ವಿಚಾರ, ಆತ್ಮ ಮಾತ್ರ ಉಳಿಯುವವರೆಗೆ.' },
    when: { en: 'Any time. A good companion to Gita chapters 3 to 6.', kn: 'ಯಾವಾಗ ಬೇಕಾದರೂ. ಗೀತೆಯ 3–6 ಅಧ್ಯಾಯಗಳಿಗೆ ಒಳ್ಳೆಯ ಜೊತೆ.' },
  },
  {
    slug: 'vedantasara', playlist: 'vedantasara', list: 'PLDqahtm2vA70ccqIRFR_lipqKvxrHBRRw',
    name: 'Vedāntasāra', sa: 'वेदान्तसारः',
    by: { en: 'Sadananda Yogindra (15th century)', kn: 'ಸದಾನಂದ ಯೋಗೀಂದ್ರ (15ನೇ ಶತಮಾನ)' },
    about: { en: 'The textbook. Every technical term of Advaita in order: the qualified student, superimposition and its removal, the five sheaths, the three bodies, the great sentences.', kn: 'ಪಠ್ಯಪುಸ್ತಕ. ಅದ್ವೈತದ ಎಲ್ಲ ಪಾರಿಭಾಷಿಕ ಪದಗಳು ಕ್ರಮವಾಗಿ: ಅಧಿಕಾರಿ, ಅಧ್ಯಾರೋಪ-ಅಪವಾದ, ಪಂಚಕೋಶ, ಶರೀರತ್ರಯ, ಮಹಾವಾಕ್ಯಗಳು.' },
    when: { en: 'Once you have finished the Gita’s first six chapters and want the full map.', kn: 'ಗೀತೆಯ ಮೊದಲ ಆರು ಅಧ್ಯಾಯಗಳ ನಂತರ, ಸಂಪೂರ್ಣ ನಕ್ಷೆ ಬೇಕೆನಿಸಿದಾಗ.' },
  },
  {
    slug: 'aparokshanubhuti', playlist: 'aparokshanubhuti', list: 'PLDqahtm2vA710Q4PA2yKn8kqS0y-SZNo7',
    name: 'Aparokṣānubhūti', sa: 'अपरोक्षानुभूतिः',
    by: { en: 'Attributed to Shankaracharya · 144 verses', kn: 'ಶಂಕರಾಚಾರ್ಯರದ್ದೆಂದು ಪರಂಪರೆ · 144 ಶ್ಲೋಕಗಳು' },
    about: { en: '"Direct experience." The qualifications, the inquiry, and a reworking of the fifteen limbs of yoga as steps of knowledge, not posture and breath.', kn: '"ಅಪರೋಕ್ಷ ಅನುಭವ." ಅರ್ಹತೆಗಳು, ವಿಚಾರ, ಮತ್ತು ಯೋಗದ ಹದಿನೈದು ಅಂಗಗಳನ್ನು ಆಸನ-ಪ್ರಾಣಾಯಾಮವಾಗಿ ಅಲ್ಲ, ಜ್ಞಾನದ ಹೆಜ್ಜೆಗಳಾಗಿ ಮರುವ್ಯಾಖ್ಯಾನ.' },
    when: { en: 'After Vedantasara, or in place of it if you prefer verse to prose.', kn: 'ವೇದಾಂತಸಾರದ ನಂತರ, ಅಥವಾ ಗದ್ಯಕ್ಕಿಂತ ಪದ್ಯ ಇಷ್ಟವಾದರೆ ಅದರ ಬದಲು.' },
  },
  // the Upanishads
  {
    slug: 'isha', playlist: 'isha', list: 'PLDqahtm2vA70hSl24vJq8tNj07X0Fo65x',
    name: 'Īśa Upaniṣad', sa: 'ईशोपनिषत्',
    by: { en: 'Shukla Yajurveda · 18 mantras', kn: 'ಶುಕ್ಲ ಯಜುರ್ವೇದ · 18 ಮಂತ್ರಗಳು' },
    about: { en: '"All this is pervaded by the Lord; enjoy it by letting go." The shortest of the major Upanishads and a summary of the whole outlook.', kn: '"ಇದೆಲ್ಲವೂ ಈಶ್ವರನಿಂದ ವ್ಯಾಪ್ತವಾಗಿದೆ; ತ್ಯಾಗದಿಂದ ಅನುಭವಿಸು." ಪ್ರಮುಖ ಉಪನಿಷತ್ತುಗಳಲ್ಲಿ ಅತಿ ಚಿಕ್ಕದು, ಇಡೀ ದೃಷ್ಟಿಯ ಸಾರ.' },
    when: { en: 'Your first Upanishad. Twelve classes.', kn: 'ಮೊದಲ ಉಪನಿಷತ್ತು. ಹನ್ನೆರಡು ತರಗತಿಗಳು.' },
  },
  {
    slug: 'kena', playlist: 'kena', list: 'PLDqahtm2vA714ymJsH9cqxoK-sJFMtsJU',
    name: 'Kena Upaniṣad', sa: 'केनोपनिषत्',
    by: { en: 'Sama Veda', kn: 'ಸಾಮವೇದ' },
    about: { en: '"By whom is the mind sent out?" The knower behind seeing, hearing and thinking cannot itself be known as an object, and that is the point.', kn: '"ಮನಸ್ಸನ್ನು ಯಾರು ಪ್ರೇರಿಸುತ್ತಾರೆ?" ನೋಡುವ, ಕೇಳುವ, ಯೋಚಿಸುವ ಹಿಂದಿರುವ ತಿಳಿಯುವವನನ್ನು ವಸ್ತುವಿನಂತೆ ತಿಳಿಯಲಾಗದು; ಅದೇ ಮುಖ್ಯ ವಿಷಯ.' },
    when: { en: 'After Isha.', kn: 'ಈಶದ ನಂತರ.' },
  },
  {
    slug: 'katha', playlist: 'katha', list: 'PLDqahtm2vA72naWj1foEqGFQiN_bRI5my',
    name: 'Kaṭha Upaniṣad', sa: 'कठोपनिषत्',
    by: { en: 'Krishna Yajurveda', kn: 'ಕೃಷ್ಣ ಯಜುರ್ವೇದ' },
    about: { en: 'The boy Nachiketa asks Death what happens after death, and refuses every lesser gift. The chariot image, the good and the pleasant. Several Gita verses come straight from here.', kn: 'ಬಾಲಕ ನಚಿಕೇತ ಸಾವಿನ ನಂತರ ಏನು ಎಂದು ಯಮನನ್ನು ಕೇಳುತ್ತಾನೆ, ಕಡಿಮೆ ಮಟ್ಟದ ಎಲ್ಲ ವರಗಳನ್ನು ನಿರಾಕರಿಸುತ್ತಾನೆ. ರಥದ ಉಪಮೆ, ಶ್ರೇಯಸ್-ಪ್ರೇಯಸ್. ಗೀತೆಯ ಕೆಲವು ಶ್ಲೋಕಗಳು ನೇರವಾಗಿ ಇಲ್ಲಿಂದ ಬಂದಿವೆ.' },
    when: { en: 'After Gita chapter 2, which echoes it.', kn: 'ಅದನ್ನೇ ಪ್ರತಿಧ್ವನಿಸುವ ಗೀತೆಯ 2ನೇ ಅಧ್ಯಾಯದ ನಂತರ.' },
  },
  {
    slug: 'mundaka', playlist: 'mundaka', list: 'PLDqahtm2vA70JIuPYDyWpNBIcRhb7DGCL',
    name: 'Muṇḍaka Upaniṣad', sa: 'मुण्डकोपनिषत्',
    by: { en: 'Atharva Veda', kn: 'ಅಥರ್ವವೇದ' },
    about: { en: 'Two kinds of knowledge: everything you can learn, and the one thing by which you are freed. Two birds on one tree. "Satyameva jayate" comes from here.', kn: 'ಎರಡು ಬಗೆಯ ವಿದ್ಯೆ: ಕಲಿಯಬಹುದಾದ ಎಲ್ಲವೂ (ಅಪರಾ), ಮತ್ತು ಬಿಡುಗಡೆ ನೀಡುವ ಒಂದೇ ಒಂದು (ಪರಾ). ಒಂದೇ ಮರದ ಮೇಲೆ ಎರಡು ಹಕ್ಕಿಗಳು. "ಸತ್ಯಮೇವ ಜಯತೇ" ಇಲ್ಲಿಂದಲೇ.' },
    when: { en: 'After Katha.', kn: 'ಕಠದ ನಂತರ.' },
  },
  {
    slug: 'mandukya', playlist: 'mandukya', list: 'PLDqahtm2vA729T2LPOg9FPelznaM-vTIk',
    name: 'Māṇḍūkya Upaniṣad', sa: 'माण्डूक्योपनिषत्',
    by: { en: 'Atharva Veda · 12 mantras, with Gaudapada’s Karika', kn: 'ಅಥರ್ವವೇದ · 12 ಮಂತ್ರಗಳು, ಗೌಡಪಾದರ ಕಾರಿಕೆಯೊಂದಿಗೆ' },
    about: { en: 'Om and the three states, waking, dream and deep sleep, and the fourth (turiya) that is present through all three. This playlist has Swami’s talks on it.', kn: 'ಓಂ ಮತ್ತು ಮೂರು ಅವಸ್ಥೆಗಳು, ಜಾಗ್ರತ್, ಸ್ವಪ್ನ, ಸುಷುಪ್ತಿ, ಹಾಗೂ ಮೂರರಲ್ಲೂ ಇರುವ ನಾಲ್ಕನೆಯದು (ತುರೀಯ). ಈ ಪ್ಲೇಲಿಸ್ಟ್‌ನಲ್ಲಿ ಅದರ ಕುರಿತ ಸ್ವಾಮೀಜಿಯವರ ಉಪನ್ಯಾಸಗಳಿವೆ.' },
    when: { en: 'When the basics are firm. It is short in words and very deep.', kn: 'ಮೂಲಭೂತ ವಿಷಯಗಳು ಗಟ್ಟಿಯಾದಾಗ. ಪದಗಳಲ್ಲಿ ಚಿಕ್ಕದು, ಅರ್ಥದಲ್ಲಿ ಬಹಳ ಆಳ.' },
  },
  {
    slug: 'brihadaranyaka', playlist: 'brihadaranyaka', list: 'PLDqahtm2vA73NOlD1HNiwOLmRejE2HkMx',
    name: 'Bṛhadāraṇyaka Upaniṣad', sa: 'बृहदारण्यकोपनिषत्',
    by: { en: 'Shukla Yajurveda · the longest Upanishad', kn: 'ಶುಕ್ಲ ಯಜುರ್ವೇದ · ಅತಿ ದೊಡ್ಡ ಉಪನಿಷತ್ತು' },
    about: { en: 'Yajnavalkya teaching his wife Maitreyi that everything is dear for the sake of the Self. "Neti, neti", not this, not this.', kn: 'ಯಾಜ್ಞವಲ್ಕ್ಯರು ಪತ್ನಿ ಮೈತ್ರೇಯಿಗೆ ಎಲ್ಲವೂ ಆತ್ಮಕ್ಕಾಗಿಯೇ ಪ್ರಿಯ ಎಂದು ಬೋಧಿಸುವುದು. "ನೇತಿ, ನೇತಿ", ಇದಲ್ಲ, ಇದಲ್ಲ.' },
    when: { en: 'Later. Swami teaches selected sections.', kn: 'ನಂತರ. ಸ್ವಾಮೀಜಿ ಆಯ್ದ ಭಾಗಗಳನ್ನು ಬೋಧಿಸುತ್ತಾರೆ.' },
  },
  // deeper study
  {
    slug: 'panchadasi', playlist: 'panchadasi', list: 'PLDqahtm2vA71mxVB2YXXi4J8aYVHXL_bE',
    name: 'Pañcadaśī', sa: 'पञ्चदशी',
    by: { en: 'Vidyaranya (14th century) · 15 chapters', kn: 'ವಿದ್ಯಾರಣ್ಯರು (14ನೇ ಶತಮಾನ) · 15 ಅಧ್ಯಾಯಗಳು' },
    about: { en: 'A full treatise by the sage of Hampi and Sringeri. Swami’s series covers the chapter on the great sentences (Mahavakya Viveka).', kn: 'ಹಂಪೆ-ಶೃಂಗೇರಿಯ ವಿದ್ಯಾರಣ್ಯರ ಸಮಗ್ರ ಗ್ರಂಥ. ಸ್ವಾಮೀಜಿಯವರ ಸರಣಿ ಮಹಾವಾಕ್ಯವಿವೇಕ ಅಧ್ಯಾಯವನ್ನು ಒಳಗೊಂಡಿದೆ.' },
    when: { en: 'After Vedantasara.', kn: 'ವೇದಾಂತಸಾರದ ನಂತರ.' },
  },
  {
    slug: 'ashtavakra', playlist: 'ashtavakra', list: 'PLDqahtm2vA70Ojyw-e9DV6K6CPnpu-GIn',
    name: 'Aṣṭāvakra Gītā', sa: 'अष्टावक्रगीता',
    by: { en: 'Dialogue of the sage Ashtavakra and King Janaka', kn: 'ಅಷ್ಟಾವಕ್ರ ಮುನಿ ಮತ್ತು ಜನಕ ರಾಜನ ಸಂವಾದ' },
    about: { en: 'Non-duality with no preparation and no steps: you are already free, only the belief in bondage binds.', kn: 'ಯಾವ ತಯಾರಿಯೂ ಹೆಜ್ಜೆಯೂ ಇಲ್ಲದ ಅದ್ವೈತ: ನೀನು ಈಗಾಗಲೇ ಮುಕ್ತ, ಬಂಧನದ ನಂಬಿಕೆಯೇ ಬಂಧನ.' },
    when: { en: 'When you are ready for the most direct statement.', kn: 'ಅತ್ಯಂತ ನೇರವಾದ ಮಾತಿಗೆ ಸಿದ್ಧರಾದಾಗ.' },
  },
  {
    slug: 'yoga-vasistha-sara', playlist: 'yogavasistha', list: 'PLDqahtm2vA73NhIqr_6fj4-gF8LqqFo_M',
    name: 'Yoga Vāsiṣṭha Sāra', sa: 'योगवासिष्ठसारः',
    by: { en: 'An abridgement of the Yoga Vasistha', kn: 'ಯೋಗವಾಸಿಷ್ಠದ ಸಂಕ್ಷೇಪ' },
    about: { en: 'Vasistha teaching young Rama that the world is like a dream in consciousness. Vivid, poetic, and radical.', kn: 'ಜಗತ್ತು ಚೈತನ್ಯದಲ್ಲಿನ ಕನಸಿನಂತೆ ಎಂದು ವಸಿಷ್ಠರು ಯುವ ರಾಮನಿಗೆ ಬೋಧಿಸುವುದು. ಸ್ಪಷ್ಟ, ಕಾವ್ಯಮಯ, ಮೂಲಗಾಮಿ.' },
    when: { en: 'Later, for reflection.', kn: 'ನಂತರ, ಮನನಕ್ಕಾಗಿ.' },
  },
  {
    slug: 'adhyasa-bhashya', playlist: 'adhyasa', list: 'PLDqahtm2vA70iOJ5q9JOJNvDAgAMkaFj2',
    name: 'Adhyāsa Bhāṣya', sa: 'अध्यासभाष्यम्',
    by: { en: 'Shankaracharya’s preface to the Brahma Sutra commentary', kn: 'ಬ್ರಹ್ಮಸೂತ್ರ ಭಾಷ್ಯಕ್ಕೆ ಶಂಕರಾಚಾರ್ಯರ ಪೀಠಿಕೆ' },
    about: { en: 'One dense passage on superimposition: how the Self and the not-self get mixed up, and why that mix-up is the root of suffering.', kn: 'ಅಧ್ಯಾಸದ ಕುರಿತ ಒಂದು ಸಾಂದ್ರ ಭಾಗ: ಆತ್ಮ-ಅನಾತ್ಮಗಳು ಹೇಗೆ ಬೆರೆತುಹೋಗುತ್ತವೆ, ಆ ಬೆರಕೆಯೇ ದುಃಖದ ಮೂಲ ಏಕೆ.' },
    when: { en: 'Before the Brahma Sutras.', kn: 'ಬ್ರಹ್ಮಸೂತ್ರಗಳ ಮೊದಲು.' },
  },
  {
    slug: 'brahma-sutra', playlist: 'brahmasutra', list: 'PLDqahtm2vA71ApUPIvY44xC8ljrquScH4',
    name: 'Brahma Sūtra with Śāṅkara Bhāṣya', sa: 'ब्रह्मसूत्रशाङ्करभाष्यम्',
    by: { en: 'Badarayana, with Shankaracharya’s commentary · 555 sutras', kn: 'ಬಾದರಾಯಣ, ಶಂಕರಾಚಾರ್ಯರ ಭಾಷ್ಯದೊಂದಿಗೆ · 555 ಸೂತ್ರಗಳು' },
    about: { en: 'The third of Vedanta’s source texts: the Upanishads’ teaching set out as reasoned argument and defended against other schools.', kn: 'ವೇದಾಂತದ ಮೂರನೇ ಮೂಲಗ್ರಂಥ: ಉಪನಿಷತ್ತುಗಳ ಬೋಧನೆಯನ್ನು ತರ್ಕಬದ್ಧವಾಗಿ ಮಂಡಿಸಿ ಇತರ ದರ್ಶನಗಳ ವಿರುದ್ಧ ಸಮರ್ಥಿಸುವುದು.' },
    when: { en: 'Last. After the Gita and the main Upanishads.', kn: 'ಕೊನೆಯಲ್ಲಿ. ಗೀತೆ ಮತ್ತು ಮುಖ್ಯ ಉಪನಿಷತ್ತುಗಳ ನಂತರ.' },
  },
  // companions
  {
    slug: 'advaita-talks', playlist: 'advaita', list: 'PLDqahtm2vA73pdnNxGLfTQCG4dLbXY6Ja',
    name: 'Talks on Advaita', sa: 'अद्वैतम्',
    by: { en: 'Single talks by Swami Sarvapriyananda', kn: 'ಸ್ವಾಮಿ ಸರ್ವಪ್ರಿಯಾನಂದರ ಏಕ ಉಪನ್ಯಾಸಗಳು' },
    about: { en: 'Stand-alone talks, each about an hour: What is Vedanta?, The Tenth Man, Tat Tvam Asi, The Real and the Apparent. Each one is complete on its own.', kn: 'ಸ್ವತಂತ್ರ ಉಪನ್ಯಾಸಗಳು, ಪ್ರತಿಯೊಂದೂ ಸುಮಾರು ಒಂದು ಗಂಟೆ: ವೇದಾಂತ ಎಂದರೇನು?, ಹತ್ತನೆಯ ಮನುಷ್ಯ, ತತ್ ತ್ವಮ್ ಅಸಿ, ಸತ್ಯ ಮತ್ತು ತೋರಿಕೆ. ಪ್ರತಿಯೊಂದೂ ತನ್ನಷ್ಟಕ್ಕೆ ಪೂರ್ಣ.' },
    when: { en: 'From the start. Begin with "What is Vedanta?".', kn: 'ಆರಂಭದಿಂದಲೇ. "ವೇದಾಂತ ಎಂದರೇನು?" ಇಂದ ಶುರು ಮಾಡಿ.' },
  },
  {
    slug: 'jnana-yoga', playlist: 'jnanayoga', list: 'PLDqahtm2vA72BT1Y7GL1VL7bBEZA7C9vs',
    name: 'Swami Vivekananda’s Jñāna Yoga', sa: 'ज्ञानयोगः',
    by: { en: 'Swami Vivekananda’s London lectures (1896)', kn: 'ಸ್ವಾಮಿ ವಿವೇಕಾನಂದರ ಲಂಡನ್ ಉಪನ್ಯಾಸಗಳು (1896)' },
    about: { en: 'Vedanta in modern language: Maya, the real nature of man, the free soul. Swami reads Vivekananda’s lectures and explains them.', kn: 'ಆಧುನಿಕ ಭಾಷೆಯಲ್ಲಿ ವೇದಾಂತ: ಮಾಯೆ, ಮನುಷ್ಯನ ನಿಜಸ್ವರೂಪ, ಮುಕ್ತ ಆತ್ಮ. ಸ್ವಾಮೀಜಿ ವಿವೇಕಾನಂದರ ಉಪನ್ಯಾಸಗಳನ್ನು ಓದಿ ವಿವರಿಸುತ್ತಾರೆ.' },
    when: { en: 'Any time. Good when you want inspiration more than detail.', kn: 'ಯಾವಾಗ ಬೇಕಾದರೂ. ವಿವರಕ್ಕಿಂತ ಸ್ಫೂರ್ತಿ ಬೇಕೆನಿಸಿದಾಗ.' },
  },
  {
    slug: 'four-yogas', playlist: 'fouryogas', list: 'PLDqahtm2vA717IaOZp0s9lZqzwmq-MY5u',
    name: 'The Four Yogas', sa: 'योगचतुष्टयम्',
    by: { en: 'Swami Sarvapriyananda and guests', kn: 'ಸ್ವಾಮಿ ಸರ್ವಪ್ರಿಯಾನಂದ ಮತ್ತು ಅತಿಥಿಗಳು' },
    about: { en: 'Karma, bhakti, raja and jnana yoga: four ways of turning a life toward freedom, and why Vivekananda said to combine them.', kn: 'ಕರ್ಮ, ಭಕ್ತಿ, ರಾಜ, ಜ್ಞಾನ ಯೋಗಗಳು: ಜೀವನವನ್ನು ಮುಕ್ತಿಯ ಕಡೆಗೆ ತಿರುಗಿಸುವ ನಾಲ್ಕು ದಾರಿಗಳು, ವಿವೇಕಾನಂದರು ಅವುಗಳನ್ನು ಸೇರಿಸಿ ಎಂದದ್ದು ಏಕೆ.' },
    when: { en: 'Early, next to the Gita.', kn: 'ಆರಂಭದಲ್ಲೇ, ಗೀತೆಯ ಜೊತೆ.' },
  },
  {
    slug: 'meditation', playlist: 'meditation', list: 'PLDqahtm2vA71wXmmUKV5T-vuP7v7NY_3t',
    name: 'Meditation', sa: 'ध्यानम्',
    by: { en: 'Talks, guided meditations and retreats', kn: 'ಉಪನ್ಯಾಸಗಳು, ಮಾರ್ಗದರ್ಶಿತ ಧ್ಯಾನಗಳು, ಶಿಬಿರಗಳು' },
    about: { en: 'How to sit, what to do with the mind, and how Vedantic meditation differs from relaxation or mindfulness.', kn: 'ಹೇಗೆ ಕುಳಿತುಕೊಳ್ಳುವುದು, ಮನಸ್ಸಿನೊಂದಿಗೆ ಏನು ಮಾಡುವುದು, ವೇದಾಂತ ಧ್ಯಾನ ವಿಶ್ರಾಂತಿ ಅಥವಾ ಮೈಂಡ್‌ಫುಲ್‌ನೆಸ್‌ಗಿಂತ ಹೇಗೆ ಭಿನ್ನ.' },
    when: { en: 'Start now, five minutes a day. Pairs with Gita chapter 6.', kn: 'ಈಗಲೇ ಆರಂಭಿಸಿ, ದಿನಕ್ಕೆ ಐದು ನಿಮಿಷ. ಗೀತೆಯ 6ನೇ ಅಧ್ಯಾಯದ ಜೊತೆ.' },
  },
  {
    slug: 'practical-vedanta', playlist: 'practical', list: 'PLDqahtm2vA738EHCbzJdzOaKcfzyuL51e',
    name: 'Practical Vedanta', sa: 'व्यावहारिकवेदान्तः',
    by: { en: 'Talks by Swami Sarvapriyananda', kn: 'ಸ್ವಾಮಿ ಸರ್ವಪ್ರಿಯಾನಂದರ ಉಪನ್ಯಾಸಗಳು' },
    about: { en: 'Free will, anxiety, work, seeing God in everything: the teaching brought down to an ordinary day.', kn: 'ಸ್ವತಂತ್ರ ಇಚ್ಛೆ, ಆತಂಕ, ಕೆಲಸ, ಎಲ್ಲದರಲ್ಲೂ ದೇವರನ್ನು ಕಾಣುವುದು: ಬೋಧನೆಯನ್ನು ಸಾಮಾನ್ಯ ದಿನಕ್ಕೆ ಇಳಿಸುವುದು.' },
    when: { en: 'Whenever life asks a question.', kn: 'ಜೀವನ ಪ್ರಶ್ನೆ ಕೇಳಿದಾಗಲೆಲ್ಲ.' },
  },
];

export const textBySlug = Object.fromEntries(texts.map((t) => [t.slug, t]));

// The path. The Gita is the centre: every stage either prepares for it or opens out from it.
export const stages: { id: string; n: number; title: Bi; body: Bi; gita?: Bi; texts: string[]; links?: { href: string; label: Bi }[] }[] = [
  {
    id: 'begin', n: 1,
    title: { en: 'Begin', kn: 'ಆರಂಭ' },
    body: { en: 'What Vedanta asks, the words it uses, and one talk to set the frame. A week or two.', kn: 'ವೇದಾಂತ ಏನನ್ನು ಕೇಳುತ್ತದೆ, ಅದು ಬಳಸುವ ಪದಗಳು, ಚೌಕಟ್ಟು ಕೊಡುವ ಒಂದು ಉಪನ್ಯಾಸ. ಒಂದೆರಡು ವಾರ.' },
    texts: ['advaita-talks'],
    links: [{ href: '/start', label: { en: 'Start here', kn: 'ಇಲ್ಲಿಂದ ಆರಂಭಿಸಿ' } }],
  },
  {
    id: 'centre', n: 2,
    title: { en: 'The centre: the Bhagavad Gita', kn: 'ಕೇಂದ್ರ: ಭಗವದ್ಗೀತೆ' },
    body: { en: 'Read the Gita with Swami’s classes, a verse at a time, chanting the ones that matter to you. Everything else on this path either prepares for the Gita or opens out from it.', kn: 'ಸ್ವಾಮೀಜಿಯವರ ತರಗತಿಗಳೊಂದಿಗೆ ಗೀತೆಯನ್ನು ಒಂದೊಂದೇ ಶ್ಲೋಕ ಓದಿ, ನಿಮಗೆ ಮುಖ್ಯವೆನಿಸಿದವನ್ನು ಪಠಿಸಿ. ಈ ದಾರಿಯ ಉಳಿದೆಲ್ಲವೂ ಗೀತೆಗೆ ಸಿದ್ಧಪಡಿಸುತ್ತದೆ ಅಥವಾ ಗೀತೆಯಿಂದ ತೆರೆದುಕೊಳ್ಳುತ್ತದೆ.' },
    texts: ['four-yogas', 'meditation'],
    links: [{ href: '/gita', label: { en: 'Open the Gita', kn: 'ಗೀತೆ ತೆರೆಯಿರಿ' } }, { href: '/practice', label: { en: 'Practise verses', kn: 'ಶ್ಲೋಕ ಅಭ್ಯಾಸ' } }],
  },
  {
    id: 'first-texts', n: 3,
    title: { en: 'First texts', kn: 'ಮೊದಲ ಗ್ರಂಥಗಳು' },
    body: { en: 'Short introductory works (prakarana granthas) that give you the method and the vocabulary. Read one alongside the Gita.', kn: 'ವಿಧಾನ ಮತ್ತು ಪರಿಭಾಷೆಯನ್ನು ಕೊಡುವ ಚಿಕ್ಕ ಪ್ರಕರಣ ಗ್ರಂಥಗಳು. ಗೀತೆಯ ಜೊತೆ ಒಂದನ್ನು ಓದಿ.' },
    texts: ['drg-drsya-viveka', 'vakya-vritti', 'upadesa-saram', 'vedantasara', 'aparokshanubhuti'],
  },
  {
    id: 'upanishads', n: 4,
    title: { en: 'The Upanishads', kn: 'ಉಪನಿಷತ್ತುಗಳು' },
    body: { en: 'The source. The Gita is often called the essence of the Upanishads; here you meet them directly, in roughly this order.', kn: 'ಮೂಲ. ಗೀತೆಯನ್ನು ಉಪನಿಷತ್ತುಗಳ ಸಾರ ಎನ್ನುತ್ತಾರೆ; ಇಲ್ಲಿ ಅವುಗಳನ್ನು ನೇರವಾಗಿ, ಸುಮಾರು ಈ ಕ್ರಮದಲ್ಲಿ ಭೇಟಿಯಾಗುತ್ತೀರಿ.' },
    texts: ['isha', 'kena', 'katha', 'mundaka', 'mandukya', 'brihadaranyaka'],
  },
  {
    id: 'deeper', n: 5,
    title: { en: 'Deeper study', kn: 'ಆಳವಾದ ಅಧ್ಯಯನ' },
    body: { en: 'For when the teaching has become your own question. Slower, denser, and most rewarding with a teacher.', kn: 'ಬೋಧನೆ ನಿಮ್ಮದೇ ಪ್ರಶ್ನೆಯಾದಾಗ. ನಿಧಾನ, ಸಾಂದ್ರ, ಗುರುವಿನೊಂದಿಗೆ ಹೆಚ್ಚು ಫಲಪ್ರದ.' },
    texts: ['panchadasi', 'ashtavakra', 'yoga-vasistha-sara', 'adhyasa-bhashya', 'brahma-sutra'],
  },
  {
    id: 'living', n: 6,
    title: { en: 'Living it', kn: 'ಜೀವನದಲ್ಲಿ' },
    body: { en: 'Not a last stage but the whole point, from day one: how the teaching meets anger, worry, work and loss, and makes you more useful to others.', kn: 'ಕೊನೆಯ ಹಂತವಲ್ಲ, ಮೊದಲ ದಿನದಿಂದಲೇ ಮುಖ್ಯ ಉದ್ದೇಶ: ಬೋಧನೆ ಕೋಪ, ಚಿಂತೆ, ಕೆಲಸ, ನಷ್ಟಗಳನ್ನು ಹೇಗೆ ಎದುರಿಸುತ್ತದೆ, ನಿಮ್ಮನ್ನು ಇತರರಿಗೆ ಹೆಚ್ಚು ಉಪಯುಕ್ತರನ್ನಾಗಿ ಹೇಗೆ ಮಾಡುತ್ತದೆ.' },
    texts: ['practical-vedanta', 'jnana-yoga'],
    links: [{ href: '/living', label: { en: 'Verses for life', kn: 'ಜೀವನಕ್ಕಾಗಿ ಶ್ಲೋಕಗಳು' } }],
  },
];

// Everyday situations, each with a few Gita verses and one talk.
export const themes: { slug: string; title: Bi; line: Bi; verses: string[]; talk: { id: string; title: string } ; practice: Bi }[] = [
  {
    slug: 'worry', title: { en: 'Worry and fear', kn: 'ಚಿಂತೆ ಮತ್ತು ಭಯ' },
    line: { en: 'What comes also goes. Do your part, and let the result rest where it belongs.', kn: 'ಬಂದದ್ದು ಹೋಗುತ್ತದೆ. ನಿಮ್ಮ ಪಾಲಿನದನ್ನು ಮಾಡಿ, ಫಲವನ್ನು ಅದರ ಸ್ಥಾನದಲ್ಲಿ ಬಿಡಿ.' },
    verses: ['2.14', '2.47', '9.22', '18.66'],
    talk: { id: 'vzFtOOVQPmA', title: 'Fighting Anxiety and Depression: Four Great Practices' },
    practice: { en: 'When the mind races, say 2.14 slowly once. Name what you can do today, do that, and drop the rest.', kn: 'ಮನಸ್ಸು ಓಡುವಾಗ 2.14 ಅನ್ನು ನಿಧಾನವಾಗಿ ಒಮ್ಮೆ ಹೇಳಿ. ಇಂದು ನೀವು ಮಾಡಬಹುದಾದ್ದನ್ನು ಗುರುತಿಸಿ, ಅದನ್ನು ಮಾಡಿ, ಉಳಿದದ್ದನ್ನು ಬಿಡಿ.' },
  },
  {
    slug: 'anger', title: { en: 'Anger and craving', kn: 'ಕೋಪ ಮತ್ತು ಆಸೆ' },
    line: { en: 'Anger is desire that met an obstacle. Catch it at the thought, before it becomes a word.', kn: 'ಅಡ್ಡಿ ಎದುರಾದ ಆಸೆಯೇ ಕೋಪ. ಅದು ಮಾತಾಗುವ ಮೊದಲೇ, ಆಲೋಚನೆಯಲ್ಲೇ ಹಿಡಿಯಿರಿ.' },
    verses: ['2.62', '2.63', '3.37', '5.23', '16.21'],
    talk: { id: '5_wyq_u5WIk', title: 'The Axe of Non-Attachment' },
    practice: { en: 'Learn 2.62–63 by heart. When anger rises, trace it back one step: what did I want?', kn: '2.62–63 ಬಾಯಿಪಾಠ ಮಾಡಿ. ಕೋಪ ಬಂದಾಗ ಒಂದು ಹೆಜ್ಜೆ ಹಿಂದಕ್ಕೆ ಹೋಗಿ: ನನಗೆ ಏನು ಬೇಕಿತ್ತು?' },
  },
  {
    slug: 'work', title: { en: 'Work and pressure', kn: 'ಕೆಲಸ ಮತ್ತು ಒತ್ತಡ' },
    line: { en: 'Work done well and offered, without clinging to how it turns out, is itself the practice.', kn: 'ಫಲಕ್ಕೆ ಅಂಟಿಕೊಳ್ಳದೆ, ಚೆನ್ನಾಗಿ ಮಾಡಿ ಅರ್ಪಿಸಿದ ಕೆಲಸವೇ ಸಾಧನೆ.' },
    verses: ['2.47', '2.48', '2.50', '3.8', '3.19', '18.46'],
    talk: { id: '-rgNWIeF9Qo', title: 'Karma Yoga: The Path of Action (Part 1)' },
    practice: { en: 'Before you start work, offer it in one line. At the end, notice where you were attached to the result.', kn: 'ಕೆಲಸ ಆರಂಭಿಸುವ ಮೊದಲು ಒಂದು ಸಾಲಿನಲ್ಲಿ ಅರ್ಪಿಸಿ. ಕೊನೆಯಲ್ಲಿ ಫಲಕ್ಕೆ ಎಲ್ಲಿ ಅಂಟಿಕೊಂಡಿದ್ದೆ ಎಂದು ಗಮನಿಸಿ.' },
  },
  {
    slug: 'grief', title: { en: 'Grief and loss', kn: 'ದುಃಖ ಮತ್ತು ನಷ್ಟ' },
    line: { en: 'The Gita begins with a man in grief. Its first teaching is that what you truly are, and what they truly were, does not die.', kn: 'ಗೀತೆ ದುಃಖದಲ್ಲಿರುವ ಒಬ್ಬನಿಂದ ಆರಂಭವಾಗುತ್ತದೆ. ಅದರ ಮೊದಲ ಬೋಧನೆ: ನೀವು ನಿಜವಾಗಿ ಏನೋ, ಅವರು ನಿಜವಾಗಿ ಏನಾಗಿದ್ದರೋ, ಅದಕ್ಕೆ ಸಾವಿಲ್ಲ.' },
    verses: ['2.11', '2.13', '2.20', '2.22', '2.27'],
    talk: { id: 'rB1qNzSeB7c', title: 'Bhagavad Gita class 3: Chapter 2, verses 11–12' },
    practice: { en: 'Read 2.20 aloud in the morning for a week. Grief is not wrong; let the verse stand beside it.', kn: 'ಒಂದು ವಾರ ಬೆಳಿಗ್ಗೆ 2.20 ಅನ್ನು ಗಟ್ಟಿಯಾಗಿ ಓದಿ. ದುಃಖ ತಪ್ಪಲ್ಲ; ಶ್ಲೋಕ ಅದರ ಪಕ್ಕದಲ್ಲಿ ನಿಲ್ಲಲಿ.' },
  },
  {
    slug: 'low', title: { en: 'When you feel low', kn: 'ಮನಸ್ಸು ಕುಗ್ಗಿದಾಗ' },
    line: { en: 'Lift yourself by yourself. No past is too heavy for knowledge to carry you across.', kn: 'ನಿನ್ನನ್ನು ನೀನೇ ಮೇಲೆತ್ತಿಕೋ. ಜ್ಞಾನದ ತೆಪ್ಪ ದಾಟಿಸಲಾಗದಷ್ಟು ಭಾರವಾದ ಭೂತಕಾಲ ಯಾವುದೂ ಇಲ್ಲ.' },
    verses: ['6.5', '6.6', '4.36', '9.30', '9.31'],
    talk: { id: '1ljrt8i2lcI', title: 'The Divinity Within' },
    practice: { en: 'Say 6.5 when you wake. Do one small thing for someone else before noon.', kn: 'ಎದ್ದಾಗ 6.5 ಹೇಳಿ. ಮಧ್ಯಾಹ್ನಕ್ಕೆ ಮೊದಲು ಇನ್ನೊಬ್ಬರಿಗಾಗಿ ಒಂದು ಚಿಕ್ಕ ಕೆಲಸ ಮಾಡಿ.' },
  },
  {
    slug: 'others', title: { en: 'Living with others', kn: 'ಇತರರೊಂದಿಗೆ ಬದುಕು' },
    line: { en: 'See the same Self in everyone, and treat their pain as you would your own.', kn: 'ಎಲ್ಲರಲ್ಲೂ ಒಂದೇ ಆತ್ಮವನ್ನು ಕಾಣಿ; ಅವರ ನೋವನ್ನು ನಿಮ್ಮದೆಂದೇ ಭಾವಿಸಿ.' },
    verses: ['6.32', '5.18', '12.13', '12.15', '13.27', '17.15'],
    talk: { id: '0DsiJz6OETg', title: 'Seeing God in Everything' },
    practice: { en: 'Pick one person who irritates you. For a day, before you speak to them, remember 6.32.', kn: 'ನಿಮಗೆ ಕಿರಿಕಿರಿ ಮಾಡುವ ಒಬ್ಬರನ್ನು ಆರಿಸಿ. ಒಂದು ದಿನ, ಅವರೊಂದಿಗೆ ಮಾತನಾಡುವ ಮೊದಲು 6.32 ನೆನಪಿಸಿಕೊಳ್ಳಿ.' },
  },
  {
    slug: 'mind', title: { en: 'A restless mind', kn: 'ಚಂಚಲ ಮನಸ್ಸು' },
    line: { en: 'Arjuna says the mind is as hard to hold as the wind. Krishna agrees, and says: practice and letting go.', kn: 'ಮನಸ್ಸನ್ನು ಹಿಡಿಯುವುದು ಗಾಳಿಯನ್ನು ಹಿಡಿದಂತೆ ಎನ್ನುತ್ತಾನೆ ಅರ್ಜುನ. ಕೃಷ್ಣ ಒಪ್ಪುತ್ತಾನೆ, ಹೇಳುತ್ತಾನೆ: ಅಭ್ಯಾಸ ಮತ್ತು ವೈರಾಗ್ಯ.' },
    verses: ['6.19', '6.26', '6.34', '6.35'],
    talk: { id: 'GGYGxdcdE40', title: 'Meditate Better' },
    practice: { en: 'Sit for five minutes at the same time every day. Each time the mind wanders, bring it back without complaint (6.26).', kn: 'ಪ್ರತಿದಿನ ಒಂದೇ ಸಮಯದಲ್ಲಿ ಐದು ನಿಮಿಷ ಕುಳಿತುಕೊಳ್ಳಿ. ಮನಸ್ಸು ಅಲೆದಾಗಲೆಲ್ಲ ಬೇಸರವಿಲ್ಲದೆ ಹಿಂದಕ್ಕೆ ತನ್ನಿ (6.26).' },
  },
  {
    slug: 'purpose', title: { en: 'Duty and purpose', kn: 'ಕರ್ತವ್ಯ ಮತ್ತು ಉದ್ದೇಶ' },
    line: { en: 'Your own work, done honestly according to your nature, is better than someone else’s done well.', kn: 'ನಿಮ್ಮ ಸ್ವಭಾವಕ್ಕೆ ತಕ್ಕಂತೆ ಪ್ರಾಮಾಣಿಕವಾಗಿ ಮಾಡಿದ ನಿಮ್ಮದೇ ಕೆಲಸ, ಬೇರೆಯವರ ಕೆಲಸವನ್ನು ಚೆನ್ನಾಗಿ ಮಾಡುವುದಕ್ಕಿಂತ ಮೇಲು.' },
    verses: ['3.35', '18.45', '18.46', '18.47', '3.21'],
    talk: { id: '-BGSEtZNAlk', title: 'Swami Vivekananda on Karma & Freedom' },
    practice: { en: 'Write down the three roles you actually hold today. Ask of each: what would doing it as worship look like?', kn: 'ಇಂದು ನೀವು ನಿಜವಾಗಿ ನಿರ್ವಹಿಸುವ ಮೂರು ಪಾತ್ರಗಳನ್ನು ಬರೆಯಿರಿ. ಪ್ರತಿಯೊಂದಕ್ಕೂ ಕೇಳಿ: ಇದನ್ನು ಪೂಜೆಯಂತೆ ಮಾಡುವುದು ಹೇಗಿರುತ್ತದೆ?' },
  },
];
