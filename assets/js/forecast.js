// Annual estimates, 1950–2020, from the project's population series.
// https://github.com/MaestroJazz/PopulationPrediction/blob/main/Data/USA/USA-Population.csv
const population = [
  148281550, 150598453, 152941727, 155451199, 158205873, 161136449,
  164063411, 166949120, 170147101, 173324608, 176188578, 179087278,
  181917809, 184649873, 187277378, 189703283, 191830975, 193782438,
  195743427, 197859329, 200328340, 202907917, 205238390, 207314764,
  209277968, 211274535, 213270022, 215437405, 217881437, 220463115,
  223140018, 225654008, 228001418, 230389964, 232766280, 235146182,
  237512783, 239853168, 242287814, 244954094, 248083732, 251560189,
  255175339, 258779753, 262273589, 265660556, 268984347, 272395438,
  275835018, 279181581, 282398554, 285470493, 288350252, 291109820,
  293947885, 296842670, 299753098, 302743399, 305694910, 308512035,
  311182845, 313876608, 316651321, 319375166, 322033964, 324607776,
  327210198, 329791231, 332140037, 334319671, 335942003
].map(value => value / 1e6);

// Least-squares trend over 20 years. No test-period data enters the fit.
function predict(training) {
  const center = (training.length - 1) / 2;
  const mean = training.reduce((sum, value) => sum + value, 0) / training.length;
  const cross = training.reduce((sum, value, i) => sum + (i - center) * (value - mean), 0);
  const variance = training.reduce((sum, _, i) => sum + (i - center) ** 2, 0);
  return i => mean + (i - center) * cross / variance;
}

const cutoff = document.getElementById('cutoff');
const plot = document.getElementById('plot');

function drawForecast() {
  const year = cutoff.valueAsNumber;
  const start = year - 19;
  const observations = population.slice(start - 1950, start - 1950 + 30);
  const trend = predict(observations.slice(0, 20));
  const forecast = Array.from({ length: 10 }, (_, i) => trend(20 + i));
  const error = forecast.reduce((sum, value, i) => sum + Math.abs(value - observations[20 + i]), 0) / 10;

  const low = Math.floor(Math.min(...observations, ...forecast) / 10) * 10;
  const high = Math.ceil(Math.max(...observations, ...forecast) / 10) * 10;
  const x = i => 38 + 342 * i / 29;
  const y = value => 132 - 117 * (value - low) / (high - low);
  const points = (values, offset) => values.map((v, i) => `${x(i + offset)},${y(v)}`).join(' ');

  document.getElementById('year').value = year;
  plot.innerHTML = `
    ${[low, (low + high) / 2, high].map(v => `
      <text x="0" y="${y(v) + 4}">${v}</text>
      <path d="M38 ${y(v)}h342" stroke="#ccd5ce"/>`).join('')}
    ${[0, 19, 29].map(i => `<text x="${x(i)}" y="153" text-anchor="middle">${start+i}</text>`).join('')}
    <path d="M${x(19)} 12v120" stroke="#82958f" stroke-dasharray="3 4"/>
    <polyline points="${points(observations, 0)}" fill="none" stroke="var(--ink)" stroke-width="3"/>
    <polyline points="${points([trend(19), ...forecast], 19)}" fill="none" stroke="var(--rust)" stroke-width="3" stroke-dasharray="6 3"/>`;
  document.getElementById('result').textContent =
    `From ${year + 1} to ${year + 10}, the forecast missed by an average of ${error.toFixed(2)} million people per year (mean absolute error).`;
}

cutoff.addEventListener('input', drawForecast);
drawForecast();
document.querySelector('.demo').hidden = false;
