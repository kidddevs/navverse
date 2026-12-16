/**
 * Double-precision 3D vector.
 *
 * The observable universe spans ~29 orders of magnitude, so every CPU-side
 * astronomy computation runs in Float64. Float32 only touches the GPU, in
 * coordinates relative to the camera (see the floating-origin renderer).
 */
export class Vec3d {
  constructor(
    public x = 0,
    public y = 0,
    public z = 0,
  ) {}

  static zero(): Vec3d {
    return new Vec3d(0, 0, 0);
  }

  static fromArray(values: ArrayLike<number>): Vec3d {
    return new Vec3d(values[0] ?? 0, values[1] ?? 0, values[2] ?? 0);
  }

  clone(): Vec3d {
    return new Vec3d(this.x, this.y, this.z);
  }

  set(x: number, y: number, z: number): this {
    this.x = x;
    this.y = y;
    this.z = z;
    return this;
  }

  copy(v: Vec3d): this {
    return this.set(v.x, v.y, v.z);
  }

  add(v: Vec3d): Vec3d {
    return new Vec3d(this.x + v.x, this.y + v.y, this.z + v.z);
  }

  sub(v: Vec3d): Vec3d {
    return new Vec3d(this.x - v.x, this.y - v.y, this.z - v.z);
  }

  scale(s: number): Vec3d {
    return new Vec3d(this.x * s, this.y * s, this.z * s);
  }

  addScaled(v: Vec3d, s: number): Vec3d {
    return new Vec3d(this.x + v.x * s, this.y + v.y * s, this.z + v.z * s);
  }

  dot(v: Vec3d): number {
    return this.x * v.x + this.y * v.y + this.z * v.z;
  }

  cross(v: Vec3d): Vec3d {
    return new Vec3d(
      this.y * v.z - this.z * v.y,
      this.z * v.x - this.x * v.z,
      this.x * v.y - this.y * v.x,
    );
  }

  lengthSq(): number {
    return this.dot(this);
  }

  length(): number {
    return Math.sqrt(this.lengthSq());
  }

  normalize(): Vec3d {
    const len = this.length();
    return len > 0 ? this.scale(1 / len) : new Vec3d(0, 0, 0);
  }

  distanceTo(v: Vec3d): number {
    return this.sub(v).length();
  }

  lerp(v: Vec3d, t: number): Vec3d {
    return new Vec3d(
      this.x + (v.x - this.x) * t,
      this.y + (v.y - this.y) * t,
      this.z + (v.z - this.z) * t,
    );
  }

  toArray(): [number, number, number] {
    return [this.x, this.y, this.z];
  }
}
