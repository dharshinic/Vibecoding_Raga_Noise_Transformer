export interface Raga {
  name: string;
  timeOfDay: string;
  scale: string[];
  rootNote: string;
  description: string;
}

export const RAGAS: Raga[] = [
  {
    name: 'Ahir Bhairav',
    timeOfDay: 'Morning',
    scale: ['C4', 'C#4', 'E4', 'F4', 'G4', 'A4', 'A#4', 'C5', 'A#4', 'A4', 'G4', 'F4', 'E4', 'C#4', 'C4'],
    rootNote: 'C3',
    description: 'A serene morning raga evoking a mix of devotion and gentle awakening.'
  },
  {
    name: 'Bhimpalasi',
    timeOfDay: 'Afternoon',
    scale: ['C4', 'D#4', 'F4', 'G4', 'A#4', 'C5', 'A#4', 'A4', 'G4', 'F4', 'D#4', 'D4', 'C4'],
    rootNote: 'C3',
    description: 'A late afternoon raga that carries a feeling of yearning and deep introspection.'
  },
  {
    name: 'Yaman',
    timeOfDay: 'Evening',
    scale: ['C4', 'D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C5', 'B4', 'A4', 'G4', 'F#4', 'E4', 'D4', 'C4'],
    rootNote: 'C3',
    description: 'A majestic evening raga full of peace, grace, and unfolding mysteries.'
  },
  {
    name: 'Malkauns',
    timeOfDay: 'Night',
    scale: ['C4', 'D#4', 'F4', 'G#4', 'A#4', 'C5', 'A#4', 'G#4', 'F4', 'D#4', 'C4'],
    rootNote: 'C3',
    description: 'A deep, meditative night raga that is both haunting and profoundly calming.'
  }
];

export const getCurrentRaga = (): Raga => {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 12) return RAGAS[0];
  if (hour >= 12 && hour < 18) return RAGAS[1];
  if (hour >= 18 && hour <= 23) return RAGAS[2];
  return RAGAS[3];
};
