// v209: tildar todo el «☑ Antes de mandar» de una tarea (para las pruebas que mandan la tarea entera)
module.exports = async (p, sel) => {
  for (let i = 0; i < 25; i++) {
    const hizo = await p.evaluate((sel) => {
      const b = document.querySelector((sel || '#mtApp') + ' .c9'); if (!b) return false;
      const x = b.querySelector('button.c9-it:not(.ok):not(.op)'); if (x) { x.click(); return true; }
      const e = [...b.querySelectorAll('.c9-e:not(.ok)')][0]; if (e) { e.querySelector('.c9-op').click(); return true; }
      const n = [...b.querySelectorAll('.c9-n:not(.ok) input')][0]; if (n) { n.value = '0'; n.dispatchEvent(new Event('change', { bubbles: true })); return true; }
      return false;
    }, sel);
    if (!hizo) return; await p.waitForTimeout(250);
  }
};
