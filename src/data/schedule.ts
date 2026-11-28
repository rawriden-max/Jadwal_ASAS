import { ALL_CLASSES, ClassId, ScheduleDay, ScheduleSession } from '../types';

const CLASSES_ABC: ClassId[] = ['XI-A', 'XI-B', 'XI-C'];
const CLASSES_DEFG: ClassId[] = ['XI-D', 'XI-E', 'XI-F', 'XI-G'];
const CLASSES_DEFGH: ClassId[] = ['XI-D', 'XI-E', 'XI-F', 'XI-G', 'XI-H'];
const CLASS_H: ClassId[] = ['XI-H'];

export const SCHEDULE_DAYS: ScheduleDay[] = [
  {
    date: '2026-11-30',
    dayName: 'Senin',
    fullLabel: 'Senin, 30 November 2026',
    shortLabel: '30 Nov',
    sessions: [
      {
        id: '2026-11-30-s1',
        date: '2026-11-30',
        dayLabel: 'Senin, 30 November 2026',
        shortDate: '30 Nov',
        startTime: '07:45',
        endTime: '09:15',
        subjectSlug: 'bahasa-indonesia',
        classes: ALL_CLASSES
      },
      {
        id: '2026-11-30-s2',
        date: '2026-11-30',
        dayLabel: 'Senin, 30 November 2026',
        shortDate: '30 Nov',
        startTime: '09:45',
        endTime: '11:15',
        subjectSlug: 'al-quran-hadis',
        classes: ALL_CLASSES
      },
      {
        id: '2026-11-30-s3',
        date: '2026-11-30',
        dayLabel: 'Senin, 30 November 2026',
        shortDate: '30 Nov',
        startTime: '13:00',
        endTime: '14:30',
        subjectSlug: 'sejarah',
        classes: ALL_CLASSES
      }
    ]
  },
  {
    date: '2026-12-01',
    dayName: 'Selasa',
    fullLabel: 'Selasa, 1 Desember 2026',
    shortLabel: '1 Des',
    sessions: [
      {
        id: '2026-12-01-s1',
        date: '2026-12-01',
        dayLabel: 'Selasa, 1 Desember 2026',
        shortDate: '1 Des',
        startTime: '07:45',
        endTime: '09:15',
        subjectSlug: 'bahasa-inggris',
        classes: ALL_CLASSES
      },
      {
        id: '2026-12-01-s2',
        date: '2026-12-01',
        dayLabel: 'Selasa, 1 Desember 2026',
        shortDate: '1 Des',
        startTime: '09:45',
        endTime: '11:15',
        subjectSlug: 'akidah-akhlak',
        classes: ALL_CLASSES
      },
      {
        id: '2026-12-01-s3-abc',
        date: '2026-12-01',
        dayLabel: 'Selasa, 1 Desember 2026',
        shortDate: '1 Des',
        startTime: '13:00',
        endTime: '14:30',
        subjectSlug: 'informatika',
        classes: CLASSES_ABC
      },
      {
        id: '2026-12-01-s3-defgh',
        date: '2026-12-01',
        dayLabel: 'Selasa, 1 Desember 2026',
        shortDate: '1 Des',
        startTime: '13:00',
        endTime: '14:30',
        subjectSlug: 'sosiologi',
        classes: CLASSES_DEFGH
      }
    ]
  },
  {
    date: '2026-12-02',
    dayName: 'Rabu',
    fullLabel: 'Rabu, 2 Desember 2026',
    shortLabel: '2 Des',
    sessions: [
      {
        id: '2026-12-02-s1',
        date: '2026-12-02',
        dayLabel: 'Rabu, 2 Desember 2026',
        shortDate: '2 Des',
        startTime: '07:45',
        endTime: '09:15',
        subjectSlug: 'matematika',
        classes: ALL_CLASSES
      },
      {
        id: '2026-12-02-s2',
        date: '2026-12-02',
        dayLabel: 'Rabu, 2 Desember 2026',
        shortDate: '2 Des',
        startTime: '09:45',
        endTime: '11:15',
        subjectSlug: 'fikih',
        classes: ALL_CLASSES
      },
      {
        id: '2026-12-02-s3-abc',
        date: '2026-12-02',
        dayLabel: 'Rabu, 2 Desember 2026',
        shortDate: '2 Des',
        startTime: '13:00',
        endTime: '14:30',
        subjectSlug: 'biologi',
        classes: CLASSES_ABC
      },
      {
        id: '2026-12-02-s3-defgh',
        date: '2026-12-02',
        dayLabel: 'Rabu, 2 Desember 2026',
        shortDate: '2 Des',
        startTime: '13:00',
        endTime: '14:30',
        subjectSlug: 'ushul-fikih',
        classes: CLASSES_DEFGH
      }
    ]
  },
  {
    date: '2026-12-03',
    dayName: 'Kamis',
    fullLabel: 'Kamis, 3 Desember 2026',
    shortLabel: '3 Des',
    sessions: [
      {
        id: '2026-12-03-s1-abc',
        date: '2026-12-03',
        dayLabel: 'Kamis, 3 Desember 2026',
        shortDate: '3 Des',
        startTime: '07:45',
        endTime: '09:15',
        subjectSlug: 'matematika-tl',
        classes: CLASSES_ABC
      },
      {
        id: '2026-12-03-s1-defg',
        date: '2026-12-03',
        dayLabel: 'Kamis, 3 Desember 2026',
        shortDate: '3 Des',
        startTime: '07:45',
        endTime: '09:15',
        subjectSlug: 'sejarah-tl',
        classes: CLASSES_DEFG
      },
      {
        id: '2026-12-03-s1-h',
        date: '2026-12-03',
        dayLabel: 'Kamis, 3 Desember 2026',
        shortDate: '3 Des',
        startTime: '07:45',
        endTime: '09:15',
        subjectSlug: 'ilmu-tafsir',
        classes: CLASS_H
      },
      {
        id: '2026-12-03-s2',
        date: '2026-12-03',
        dayLabel: 'Kamis, 3 Desember 2026',
        shortDate: '3 Des',
        startTime: '09:45',
        endTime: '11:15',
        subjectSlug: 'ski',
        classes: ALL_CLASSES
      }
    ]
  },
  {
    date: '2026-12-04',
    dayName: 'Jumat',
    fullLabel: 'Jumat, 4 Desember 2026',
    shortLabel: '4 Des',
    sessions: [
      {
        id: '2026-12-04-s1-abc',
        date: '2026-12-04',
        dayLabel: 'Jumat, 4 Desember 2026',
        shortDate: '4 Des',
        startTime: '07:45',
        endTime: '09:15',
        subjectSlug: 'kimia',
        classes: CLASSES_ABC
      },
      {
        id: '2026-12-04-s1-defg',
        date: '2026-12-04',
        dayLabel: 'Jumat, 4 Desember 2026',
        shortDate: '4 Des',
        startTime: '07:45',
        endTime: '09:15',
        subjectSlug: 'geografi',
        classes: CLASSES_DEFG
      },
      {
        id: '2026-12-04-s1-h',
        date: '2026-12-04',
        dayLabel: 'Jumat, 4 Desember 2026',
        shortDate: '4 Des',
        startTime: '07:45',
        endTime: '09:15',
        subjectSlug: 'ilmu-hadis',
        classes: CLASS_H
      },
      {
        id: '2026-12-04-s2',
        date: '2026-12-04',
        dayLabel: 'Jumat, 4 Desember 2026',
        shortDate: '4 Des',
        startTime: '09:45',
        endTime: '11:15',
        subjectSlug: 'pendidikan-pancasila',
        classes: ALL_CLASSES
      }
    ]
  },
  {
    date: '2026-12-07',
    dayName: 'Senin',
    fullLabel: 'Senin, 7 Desember 2026',
    shortLabel: '7 Des',
    sessions: [
      {
        id: '2026-12-07-s1-abc',
        date: '2026-12-07',
        dayLabel: 'Senin, 7 Desember 2026',
        shortDate: '7 Des',
        startTime: '07:45',
        endTime: '09:15',
        subjectSlug: 'fisika',
        classes: CLASSES_ABC
      },
      {
        id: '2026-12-07-s1-defgh',
        date: '2026-12-07',
        dayLabel: 'Senin, 7 Desember 2026',
        shortDate: '7 Des',
        startTime: '07:45',
        endTime: '09:15',
        subjectSlug: 'ekonomi',
        classes: CLASSES_DEFGH
      },
      {
        id: '2026-12-07-s2',
        date: '2026-12-07',
        dayLabel: 'Senin, 7 Desember 2026',
        shortDate: '7 Des',
        startTime: '09:45',
        endTime: '11:15',
        subjectSlug: 'bahasa-arab',
        classes: ALL_CLASSES
      }
    ]
  }
];

export const ALL_SESSIONS: ScheduleSession[] = SCHEDULE_DAYS.flatMap((d) => d.sessions);

export function getSessionsForClass(classId: ClassId): ScheduleSession[] {
  return ALL_SESSIONS.filter((s) => s.classes.includes(classId));
}

export function getSessionForSubjectAndClass(
  subjectSlug: string,
  classId: ClassId
): ScheduleSession | undefined {
  return ALL_SESSIONS.find(
    (s) => s.subjectSlug === subjectSlug && s.classes.includes(classId)
  );
}
