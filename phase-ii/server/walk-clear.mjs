const obstacles = [];
function solid(x, z, w, d, round = false) {
  obstacles.push({ x, z, w, d, round });
}
solid(0, 0, 9, 9, true);
const houses = [
  [-16, -26, 11, 10, 6, 5, 0, "#e4ab89", false],
  [13, -26, 10, 10, 5, 4, 0, "#f4d4a4", true],
  [-26, -13, 10, 10, 5, 4, 1, "#c47d70", true],
  [-26, 0, 12, 10, 7, 5, 1, "#f0c89b", false],
  [-26, 14, 9, 10, 5, 5, 1, "#bc8e88", false],
  [26, -14, 11, 10, 7, 5, -1, "#af756d", false],
  [26, 0, 10, 10, 5.5, 4, -1, "#efb78f", true],
  [26, 13, 11, 10, 6, 4, -1, "#eed6b0", false],
  [-14, 26, 12, 10, 6, 4, 2, "#edc090", true],
  [13, 26, 10, 10, 6, 5, 2, "#b67768", false],
  [-12, 38, 10, 9, 5, 4, 1, "#c99380", false],
  [12, 38, 10, 9, 7, 4, -1, "#e5b890", true]
];
houses.forEach(([x, z, w, d, h, r, t, c, hip], i) => {
  solid(x, z, t % 2 ? d : w, t % 2 ? w : d);
});
for (const x of [-15, 15])
  for (const z of [-9, -3, 3, 9]) {
    solid(x, z, 3, 4);
  }
function pine(x, z, h) {
  const w = h * 0.46;
  if (Math.abs(x) < 22 && Math.abs(z) < 46) solid(x, z, w, w, true);
}
for (const [x, z, h] of [
  [-18, 17, 9],
  [17, 17, 7],
  [-18, -17, 7],
  [19, -19, 8],
  [-8, -22, 8],
  [6, -23, 6],
  [-6, 22, 7],
  [6, 23, 8.5],
  [-5, 31, 6],
  [5, 33, 7],
  [-6, -32, 6],
  [7, -37, 9]
])
  pine(x, z, h);
for (let i = 0; i < 130; i++) {
  const a = i * 2.4, r = 42 + 14 * Math.sin(i * 3.8) ** 2;
  const x = Math.cos(a) * r, z = Math.sin(a) * r;
  if (Math.abs(x) > 10 && (Math.abs(x) > 33 || Math.abs(z) > 33) && !(z > 30 && Math.abs(x) < 21))
    pine(x, z, 6 + 8 * Math.cos(i) ** 2);
}
const lamps = [];
const benches = [];
for (const s of [-1, 1]) {
  for (const z of [-37, -27, -16, 16, 27, 39]) lamps.push([s * 3.61, z]);
  for (const z of [-12, 0, 12]) lamps.push([s * 11.55, z]);
  for (const z of [-13, 13]) benches.push([s * 9, z]);
}
for (const [x, z] of lamps) solid(x, z, 0.62, 0.62, true);
for (const [x, z] of benches) solid(x, z, 2.42, 0.82);
for (const [x, z, , d, , , q] of houses) {
  solid(
    x + Math.sin(q * Math.PI / 2) * d / 2,
    z + Math.cos(q * Math.PI / 2) * d / 2,
    q % 2 ? 1.8 : 2.2,
    q % 2 ? 2.2 : 1.8
  );
}
solid(-6, 13, 1.28, 1.28, true);
const REVISION = "187";
const _cache = {};
function enhanceLogMessage(params) {
  const message = params[0];
  if (typeof message === "string" && message.startsWith("TSL:")) {
    const stackTrace = params[1];
    if (stackTrace && stackTrace.isStackTrace) {
      params[0] += " " + stackTrace.getLocation();
    } else {
      params[1] = 'Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.';
    }
  }
  return params;
}
function warn(...params) {
  params = enhanceLogMessage(params);
  const message = "THREE." + params.shift();
  {
    const stackTrace = params[0];
    if (stackTrace && stackTrace.isStackTrace) {
      console.warn(stackTrace.getError(message));
    } else {
      console.warn(message, ...params);
    }
  }
}
function warnOnce(...params) {
  const message = params.join(" ");
  if (message in _cache) return;
  _cache[message] = true;
  warn(...params);
}
function lerp(x, y, t) {
  return (1 - t) * x + t * y;
}
function smootherstep(x, min, max) {
  if (x <= min) return 0;
  if (x >= max) return 1;
  x = (x - min) / (max - min);
  return x * x * x * (x * (x * 6 - 15) + 10);
}
const MathUtils = {
  /**
   * Returns a value linearly interpolated from two known points based on the given interval -
   * `t = 0` will return `x` and `t = 1` will return `y`.
   *
   * @static
   * @method
   * @param {number} x - The start point
   * @param {number} y - The end point.
   * @param {number} t - The interpolation factor in the closed interval `[0, 1]`.
   * @return {number} The interpolated value.
   */
  lerp,
  /**
   * A [variation on smoothstep](https://en.wikipedia.org/wiki/Smoothstep#Variations)
   * that has zero 1st and 2nd order derivatives at x=0 and x=1.
   *
   * @static
   * @method
   * @param {number} x - The value to evaluate based on its position between min and max.
   * @param {number} min - The min value. Any x value below min will be `0`.
   * @param {number} max - The max value. Any x value above max will be `1`.
   * @return {number} The alternated value.
   */
  smootherstep
};
const _Matrix3 = class _Matrix3 {
  /**
   * Constructs a new 3x3 matrix. The arguments are supposed to be
   * in row-major order. If no arguments are provided, the constructor
   * initializes the matrix as an identity matrix.
   *
   * @param {number} [n11] - 1-1 matrix element.
   * @param {number} [n12] - 1-2 matrix element.
   * @param {number} [n13] - 1-3 matrix element.
   * @param {number} [n21] - 2-1 matrix element.
   * @param {number} [n22] - 2-2 matrix element.
   * @param {number} [n23] - 2-3 matrix element.
   * @param {number} [n31] - 3-1 matrix element.
   * @param {number} [n32] - 3-2 matrix element.
   * @param {number} [n33] - 3-3 matrix element.
   */
  constructor(n11, n12, n13, n21, n22, n23, n31, n32, n33) {
    this.elements = [
      1,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      1
    ];
    if (n11 !== void 0) {
      this.set(n11, n12, n13, n21, n22, n23, n31, n32, n33);
    }
  }
  /**
   * Sets the elements of the matrix.The arguments are supposed to be
   * in row-major order.
   *
   * @param {number} [n11] - 1-1 matrix element.
   * @param {number} [n12] - 1-2 matrix element.
   * @param {number} [n13] - 1-3 matrix element.
   * @param {number} [n21] - 2-1 matrix element.
   * @param {number} [n22] - 2-2 matrix element.
   * @param {number} [n23] - 2-3 matrix element.
   * @param {number} [n31] - 3-1 matrix element.
   * @param {number} [n32] - 3-2 matrix element.
   * @param {number} [n33] - 3-3 matrix element.
   * @return {Matrix3} A reference to this matrix.
   */
  set(n11, n12, n13, n21, n22, n23, n31, n32, n33) {
    const te = this.elements;
    te[0] = n11;
    te[1] = n21;
    te[2] = n31;
    te[3] = n12;
    te[4] = n22;
    te[5] = n32;
    te[6] = n13;
    te[7] = n23;
    te[8] = n33;
    return this;
  }
  /**
   * Sets this matrix to the 3x3 identity matrix.
   *
   * @return {Matrix3} A reference to this matrix.
   */
  identity() {
    this.set(
      1,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      1
    );
    return this;
  }
  /**
   * Copies the values of the given matrix to this instance.
   *
   * @param {Matrix3} m - The matrix to copy.
   * @return {Matrix3} A reference to this matrix.
   */
  copy(m) {
    const te = this.elements;
    const me = m.elements;
    te[0] = me[0];
    te[1] = me[1];
    te[2] = me[2];
    te[3] = me[3];
    te[4] = me[4];
    te[5] = me[5];
    te[6] = me[6];
    te[7] = me[7];
    te[8] = me[8];
    return this;
  }
  /**
   * Extracts the basis of this matrix into the three axis vectors provided.
   *
   * @param {Vector3} xAxis - The basis's x axis.
   * @param {Vector3} yAxis - The basis's y axis.
   * @param {Vector3} zAxis - The basis's z axis.
   * @return {Matrix3} A reference to this matrix.
   */
  extractBasis(xAxis, yAxis, zAxis) {
    xAxis.setFromMatrix3Column(this, 0);
    yAxis.setFromMatrix3Column(this, 1);
    zAxis.setFromMatrix3Column(this, 2);
    return this;
  }
  /**
   * Set this matrix to the upper 3x3 matrix of the given 4x4 matrix.
   *
   * @param {Matrix4} m - The 4x4 matrix.
   * @return {Matrix3} A reference to this matrix.
   */
  setFromMatrix4(m) {
    const me = m.elements;
    this.set(
      me[0],
      me[4],
      me[8],
      me[1],
      me[5],
      me[9],
      me[2],
      me[6],
      me[10]
    );
    return this;
  }
  /**
   * Post-multiplies this matrix by the given 3x3 matrix.
   *
   * @param {Matrix3} m - The matrix to multiply with.
   * @return {Matrix3} A reference to this matrix.
   */
  multiply(m) {
    return this.multiplyMatrices(this, m);
  }
  /**
   * Pre-multiplies this matrix by the given 3x3 matrix.
   *
   * @param {Matrix3} m - The matrix to multiply with.
   * @return {Matrix3} A reference to this matrix.
   */
  premultiply(m) {
    return this.multiplyMatrices(m, this);
  }
  /**
   * Multiples the given 3x3 matrices and stores the result
   * in this matrix.
   *
   * @param {Matrix3} a - The first matrix.
   * @param {Matrix3} b - The second matrix.
   * @return {Matrix3} A reference to this matrix.
   */
  multiplyMatrices(a, b) {
    const ae = a.elements;
    const be = b.elements;
    const te = this.elements;
    const a11 = ae[0], a12 = ae[3], a13 = ae[6];
    const a21 = ae[1], a22 = ae[4], a23 = ae[7];
    const a31 = ae[2], a32 = ae[5], a33 = ae[8];
    const b11 = be[0], b12 = be[3], b13 = be[6];
    const b21 = be[1], b22 = be[4], b23 = be[7];
    const b31 = be[2], b32 = be[5], b33 = be[8];
    te[0] = a11 * b11 + a12 * b21 + a13 * b31;
    te[3] = a11 * b12 + a12 * b22 + a13 * b32;
    te[6] = a11 * b13 + a12 * b23 + a13 * b33;
    te[1] = a21 * b11 + a22 * b21 + a23 * b31;
    te[4] = a21 * b12 + a22 * b22 + a23 * b32;
    te[7] = a21 * b13 + a22 * b23 + a23 * b33;
    te[2] = a31 * b11 + a32 * b21 + a33 * b31;
    te[5] = a31 * b12 + a32 * b22 + a33 * b32;
    te[8] = a31 * b13 + a32 * b23 + a33 * b33;
    return this;
  }
  /**
   * Multiplies every component of the matrix by the given scalar.
   *
   * @param {number} s - The scalar.
   * @return {Matrix3} A reference to this matrix.
   */
  multiplyScalar(s) {
    const te = this.elements;
    te[0] *= s;
    te[3] *= s;
    te[6] *= s;
    te[1] *= s;
    te[4] *= s;
    te[7] *= s;
    te[2] *= s;
    te[5] *= s;
    te[8] *= s;
    return this;
  }
  /**
   * Computes and returns the determinant of this matrix.
   *
   * @return {number} The determinant.
   */
  determinant() {
    const te = this.elements;
    const a = te[0], b = te[1], c = te[2], d = te[3], e = te[4], f = te[5], g = te[6], h = te[7], i = te[8];
    return a * e * i - a * f * h - b * d * i + b * f * g + c * d * h - c * e * g;
  }
  /**
   * Inverts this matrix, using the [analytic method](https://en.wikipedia.org/wiki/Invertible_matrix#Analytic_solution).
   * You can not invert with a determinant of zero. If you attempt this, the method produces
   * a zero matrix instead.
   *
   * @return {Matrix3} A reference to this matrix.
   */
  invert() {
    const te = this.elements, n11 = te[0], n21 = te[1], n31 = te[2], n12 = te[3], n22 = te[4], n32 = te[5], n13 = te[6], n23 = te[7], n33 = te[8], t11 = n33 * n22 - n32 * n23, t12 = n32 * n13 - n33 * n12, t13 = n23 * n12 - n22 * n13, det = n11 * t11 + n21 * t12 + n31 * t13;
    if (det === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
    const detInv = 1 / det;
    te[0] = t11 * detInv;
    te[1] = (n31 * n23 - n33 * n21) * detInv;
    te[2] = (n32 * n21 - n31 * n22) * detInv;
    te[3] = t12 * detInv;
    te[4] = (n33 * n11 - n31 * n13) * detInv;
    te[5] = (n31 * n12 - n32 * n11) * detInv;
    te[6] = t13 * detInv;
    te[7] = (n21 * n13 - n23 * n11) * detInv;
    te[8] = (n22 * n11 - n21 * n12) * detInv;
    return this;
  }
  /**
   * Transposes this matrix in place.
   *
   * @return {Matrix3} A reference to this matrix.
   */
  transpose() {
    let tmp;
    const m = this.elements;
    tmp = m[1];
    m[1] = m[3];
    m[3] = tmp;
    tmp = m[2];
    m[2] = m[6];
    m[6] = tmp;
    tmp = m[5];
    m[5] = m[7];
    m[7] = tmp;
    return this;
  }
  /**
   * Computes the normal matrix which is the inverse transpose of the upper
   * left 3x3 portion of the given 4x4 matrix.
   *
   * @param {Matrix4} matrix4 - The 4x4 matrix.
   * @return {Matrix3} A reference to this matrix.
   */
  getNormalMatrix(matrix4) {
    return this.setFromMatrix4(matrix4).invert().transpose();
  }
  /**
   * Transposes this matrix into the supplied array, and returns itself unchanged.
   *
   * @param {Array<number>} r - An array to store the transposed matrix elements.
   * @return {Matrix3} A reference to this matrix.
   */
  transposeIntoArray(r) {
    const m = this.elements;
    r[0] = m[0];
    r[1] = m[3];
    r[2] = m[6];
    r[3] = m[1];
    r[4] = m[4];
    r[5] = m[7];
    r[6] = m[2];
    r[7] = m[5];
    r[8] = m[8];
    return this;
  }
  /**
   * Sets the UV transform matrix from offset, repeat, rotation, and center.
   *
   * @param {number} tx - Offset x.
   * @param {number} ty - Offset y.
   * @param {number} sx - Repeat x.
   * @param {number} sy - Repeat y.
   * @param {number} rotation - Rotation, in radians. Positive values rotate counterclockwise.
   * @param {number} cx - Center x of rotation.
   * @param {number} cy - Center y of rotation
   * @return {Matrix3} A reference to this matrix.
   */
  setUvTransform(tx, ty, sx, sy, rotation, cx, cy) {
    const c = Math.cos(rotation);
    const s = Math.sin(rotation);
    this.set(
      sx * c,
      sx * s,
      -sx * (c * cx + s * cy) + cx + tx,
      -sy * s,
      sy * c,
      -sy * (-s * cx + c * cy) + cy + ty,
      0,
      0,
      1
    );
    return this;
  }
  /**
   * Scales this matrix with the given scalar values.
   *
   * @deprecated
   * @param {number} sx - The amount to scale in the X axis.
   * @param {number} sy - The amount to scale in the Y axis.
   * @return {Matrix3} A reference to this matrix.
   */
  scale(sx, sy) {
    warnOnce("Matrix3: .scale() is deprecated. Use .makeScale() instead.");
    this.premultiply(_m3.makeScale(sx, sy));
    return this;
  }
  /**
   * Rotates this matrix by the given angle.
   *
   * @deprecated
   * @param {number} theta - The rotation in radians.
   * @return {Matrix3} A reference to this matrix.
   */
  rotate(theta) {
    warnOnce("Matrix3: .rotate() is deprecated. Use .makeRotation() instead.");
    this.premultiply(_m3.makeRotation(-theta));
    return this;
  }
  /**
   * Translates this matrix by the given scalar values.
   *
   * @deprecated
   * @param {number} tx - The amount to translate in the X axis.
   * @param {number} ty - The amount to translate in the Y axis.
   * @return {Matrix3} A reference to this matrix.
   */
  translate(tx, ty) {
    warnOnce("Matrix3: .translate() is deprecated. Use .makeTranslation() instead.");
    this.premultiply(_m3.makeTranslation(tx, ty));
    return this;
  }
  // for 2D Transforms
  /**
   * Sets this matrix as a 2D translation transform.
   *
   * @param {number|Vector2} x - The amount to translate in the X axis or alternatively a translation vector.
   * @param {number} y - The amount to translate in the Y axis.
   * @return {Matrix3} A reference to this matrix.
   */
  makeTranslation(x, y) {
    if (x.isVector2) {
      this.set(
        1,
        0,
        x.x,
        0,
        1,
        x.y,
        0,
        0,
        1
      );
    } else {
      this.set(
        1,
        0,
        x,
        0,
        1,
        y,
        0,
        0,
        1
      );
    }
    return this;
  }
  /**
   * Sets this matrix as a 2D rotational transformation.
   *
   * @param {number} theta - The rotation in radians.
   * @return {Matrix3} A reference to this matrix.
   */
  makeRotation(theta) {
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    this.set(
      c,
      -s,
      0,
      s,
      c,
      0,
      0,
      0,
      1
    );
    return this;
  }
  /**
   * Sets this matrix as a 2D scale transform.
   *
   * @param {number} x - The amount to scale in the X axis.
   * @param {number} y - The amount to scale in the Y axis.
   * @return {Matrix3} A reference to this matrix.
   */
  makeScale(x, y) {
    this.set(
      x,
      0,
      0,
      0,
      y,
      0,
      0,
      0,
      1
    );
    return this;
  }
  /**
   * Returns `true` if this matrix is equal with the given one.
   *
   * @param {Matrix3} matrix - The matrix to test for equality.
   * @return {boolean} Whether this matrix is equal with the given one.
   */
  equals(matrix) {
    const te = this.elements;
    const me = matrix.elements;
    for (let i = 0; i < 9; i++) {
      if (te[i] !== me[i]) return false;
    }
    return true;
  }
  /**
   * Sets the elements of the matrix from the given array.
   *
   * @param {Array<number>} array - The matrix elements in column-major order.
   * @param {number} [offset=0] - Index of the first element in the array.
   * @return {Matrix3} A reference to this matrix.
   */
  fromArray(array, offset = 0) {
    for (let i = 0; i < 9; i++) {
      this.elements[i] = array[i + offset];
    }
    return this;
  }
  /**
   * Writes the elements of this matrix to the given array. If no array is provided,
   * the method returns a new instance.
   *
   * @param {Array<number>} [array=[]] - The target array holding the matrix elements in column-major order.
   * @param {number} [offset=0] - Index of the first element in the array.
   * @return {Array<number>} The matrix elements in column-major order.
   */
  toArray(array = [], offset = 0) {
    const te = this.elements;
    array[offset] = te[0];
    array[offset + 1] = te[1];
    array[offset + 2] = te[2];
    array[offset + 3] = te[3];
    array[offset + 4] = te[4];
    array[offset + 5] = te[5];
    array[offset + 6] = te[6];
    array[offset + 7] = te[7];
    array[offset + 8] = te[8];
    return array;
  }
  /**
   * Returns a matrix with copied values from this instance.
   *
   * @return {Matrix3} A clone of this instance.
   */
  clone() {
    return new this.constructor().fromArray(this.elements);
  }
};
_Matrix3.prototype.isMatrix3 = true;
let Matrix3 = _Matrix3;
const _m3 = /* @__PURE__ */ new Matrix3();
if (typeof __THREE_DEVTOOLS__ !== "undefined") {
  __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register", { detail: {
    revision: REVISION
  } }));
}
if (typeof window !== "undefined") {
  if (window.__THREE__) {
    warn("WARNING: Multiple instances of Three.js being imported.");
  } else {
    window.__THREE__ = REVISION;
  }
}
const _m$1 = /* @__PURE__ */ new Matrix3();
_m$1.set(-1, 0, 0, 0, 1, 0, 0, 0, 1);
const _m = /* @__PURE__ */ new Matrix3();
_m.set(-1, 0, 0, 0, 1, 0, 0, 0, 1);
const roadStart = 47, bridgeStart = 173, terraceStart = 209;
const westBend = 105, bridgeAxis = 30, deck = 20, halfSpan = 4;
const ease = MathUtils.smootherstep;
const mix = MathUtils.lerp;
function climb(t, length) {
  const ramp = 8;
  if (t < ramp) return t * t / (2 * ramp * (length - ramp));
  if (t > length - ramp)
    return 1 - (length - t) ** 2 / (2 * ramp * (length - ramp));
  return (t - ramp / 2) / (length - ramp);
}
function roadStation(n) {
  const lower = n <= westBend;
  const length = lower ? westBend - roadStart : 166 - westBend;
  const distance = Math.min(length, n - (lower ? roadStart : westBend));
  const phi = distance / length * Math.PI;
  const a = lower ? phi : phi + 0.28 * Math.sin(phi);
  const x = lower ? -5 * (1 - Math.cos(a)) : -10 + 20 * (1 - Math.cos(a));
  const y = lower ? mix(0.015, 10.4, climb(distance, length)) : mix(10.4, deck, climb(distance, length)) - 0.8 * Math.sin(phi) ** 2;
  const tangent = (lower ? -5 : 20) * Math.PI / length * Math.sin(a) * (lower ? 1 : 1 + 0.28 * Math.cos(phi));
  const turnOut = 2.4 * (1 - ease(Math.abs(n - westBend), 2, 11));
  const width = 4 - (1 - ease(n, 154, bridgeStart)) * ease(n, roadStart, 61);
  return { x, y, halfWidth: width * Math.hypot(1, tangent) + turnOut };
}
const stations = Array.from(
  { length: bridgeStart - roadStart + 1 },
  (_, i) => roadStation(i + roadStart)
);
function approachSection(z) {
  if (-z >= bridgeStart) return { x: bridgeAxis, y: deck, halfWidth: halfSpan };
  const t = Math.max(0, -z - roadStart);
  const i = Math.floor(t), a = stations[i], b = stations[i + 1];
  return {
    x: mix(a.x, b.x, t - i),
    y: mix(a.y, b.y, t - i),
    halfWidth: mix(a.halfWidth, b.halfWidth, t - i)
  };
}
function terraceLevel(x, z) {
  const d = z + 245;
  if (d > 14 && Math.abs(x - 30) > 2.6) return 20;
  return 25 - 0.5 * (Math.max(0, Math.min(5, d - 14)) + Math.max(0, Math.min(5, d - 21)));
}
function terraceClear(x, z) {
  const u = x - 35, d = z + 245;
  const axial = Math.abs(u + 5);
  if (d < -18.55 || d > 36) return false;
  if (u >= -16.45 && u <= 24.55 && d <= 13.35) {
    if (d <= -15.1 || u <= -13.4 || u >= 21.95 || d >= 11.94) return true;
  }
  if (d < 6.74) return false;
  if (d < 11.94) return axial <= 1.45;
  if (d <= 14) return axial <= 1.79;
  if (d < 26.4 && axial < 2.98) return axial <= 1.79;
  if (d < 25.8 && axial < 5.1) return false;
  if (d > 33.4) return axial <= 3.25;
  if (d < 16.42 || u < -9.5 || u > 19.15) return false;
  return Math.hypot((u - 10.2) / 8.78, (d - 23.8) / 7.08) > 1;
}
function groundLevel(x, z) {
  if (-z >= terraceStart) return terraceLevel(x, z);
  if (-z >= roadStart) return approachSection(z).y;
  return 0;
}
function clear(x, z) {
  if (-z >= terraceStart) return terraceClear(x, z);
  if (-z >= roadStart) {
    const section = approachSection(z);
    const margin = -z >= bridgeStart ? 0.75 : 0.35;
    return Math.abs(x - section.x) <= section.halfWidth - margin;
  }
  if (Math.abs(x) > 20 || z > 44 || Math.abs(z) > 20 && Math.abs(x) > 4)
    return false;
  return !obstacles.some((o) => {
    const dx = Math.abs(x - o.x), dz = Math.abs(z - o.z);
    return o.round ? Math.hypot(dx, dz) < o.w / 2 + 0.35 : dx < o.w / 2 + 0.35 && dz < o.d / 2 + 0.35;
  });
}
function move(p, dx, dz) {
  const steps = Math.ceil(Math.hypot(dx, dz) / 0.15);
  for (let i = 0; i < steps; i++) {
    if (clear(p.x + dx / steps, p.z)) p.x += dx / steps;
    if (clear(p.x, p.z + dz / steps)) p.z += dz / steps;
  }
}
export {
  clear,
  groundLevel,
  move
};
