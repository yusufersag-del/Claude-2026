// Uygulamanın renk ve ölçü sistemi. Tasarımı değiştirmek için önce buraya bakın.
export const colors = {
  bg: '#0B2A20', // ana arka plan (koyu yeşil)
  surface: '#123A2D', // kartlar
  surfaceHigh: '#1A4A3A', // vurgulu kart
  border: '#24574A',
  text: '#F4EFE3', // ana yazı (krem)
  textMuted: '#A9BFB5',
  gold: '#D9B45A', // vurgu rengi
  goldSoft: 'rgba(217,180,90,0.16)',
  halal: '#4CC38A',
  doubtful: '#E8B64C',
  haram: '#E5675C',
};

export const radius = { sm: 10, md: 16, lg: 24, full: 999 };
export const space = (n: number) => n * 4;
