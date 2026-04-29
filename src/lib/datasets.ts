export type Point = { x: number; y: number; label: number };

export const generateData = (type: 'circle' | 'xor' | 'gaussian', numPoints: number = 300): Point[] => {
  const points: Point[] = [];
  for (let i = 0; i < numPoints; i++) {
    if (type === 'circle') {
      const r = Math.random() * 5;
      const angle = Math.random() * 2 * Math.PI;
      const x = r * Math.cos(angle);
      const y = r * Math.sin(angle);
      const label = r < 2.5 ? 0 : 1;
      points.push({ x, y, label });
    } else if (type === 'xor') {
      const x = (Math.random() * 10) - 5;
      const y = (Math.random() * 10) - 5;
      const label = (x > 0 && y > 0) || (x < 0 && y < 0) ? 0 : 1;
      points.push({ x, y, label });
    } else if (type === 'gaussian') {
      const label = Math.random() > 0.5 ? 1 : 0;
      const cx = label === 1 ? 2 : -2;
      const cy = label === 1 ? 2 : -2;
      const x = cx + randn() * 1.5;
      const y = cy + randn() * 1.5;
      points.push({ x, y, label });
    }
  }
  return points;
};

function randn() {
  let u = 0, v = 0;
  while(u === 0) u = Math.random();
  while(v === 0) v = Math.random();
  return Math.sqrt( -2.0 * Math.log( u ) ) * Math.cos( 2.0 * Math.PI * v );
}
