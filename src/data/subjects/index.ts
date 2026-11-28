import { ClassId, SubjectData, SubjectSlug } from '../../types';
import { bahasaIndonesiaSubject } from './bahasa-indonesia';
import { alQuranHadisSubject } from './al-quran-hadis';
import { sejarahSubject } from './sejarah';
import { bahasaInggrisSubject } from './bahasa-inggris';
import { akidahAkhlakSubject } from './akidah-akhlak';
import { informatikaSubject } from './informatika';
import { sosiologiSubject } from './sosiologi';
import { matematikaSubject } from './matematika';
import { fikihSubject } from './fikih';
import { biologiSubject } from './biologi';
import { ushulFikihSubject } from './ushul-fikih';
import { matematikaTlSubject } from './matematika-tl';
import { sejarahTlSubject } from './sejarah-tl';
import { ilmuTafsirSubject } from './ilmu-tafsir';
import { skiSubject } from './ski';
import { kimiaSubject } from './kimia';
import { geografiSubject } from './geografi';
import { ilmuHadisSubject } from './ilmu-hadis';
import { pendidikanPancasilaSubject } from './pendidikan-pancasila';
import { fisikaSubject } from './fisika';
import { ekonomiSubject } from './ekonomi';
import { bahasaArabSubject } from './bahasa-arab';

export const ALL_SUBJECTS: SubjectData[] = [
  bahasaIndonesiaSubject,
  alQuranHadisSubject,
  sejarahSubject,
  bahasaInggrisSubject,
  akidahAkhlakSubject,
  informatikaSubject,
  sosiologiSubject,
  matematikaSubject,
  fikihSubject,
  biologiSubject,
  ushulFikihSubject,
  matematikaTlSubject,
  sejarahTlSubject,
  ilmuTafsirSubject,
  skiSubject,
  kimiaSubject,
  geografiSubject,
  ilmuHadisSubject,
  pendidikanPancasilaSubject,
  fisikaSubject,
  ekonomiSubject,
  bahasaArabSubject
];

export const SUBJECTS_BY_SLUG: Record<SubjectSlug, SubjectData> = ALL_SUBJECTS.reduce(
  (acc, item) => {
    acc[item.slug] = item;
    return acc;
  },
  {} as Record<SubjectSlug, SubjectData>
);

export function getSubjectsForClass(classId: ClassId): SubjectData[] {
  return ALL_SUBJECTS.filter((s) => s.classes.includes(classId));
}
