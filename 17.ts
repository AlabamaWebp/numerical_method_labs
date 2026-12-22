// Лабораторная работа № 17, вариант 4.
// y'' + x²y' + 2xy = 0, x ∈ [0, 1], y(0) + y'(0) = 0, y(1) = 1.
// n = 2, N = 10. y_n = x² + Σ C_i φ_i; φ_1 = P(x)-P(1)x², φ_2 = x²(1-x).
// P — полином Тейлора степени 10, p_0=1, p_1=-1, p_2=0, p_k=-p_(k-3)/k.
// R = Ly_n, L = d²/dx² + x²d/dx + 2x; ∫ R Lφ_i dx = 0.

export function leastSquares(n = 2, improved = true) {
  // Шаг 1. Базис с однородными краевыми условиями для каждой добавки.
  const powers = Array.from({ length: n }, (_, i) => i === 0 ? 0 : i + 1);
  const basis = powers.map(j => [...Array<number>(j).fill(0), 1, -1]);
  if (improved) {
    // Из (y′+x²y)′=0 получаем рекурсию коэффициентов формы решения.
    // Нормировка P(0)=1 задаёт только форму: неизвестная высота входит в C₁.
    const p = [1, -1, 0];
    for (let k = 3; k <= 10; k++) p.push(-p[k - 3] / k);
    p[2] -= p.reduce((sum, value) => sum + value, 0);
    basis[0] = p; // φ₁(0)=1, φ₁′(0)=-1, φ₁(1)=0.
  }

  // Шаг 2. Коэффициенты невязок: L(x^k) = k(k-1)x^(k-2) + (k+2)x^(k+1).
  function residual(polynomial: number[]) {
    const result = Array<number>(polynomial.length + 1).fill(0);
    polynomial.forEach((value, k) => {
      if (k >= 2) result[k - 2] += value * k * (k - 1);
      result[k + 1] += value * (k + 2);
    });
    return result;
  }
  const r0 = residual([0, 0, 1]);
  const r = basis.map(residual);

  // Шаг 3. Почленное интегрирование произведений многочленов.
  function innerProduct(a: number[], b: number[]) {
    let sum = 0;
    for (let i = 0; i < a.length; i++) {
      for (let j = 0; j < b.length; j++) sum += a[i] * b[j] / (i + j + 1);
    }
    return sum;
  }

  // Шаг 4. Нормальная система A C = b по формуле (8).
  const matrix = r.map(ri => r.map(rj => innerProduct(ri, rj)));
  const rhs = r.map(ri => -innerProduct(ri, r0));

  // Шаг 5. Метод Гаусса с выбором главного элемента для любого n.
  const system = matrix.map((row, i) => [...row, rhs[i]]);
  for (let i = 0; i < n; i++) {
    let pivot = i;
    for (let j = i + 1; j < n; j++) {
      if (Math.abs(system[j][i]) > Math.abs(system[pivot][i])) pivot = j;
    }
    [system[i], system[pivot]] = [system[pivot], system[i]];
    const divisor = system[i][i];
    system[i] = system[i].map(value => value / divisor);
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const factor = system[j][i];
      system[j] = system[j].map((value, k) => value - factor * system[i][k]);
    }
  }
  const coefficients = system.map(row => row[n]);
  const y = (x: number) => x ** 2 + basis.reduce((sum, polynomial, i) =>
    sum + coefficients[i] * polynomial.reduce((value, p, k) => value + p * x ** k, 0), 0);
  const totalResidual = Array.from({ length: Math.max(r0.length, ...r.map(ri => ri.length)) },
    (_, k) => (r0[k] ?? 0) + r.reduce((sum, ri, i) => sum + coefficients[i] * (ri[k] ?? 0), 0));
  return { matrix, rhs, coefficients, y, error: innerProduct(totalResidual, totalResidual) };
}

if (import.meta.main) {
  const format = (value: number) => String(Number(value.toFixed(4))).replace('.', ',');
  const fit = leastSquares();
  console.log('Лабораторная работа № 17, вариант 4');
  console.log('A:', fit.matrix.map(row => row.map(format).join('  ')).join('\n   '));
  console.log('b:', fit.rhs.map(format).join('  '));
  console.log(`C₁ = ${format(fit.coefficients[0])}, C₂ = ${format(fit.coefficients[1])}`);

  // Шаг 6. Значения в 11 узлах и проверка влияния размера базиса.
  console.log('k\txₖ\ty₂(xₖ)');
  for (let k = 0; k <= 10; k++) console.log(`${k}\t${format(k / 10)}\t${format(fit.y(k / 10))}`);
  console.log('\nПрежний базис: n\ty_n(0)\ty_n′(0)\tJ');
  for (let n = 1; n <= 6; n++) {
    const approximation = leastSquares(n, false);
    const left = approximation.y(0);
    console.log(`${n}\t${format(left)}\t${format(-left)}\t${format(approximation.error)}`);
  }
}
