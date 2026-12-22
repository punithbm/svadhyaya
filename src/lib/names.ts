// Chapter names in letters everyone can read: "Arjuna Vishada Yoga", or Kannada script.
import Sanscript from '@indic-transliteration/sanscript';
import { chapterInfo } from '../content/chapters';

export const yogaName = (ch: number) =>
  chapterInfo[ch].iast.replace(/Saṃny/g, 'Sanny').replace(/[ṣś]/g, 'sh').replace(/[ṢŚ]/g, 'Sh').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const yogaNameKn = (ch: number): string => Sanscript.t(chapterInfo[ch].sa, 'devanagari', 'kannada');
