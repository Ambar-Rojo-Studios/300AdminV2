/** Negro o blanco, el que tenga más contraste (WCAG) sobre un color #rrggbb. */
export function textoSobre(hex: string): '#000000' | '#ffffff' {
  const [r, g, b] = [1, 3, 5].map(i => {
    const canal = parseInt(hex.slice(i, i + 2), 16) / 255;
    return canal <= 0.03928 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000000' : '#ffffff';
}
