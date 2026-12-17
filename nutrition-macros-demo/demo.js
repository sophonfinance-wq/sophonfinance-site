'use strict';

const get = (id) => document.getElementById(id);
const foods = [
  { name: 'Grilled chicken', kcal: 165, protein: 31, carbs: 0, fat: 4, initial: 125 },
  { name: 'Cooked rice', kcal: 130, protein: 3, carbs: 28, fat: 0, initial: 100 },
  { name: 'Broccoli', kcal: 35, protein: 2, carbs: 7, fat: 0, initial: 75 },
];
const nutrients = ['kcal', 'protein', 'carbs', 'fat'];
const portionLabels = [];
let portions;
let steps;

function drawMeal() {
  const totals = Object.fromEntries(nutrients.map((key) => [key, 0]));
  foods.forEach((food, index) => {
    portionLabels[index].value = portions[index] + ' g';
    for (const key of nutrients) totals[key] += food[key] * portions[index] / 100;
  });
  get('calories').textContent = Math.round(totals.kcal);
  for (const key of ['protein', 'carbs', 'fat']) get(key).textContent = Math.round(totals[key]) + ' g';
}

function portionButton(food, index, change) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = change > 0 ? '+' : '−';
  button.setAttribute('aria-label', (change > 0 ? 'Add' : 'Remove') + ' 25 grams of ' + food.name);
  button.addEventListener('click', () => {
    portions[index] = Math.max(0, Math.min(1000, portions[index] + change));
    drawMeal();
  });
  return button;
}

for (const [index, food] of foods.entries()) {
  const row = document.createElement('li');
  const name = document.createElement('span');
  name.textContent = food.name;
  const controls = document.createElement('span');
  controls.className = 'controls';
  const output = document.createElement('output');
  portionLabels.push(output);
  controls.append(portionButton(food, index, -25), output, portionButton(food, index, 25));
  row.append(name, controls);
  get('foods').append(row);
}

const tabs = [...document.querySelectorAll('[data-view]')];
function screen(view) {
  for (const button of tabs) {
    const name = button.dataset.view;
    get(name).hidden = name !== view;
    if (name === view) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
}
for (const button of tabs) button.addEventListener('click', () => screen(button.dataset.view));

function drawSteps() {
  get('step-count').textContent = steps.toLocaleString('en-US');
  get('step-progress').value = steps;
}
get('walk').addEventListener('click', () => { steps += 500; drawSteps(); });
for (const button of document.querySelectorAll('[data-answer]')) {
  button.addEventListener('click', () => {
    get('answer').textContent = button.dataset.answer === 'chicken'
      ? 'Correct. In this sample, grilled chicken has 31 g of protein per 100 g.'
      : 'Try again. Compare equal portions of the three foods.';
  });
}

function reset() {
  portions = foods.map((food) => food.initial);
  steps = 3200;
  get('answer').textContent = '';
  screen('log');
  drawMeal();
  drawSteps();
}
get('reset').addEventListener('click', reset);
reset();
