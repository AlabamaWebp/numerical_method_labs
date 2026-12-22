// Лабораторная работа № 18, вариант 4.
// y″ + x²y′ + 2xy = 0, x ∈ [0,1], y(0)+y′(0)=0, y(1)=1.
// N=5, h=0,2; прогонка с шагами h и h/2, оценка Рунге второго порядка.
import { leastSquares } from "./17.ts";

const N = 5;
const refinement = 2; // 2 — шаг h/2, 4 — шаг h/4.
const fmt = (x: number) => Number(x.toFixed(4)).toString().replace(".", ",");

export function sweep(n: number) {
  const h = 1 / n;
  // Шаг 1. Левая краевая связь: y''(0)=0, поэтому y(h)=(1-h)y(0)+O(h³).
  // y₁=(1-h)y₀, α₀=1/(1-h).
  const alpha = [1 / (1 - h)];
  // Шаг 2. Прямой ход прогонки: aₖyₖ₋₁+bₖyₖ+cₖyₖ₊₁=0.
  // y′≈(yₖ₊₁-yₖ₋₁)/(2h), y″≈(yₖ₋₁-2yₖ+yₖ₊₁)/h².
  // aₖ=1-hxₖ²/2, bₖ=-2+2xₖh², cₖ=1+hxₖ²/2.
  for (let k = 1; k < n; k++) {
    const x = k * h;
    const a = 1 - (h * x ** 2) / 2;
    const b = -2 + 2 * x * h ** 2;
    const c = 1 + (h * x ** 2) / 2;
    // αₖ=-cₖ/(bₖ+aₖαₖ₋₁).
    alpha.push(-c / (b + a * alpha[k - 1]));
  }
  // Шаг 3. Обратный ход прогонки: y_N=1, yₖ=αₖyₖ₊₁.
  const y = Array<number>(n + 1);
  y[n] = 1;
  for (let k = n - 1; k >= 0; k--) y[k] = alpha[k] * y[k + 1];
  return { h, alpha, y };
}

function printTable(headers: string[], rows: string[][]) {
  const widths = headers.map((header, i) =>
    Math.max(header.length, ...rows.map((row) => row[i].length)),
  );
  const border = (left: string, joint: string, right: string) =>
    left + widths.map((width) => "─".repeat(width + 2)).join(joint) + right;
  const line = (row: string[]) =>
    "│ " + row.map((cell, i) => cell.padStart(widths[i])).join(" │ ") + " │";

  console.log(border("┌", "┬", "┐"));
  console.log(line(headers));
  console.log(border("├", "┼", "┤"));
  rows.forEach((row) => console.log(line(row)));
  console.log(border("└", "┴", "┘"));
}

// Шаг 4. Таблицы двух сеток.
const coarse = sweep(N);
const fine = sweep(refinement * N);
const least = leastSquares().y;

console.log("Дано");
console.log("Лабораторная работа № 18, вариант 4");
console.log("Уравнение: y″ + x²y′ + 2xy = 0, x ∈ [0; 1]");
console.log("Краевые условия: y(0) + y′(0) = 0, y(1) = 1");
console.log(`Исходная сетка: N = ${N}, h = ${fmt(coarse.h)}`);
console.log(
  `Мелкая сетка: N = ${N * refinement}, h/${refinement} = ${fmt(fine.h)}`,
);

for (const grid of [coarse, fine]) {
  console.log(`\nШаг ${fmt(grid.h)}`);
  const rows = grid.y.map((y, k) => {
    const alpha = grid.alpha[k];
    const mark = grid === coarse || k % refinement === 0 ? "✓" : "";
    return [
      String(k),
      fmt(k * grid.h),
      alpha === undefined ? "—" : fmt(alpha),
      fmt(y),
      mark,
    ];
  });
  printTable(["k", "xₖ", "αₖ", "yₖ", "Общий узел"], rows);
}

// Шаг 5. Оценка Рунге для крупной сетки: |y(h/r)-y(h)|/(1-1/r²), r=refinement.
// Расхождение с заданием 17: |y(h)-y₂(x)| и |y(h/r)-y₂(x)|.
console.log("\nСравнение на общих узлах");
const comparison = coarse.y.map((y, k) => {
  const x = k * coarse.h;
  const refined = fine.y[refinement * k];
  const fit = least(x);
  return [
    x,
    y,
    refined,
    Math.abs(refined - y) / (1 - 1 / refinement ** 2),
    fit,
    Math.abs(y - fit),
    Math.abs(refined - fit),
  ].map(fmt);
});
printTable(
  [
    "x",
    "y(h)",
    `y(h/${refinement})`,
    "Рунге для h",
    "МНК",
    "Разность для h",
    `Разность для h/${refinement}`,
  ],
  comparison,
);
