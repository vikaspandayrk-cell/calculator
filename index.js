let expression = '', answered = false;
const mainDisplay = document.getElementById('main-display');
const upperDisplay = document.getElementById('upper-display');
const display = document.querySelector('.display');
const readable = s => s.replaceAll('*','×').replaceAll('/','÷');

function paint() {
  mainDisplay.textContent = readable(expression) || '0';
  display.scrollLeft = display.scrollWidth;
}
function clearAll(){
  expression = '';
  upperDisplay.textContent = '';
  answered = false;
  paint();
}
function deleteLast(){
  expression = expression.slice(0,-1);
  answered = false;
  paint();
}
function insert(value) {
  const ch = value === '**' ? '^' : value;
  if (!/^[0-9.+*/^-]$/.test(ch)) return;
  if (answered && /[\d.]/.test(ch)) clearAll();
  answered = false;
  if (expression.length >= 140) return;
  if (/^[+*/^-]$/.test(ch)) {
    if (!expression && ch !== '-') return;
    if (/[+*/^-]$/.test(expression)) {
      if (expression === '-') return;
      if (ch !== '-' || expression.endsWith('-')) {
        expression = expression.replace(/[+*/^-]+$/, '');
        if (!expression && ch !== '-') return;
      }
    }
  }
  if (ch === '.') {
    const part = expression.split(/[+*/^-]/).pop();
    if (part.includes('.') || part.includes('e')) return;
    if (!part) expression += '0';
  }
  expression += ch;
  paint();
}

// Parse decimal numbers and operators directly, with right-associative powers.
function evaluateMath(input) {
  let i = 0;
  function power() {
    if (input[i] === '-') {i++; return -power();}
    const number = input.slice(i).match(/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i);
    if (!number) throw Error('Check expression');
    i += number[0].length;
    const base = Number(number[0]);
    if (input[i] === '^') { i++; return base ** power(); }
    return base;
  }
  function product(){
    let v = power();
    while (input[i] === '*' || input[i] === '/') {
      const op = input[i++], factor = power();
      if (op === '/' && factor === 0) throw Error('Cannot divide by zero');
      v = op === '*' ? v * factor : v / factor;
    }
    return v;
  }
  let result = product();
  while (i < input.length) {
    const sign = input[i++];
    if (sign !== '+' && sign !== '-') throw Error('Check expression');
    result += (sign === '+' ? 1 : -1) * product();
  }
  return result;
}
function calculate(root = false) {
  if (!expression) return;
  try {
    let value = evaluateMath(expression);
    if (root && value < 0) throw Error('Negative square root');
    if (root) value = Math.sqrt(value);
    if (!Number.isFinite(value)) throw Error('Out of range');
    upperDisplay.textContent = (root ? '√(' + readable(expression) + ')' : readable(expression)) + ' =';
    expression = String(Number(value.toPrecision(15)));
    answered = true;
    paint();
  } catch (err) {
    upperDisplay.textContent = err.message;
    answered = true;
  }
}
function calcSqrt(){calculate(true);}
window.addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (/^[0-9.+*/^-]$/.test(e.key)) insert(e.key);
  else if (e.key==='Enter' || e.key==='=') calculate();
  else if (e.key==='Backspace') deleteLast();
  else if (e.key==='Escape') clearAll();
  else return;
  e.preventDefault();
});
