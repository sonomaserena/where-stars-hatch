// Reflect Z to translate the shared left-handed fixture into PlayCanvas space.
function surface(rings, segments, endAngle, profile, hasBottomPole = false) {
  const positions = [], normals = [], indices = [];
  for (let ring = 0; ring <= rings; ring++) {
    const [radius, y, dr, dy] = profile(ring / rings * endAngle);
    const pole = ring === 0 ? 1 : hasBottomPole && ring === rings ? -1 : 0;
    const length = Math.hypot(dr, dy);
    for (let segment = 0; segment <= segments; segment++) {
      const angle = (segment % segments) / segments * 2 * Math.PI;
      const x = Math.cos(angle), z = -Math.sin(angle);
      if (pole) {
        positions.push(0, y, 0);
        normals.push(0, pole, 0);
      } else {
        positions.push(radius * x, y, radius * z);
        normals.push(-dy * x / length, dr / length, -dy * z / length);
      }
    }
  }
  for (let ring = 0; ring < rings; ring++) {
    for (let segment = 0; segment < segments; segment++) {
      const a = ring * (segments + 1) + segment;
      const b = a + segments + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  return { positions, normals, indices };
}

export function fixtureGeometry({ egg, ground }) {
  const [diameter, height] = egg.axes;
  return {
    egg: surface(egg.rings, egg.segments, Math.PI, (t) => {
      const c = Math.cos(t), s = Math.sin(t);
      const radius = diameter / 2, halfHeight = height / 2, taper = 0.18;
      return [
        radius * s * (1 - taper * c), halfHeight * (c + 1),
        radius * (c * (1 - taper * c) + taper * s * s), -halfHeight * s
      ];
    }, true),
    ground: surface(ground.rings, ground.segments, ground.polarAngle, (t) => {
      const r = ground.radius;
      return [r * Math.sin(t), r * (Math.cos(t) - 1), r * Math.cos(t), -r * Math.sin(t)];
    })
  };
}
