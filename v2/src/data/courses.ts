import type { Song } from '../types'

export interface SongCourse {
  url: string
  title: string
  creator: string
}

export const SONG_COURSES: Record<string, SongCourse> = {
  s1: { url: 'https://www.youtube.com/watch?v=Fe0jSl2ngSs', title: 'How to play Mannish Boy — easy C-harmonica lesson with backing track and tabs', creator: 'Rone’s harmonica' },
  s2: { url: 'https://www.youtube.com/watch?v=Qdn2561wMBg', title: 'How to play Ode to Joy — Harmonica Lesson', creator: 'LearnTheHarmonica.com' },
  s3: { url: 'https://www.youtube.com/watch?v=HBB2ijN4p3g', title: 'When the Saints Go Marching In — Harmonica Lesson & Tab', creator: 'LearnTheHarmonica.com' },
  s4: { url: 'https://www.youtube.com/watch?v=4hnz9O-0uQ8', title: 'How to Play Oh! Susanna — Beginner Harmonica Lesson', creator: 'LearnTheHarmonica.com' },
  s5: { url: 'https://www.youtube.com/watch?v=pUzdwk68cDE', title: 'Learn this one blues harmonica riff — C harmonica, 2nd position, part 1', creator: 'Ronnie Shellist' },
  s6: { url: 'https://www.youtube.com/watch?v=LvzrZ_sOUvw', title: 'How to play Kansas City by Wilbert Harrison on Diatonic Harmonica', creator: 'EasyHarmonicaLesson' },
  s7: { url: 'https://www.youtube.com/watch?v=YM4RslilVao', title: '6 Simple Blues Harmonica Riffs (+Tabs)', creator: 'Harmonica com' },
  s8: { url: 'https://www.youtube.com/watch?v=8OoLDZQvIiI', title: 'Beginners Harmonica Lesson — How to play Amazing Grace on C harmonica', creator: 'Tomlin Leckie' },
  s9: { url: 'https://www.youtube.com/watch?v=mMbyL7ObxcU', title: 'How to play Blowin’ in the Wind — harmonica lesson', creator: 'LearnTheHarmonica.com' },
  s10: { url: 'https://www.youtube.com/watch?v=oZ0HyFPK2mY', title: 'How to Play House of the Rising Sun — Harmonica Lesson', creator: 'LearnTheHarmonica.com' },
  s11: { url: 'https://www.youtube.com/watch?v=C1Yam35Tclg', title: 'Learn Dueling Banjos for Harmonica, Cross Harp — Full Tabs', creator: 'Jason Ricci' },
  s12: { url: 'https://www.youtube.com/watch?v=crAs5rDZVhg', title: 'How to Play The Lion Sleeps Tonight on diatonic harmonica (C)', creator: 'ONLINEHARMONICALESSONS' },
  s13: { url: 'https://www.youtube.com/watch?v=qW-u2S9BDJU', title: 'Ain’t No Sunshine — Bill Withers harmonica lesson', creator: 'LearnTheHarmonica.com' }
}

export function withCourseDefault(song: Song, override?: Partial<Song>): Song {
  const course = SONG_COURSES[song.id]
  return {
    ...song,
    youtubeUrl: override?.youtubeUrl ?? course?.url ?? song.youtubeUrl,
    ...override
  }
}
