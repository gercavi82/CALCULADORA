(() => {
  'use strict';

  const state = { prev: null, curr: '0', op: null, justEvaluated: false };
  const display = document.getElementById('display');
  const keys = document.getElementById('keys');

  const ops = {
    plus: (a, b) => a + b,
    minus: (a, b) => a - b,
    multiply: (a, b) => a * b,
    divide: (a, b) => {
      if (b === 0) throw new Error('Division por cero no permitida.');
      return a / b;
    }
  };

  function updateDisplay(text, {ok=false, error=false} = {}) {
    display.textContent = text;
    display.classList.toggle('ok', ok);
    display.classList.toggle('error', error);
  }

  function inputDigit(d) {
    if (state.justEvaluated) { state.curr = '0'; state.justEvaluated = false; }
    state.curr = state.curr === '0' ? d : state.curr + d;
    updateDisplay(state.curr);
  }

  function inputDot() {
    if (state.justEvaluated) { state.curr = '0'; state.justEvaluated = false; }
    if (!state.curr.includes('.')) {
      state.curr += '.'; updateDisplay(state.curr);
    }
  }

  function chooseOp(opKey) {
    if (state.op && state.prev !== null && state.curr === '0') { state.op = opKey; return; }
    if (state.op && state.prev !== null) {
      try {
        const res = compute();
        state.prev = res; state.curr = '0'; state.op = opKey;
        updateDisplay(String(res), {ok:true}); return;
      } catch (e) {
        updateDisplay(e.message, {error:true}); reset(); return;
      }
    }
    state.prev = parseFloat(state.curr); state.curr = '0'; state.op = opKey;
  }

  function compute() {
    if (state.op === null || state.prev === null) return parseFloat(state.curr);
    const a = state.prev, b = parseFloat(state.curr);
    if (state.op === 'divide' && b === 0) throw new Error('Division por cero no permitida.');
    const result = ops[state.op](a, b);
    return Number.isFinite(result) ? +parseFloat(result.toFixed(10)) : result;
  }

  function evaluate() {
    try {
      const res = compute();
      state.prev = null; state.op = null; state.curr = String(res); state.justEvaluated = true;
      updateDisplay(state.curr, {ok:true});
    } catch (e) {
      updateDisplay(e.message, {error:true}); reset();
    }
  }

  function clearAll() { reset(); updateDisplay('0'); }
  function backspace() {
    if (state.justEvaluated) return;
    state.curr = state.curr.length <= 1 ? '0' : state.curr.slice(0, -1);
    updateDisplay(state.curr);
  }
  function reset() { state.prev = null; state.curr = '0'; state.op = null; state.justEvaluated = false; }

  keys.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]'); if (!btn) return;
    const action = btn.dataset.action;
    switch (action) {
      case 'digit': inputDigit(btn.dataset.val); break;
      case 'dot': inputDot(); break;
      case 'op': chooseOp(btn.dataset.op); break;
      case 'equals': evaluate(); break;
      case 'clear': clearAll(); break;
      case 'back': backspace(); break;
    }
  });

  window.addEventListener('keydown', (e) => {
    const k = e.key;
    if (k === 'Tab') return;
    if (/^[0-9]$/.test(k)) { e.preventDefault(); inputDigit(k); return; }
    if (k === '.') { e.preventDefault(); inputDot(); return; }
    const opMap = { '+':'plus', '-':'minus', '*':'multiply', '/':'divide' };
    if (k in opMap) { e.preventDefault(); chooseOp(opMap[k]); return; }
    if (k === 'Enter' || k === '=') { e.preventDefault(); evaluate(); return; }
    if (k === 'Backspace') { e.preventDefault(); backspace(); return; }
    if (k === 'Escape') { e.preventDefault(); clearAll(); return; }
    if (/^[a-zA-Z]|[^0-9+\-*/.=]|,$/.test(k)) {
      e.preventDefault();
      display.classList.add('error'); setTimeout(() => display.classList.remove('error'), 200);
    }
  });
})();