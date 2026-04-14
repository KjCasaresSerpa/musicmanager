import { Howl } from 'howler';

const sounds = {
  click: new Howl({
    src: ['https://assets.mixkit.co/active_storage/sfx/2073/2073-preview.mp3'],
    volume: 0.15,
  }),
  success: new Howl({
    src: ['https://assets.mixkit.co/active_storage/sfx/1362/1362-preview.mp3'],
    volume: 0.2,
  }),
  delete: new Howl({
    src: ['https://assets.mixkit.co/active_storage/sfx/2074/2074-preview.mp3'],
    volume: 0.15,
  }),
  error: new Howl({
    src: ['https://assets.mixkit.co/active_storage/sfx/2955/2955-preview.mp3'],
    volume: 0.15,
  }),
  play: new Howl({
    src: ['https://assets.mixkit.co/active_storage/sfx/1361/1361-preview.mp3'],
    volume: 0.2,
  }),
  login: new Howl({
    src: ['https://assets.mixkit.co/active_storage/sfx/1363/1363-preview.mp3'],
    volume: 0.2,
  }),
};

export const playSound = (sound: keyof typeof sounds) => {
  try {
    sounds[sound].play();
  } catch (error) {
    console.warn('Error reproduciendo sonido:', error);
  }
};