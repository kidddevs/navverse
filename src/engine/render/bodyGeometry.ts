import { BufferGeometry, Float32BufferAttribute } from "three";

/**
 * UV sphere with its poles on +Z (the celestial north pole in our world frame)
 * and texture longitude increasing with the vertex angle around Z.
 *
 * This is deliberate: a body-fixed texture can then be aligned with a single
 * rotation around Z (Earth: GMST; the Moon: face the Earth), instead of the
 * rotated-poles bookkeeping that three's default Y-up SphereGeometry needs.
 */
export function createBodyGeometry(radius = 1, widthSegments = 96, heightSegments = 48): BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let j = 0; j <= heightSegments; j++) {
    const v = j / heightSegments;
    const lat = -Math.PI / 2 + Math.PI * v;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    for (let i = 0; i <= widthSegments; i++) {
      const u = i / widthSegments;
      const lon = -Math.PI + Math.PI * 2 * u;
      const x = cosLat * Math.cos(lon);
      const y = cosLat * Math.sin(lon);
      const z = sinLat;
      positions.push(x * radius, y * radius, z * radius);
      normals.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let j = 0; j < heightSegments; j++) {
    for (let i = 0; i < widthSegments; i++) {
      const a = j * (widthSegments + 1) + i;
      const b = a + 1;
      const c = a + widthSegments + 1;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  return geometry;
}
