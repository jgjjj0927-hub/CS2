
// COUNTER2: экранные кнопки движения для смартфона.
(() => {
  const mobile = document.querySelector('#mobileControls');

  if (!mobile) {
    console.error('COUNTER2: элемент #mobileControls не найден.');
    return;
  }

  const style = document.createElement('style');

  style.textContent = `
    #walkPad {
      position: absolute;
      left: 22px;
      bottom: 174px;
      width: 144px;
      height: 144px;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      grid-template-rows: repeat(3, 1fr);
      gap: 5px;
      pointer-events: auto;
      touch-action: none;
      user-select: none;
    }

    #walkPad button {
      border: 1px solid #d9fff3aa;
      border-radius: 12px;
      color: #effffb;
      background: #0a1a20c9;
      font-size: 23px;
      font-weight: 900;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      padding: 0;
    }

    #walkPad button:active,
    #walkPad button.pressed {
      background: #45bca9;
      color: #071514;
      transform: scale(.96);
    }

    #walkPad [data-code="KeyW"] {
      grid-column: 2;
      grid-row: 1;
    }

    #walkPad [data-code="KeyA"] {
      grid-column: 1;
      grid-row: 2;
    }

    #walkPad [data-code="KeyS"] {
      grid-column: 2;
      grid-row: 2;
    }

    #walkPad [data-code="KeyD"] {
      grid-column: 3;
      grid-row: 2;
    }

    @media (pointer: fine) {
      #walkPad {
        display: none;
      }
    }
  `;

  document.head.appendChild(style);

  const pad = document.createElement('div');
  pad.id = 'walkPad';
  pad.setAttribute('aria-label', 'Кнопки движения');

  const controls = [
    ['KeyW', '▲', 'Вперёд'],
    ['KeyA', '◀', 'Влево'],
    ['KeyS', '▼', 'Назад'],
    ['KeyD', '▶', 'Вправо']
  ];

  function keyEvent(type, code) {
    document.dispatchEvent(
      new KeyboardEvent(type, {
        key: code.slice(-1).toLowerCase(),
        code: code,
        bubbles: true
      })
    );
  }

  controls.forEach(([code, glyph, label]) => {
    const button = document.createElement('button');

    button.type = 'button';
    button.dataset.code = code;
    button.textContent = glyph;
    button.setAttribute('aria-label', label);

    function press(event) {
      event.preventDefault();

      if (button.dataset.down === '1') return;

      button.dataset.down = '1';
      button.classList.add('pressed');

      keyEvent('keydown', code);
    }

    function release(event) {
      event.preventDefault();

      if (button.dataset.down !== '1') return;

      button.dataset.down = '0';
      button.classList.remove('pressed');

      keyEvent('keyup', code);
    }

    button.addEventListener('pointerdown', press);
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);

    button.addEventListener('contextmenu', event => {
      event.preventDefault();
    });

    pad.appendChild(button);
  });

  mobile.appendChild(pad);

  window.addEventListener('blur', () => {
    pad.querySelectorAll('button[data-down="1"]')
      .forEach(button => {
        button.dataset.down = '0';
        button.classList.remove('pressed');
        keyEvent('keyup', button.dataset.code);
      });
  });
})();
