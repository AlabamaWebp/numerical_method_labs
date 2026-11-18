// Лабораторная работа № 18, вариант 4.
const N = 5;
const refinement = 2; // 2 — шаг h/2, 4 — шаг h/4.
const fmt = (x: number) => Number(x.toFixed(4)).toString().replace('.', ',');

function sweep(n: number) {
  const h = 1 / n;
  // y''(0)=0, поэтому y(h)=(1-h)y(0)+O(h³).
  const alpha = [1 / (1 - h)];
  for (let k = 1; k < n; k++) {
    const x = k * h;
    const a = 1 - h * x ** 2 / 2;
    const b = -2 + 2 * x * h ** 2;
    const c = 1 + h * x ** 2 / 2;
    alpha.push(-c / (b + a * alpha[k - 1]));
  }
  const y = Array<number>(n + 1);
  y[n] = 1;
  for (let k = n - 1; k >= 0; k--) y[k] = alpha[k] * y[k + 1];
  return { h, alpha, y };
}

// Непрерывный МНК: y = x² + Σ c_j (x^j-x^(j+1)), j=0,2,3,4,5,6.
function monomialResidual(j: number, x: number) {
  return (j >= 2 ? j * (j - 1) * x ** (j - 2) : 0)
    + (j + 2) * x ** (j + 1);
}
function leastSquares() {
  const powers = [0, 2, 3, 4, 5, 6];
  const size = powers.length;
  const matrix = powers.map(() => Array<number>(size + 1).fill(0));
  // Интегрирование скалярных произведений составной формулой Симпсона.
  const panels = 1000;
  for (let k = 0; k <= panels; k++) {
    const x = k / panels;
    const weight = k === 0 || k === panels ? 1 : k % 2 === 0 ? 2 : 4;
    const residual = powers.map(j => monomialResidual(j, x) - monomialResidual(j + 1, x));
    const rhs = -monomialResidual(2, x);
    matrix.forEach((row, i) => {
      residual.forEach((value, j) => row[j] += weight * residual[i] * value);
      row[size] += weight * residual[i] * rhs;
    });
  }
  for (let i = 0; i < powers.length; i++) {
    const pivot = matrix[i][i];
    matrix[i] = matrix[i].map(value => value / pivot);
    matrix.forEach((row, j) => {
      if (i === j) return;
      const factor = row[i];
      matrix[j] = row.map((value, k) => value - factor * matrix[i][k]);
    });
  }
  return (x: number) => (1 - x) * powers.reduce(
    (sum, j, i) => sum + matrix[i][size] * x ** j, 0,
  ) + x ** 2;
}

function printTable(headers: string[], rows: string[][]) {
  const widths = headers.map((header, i) =>
    Math.max(header.length, ...rows.map(row => row[i].length)),
  );
  const border = (left: string, joint: string, right: string) =>
    left + widths.map(width => '─'.repeat(width + 2)).join(joint) + right;
  const line = (row: string[]) =>
    '│ ' + row.map((cell, i) => cell.padStart(widths[i])).join(' │ ') + ' │';

  console.log(border('┌', '┬', '┐'));
  console.log(line(headers));
  console.log(border('├', '┼', '┤'));
  rows.forEach(row => console.log(line(row)));
  console.log(border('└', '┴', '┘'));
}

const coarse = sweep(N);
const fine = sweep(refinement * N);
const least = leastSquares();

console.log('Дано');
console.log('Лабораторная работа № 18, вариант 4');
console.log('Уравнение: y″ + x²y′ + 2xy = 0, x ∈ [0; 1]');
console.log('Краевые условия: y(0) + y′(0) = 0, y(1) = 1');
console.log(`Исходная сетка: N = ${N}, h = ${fmt(coarse.h)}`);
console.log(`Мелкая сетка: N = ${N * refinement}, h/${refinement} = ${fmt(fine.h)}`);

for (const grid of [coarse, fine]) {
  console.log(`\nШаг ${fmt(grid.h)}`);
  const rows = grid.y.map((y, k) => {
    const alpha = grid.alpha[k];
    const mark = grid === coarse || k % refinement === 0 ? '✓' : '';
    return [String(k), fmt(k * grid.h), alpha === undefined ? '—' : fmt(alpha),
      alpha === undefined ? '—' : '0', fmt(y), mark];
  });
  printTable(['k', 'xₖ', 'αₖ', 'βₖ', 'yₖ', 'Общий узел'], rows);
}

console.log('\nСравнение на общих узлах');
const comparison = coarse.y.map((y, k) => {
  const x = k * coarse.h;
  const refined = fine.y[refinement * k];
  const fit = least(x);
  return [x, y, refined, Math.abs(refined - y) / (1 - 1 / refinement ** 2), fit,
    Math.abs(y - fit), Math.abs(refined - fit)].map(fmt);
});
printTable(['x', 'y(h)', `y(h/${refinement})`, 'Рунге для h', 'МНК', 'Разность для h',
  `Разность для h/${refinement}`], comparison);
