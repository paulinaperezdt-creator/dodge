document.addEventListener('DOMContentLoaded', () => {
  const formatMXN = (num) =>
    '$' + Math.round(num).toLocaleString('es-MX') + ' MXN';

  // 1. NAVEGACIÓN MÓVIL
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  navToggle?.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle?.setAttribute('aria-expanded', 'false');
    });
  });

  // 2. EXPLORAR: TRANSICIÓN DE PLANO A COLOR CON SCROLL
  const blueprintStage = document.getElementById('blueprintStage');
  const explorarColoredCar = document.getElementById('explorarColoredCar');
  const blueprintProgressText = document.getElementById('blueprintProgressText');

  const updateBlueprintReveal = () => {
    if (!blueprintStage || !explorarColoredCar) return;
    const rect = blueprintStage.getBoundingClientRect();
    const vh = window.innerHeight;
    // Progreso de 0 cuando entra por abajo hasta 1 cuando llega al centro/arriba
    const raw = (vh - rect.top) / (vh * 0.65);
    const progress = Math.max(0, Math.min(1, raw));
    explorarColoredCar.style.opacity = progress.toFixed(2);
    const pct = Math.round(progress * 100);
    if (blueprintProgressText) {
      blueprintProgressText.textContent =
        pct < 50
          ? `MODO: PLANO TÉCNICO (${pct}%)`
          : `MODO: ENSAMBLE A COLOR (${pct}%)`;
    }
  };

  window.addEventListener('scroll', updateBlueprintReveal, { passive: true });
  updateBlueprintReveal();

  // 3. MODELOS: FILTROS Y SELECCIÓN
  const filterType = document.getElementById('filterType');
  const filterPrice = document.getElementById('filterPrice');
  const filterFuel = document.getElementById('filterFuel');
  const modelCards = document.querySelectorAll('.model-card');
  const noModelsMsg = document.getElementById('noModelsMsg');

  const applyModelFilters = () => {
    const typeVal = filterType.value;
    const priceVal = filterPrice.value === 'all' ? Infinity : Number(filterPrice.value);
    const fuelVal = filterFuel.value;
    let visibleCount = 0;

    modelCards.forEach((card) => {
      const cType = card.dataset.type;
      const cPrice = Number(card.dataset.price);
      const cFuel = card.dataset.fuel;

      const match =
        (typeVal === 'all' || cType === typeVal) &&
        cPrice <= priceVal &&
        (fuelVal === 'all' || cFuel === fuelVal);

      card.classList.toggle('hidden', !match);
      if (match) visibleCount++;
    });

    noModelsMsg?.classList.toggle('hidden', visibleCount > 0);
  };

  [filterType, filterPrice, filterFuel].forEach((el) =>
    el?.addEventListener('change', applyModelFilters)
  );

  // Botones de tarjetas hacia configurador o prueba de manejo
  document.querySelectorAll('.select-model-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const model = btn.dataset.model || 'Charger R/T';
      const label = document.getElementById('configModelLabel');
      if (label) label.textContent = `DODGE ${model.toUpperCase()}`;
    });
  });

  document.querySelectorAll('.schedule-model-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const model = btn.dataset.model;
      const radio = document.querySelector(`input[name="tdModel"][value="${model}"]`);
      if (radio) radio.checked = true;
    });
  });

  // 4. CONFIGURADOR + ODÓMETRO + COTIZACIÓN
  const state = {
    basePrice: 1099000,
    colorPrice: 0,
    rimPrice: 0,
    interiorPrice: 0,
    colorName: 'Rojo TorRed',
    rimName: '20" Satin Carbon',
    interiorName: 'Alcantara Negro',
    trimName: 'R/T V8 (420 HP)',
    displayedTotal: 1099000,
  };

  const odometerEl = document.getElementById('odometerPrice');
  const configCarImg = document.getElementById('configCarImg');

  const colorFilters = {
    'Rojo TorRed': 'none',
    'Plum Crazy': 'hue-rotate(270deg) saturate(1.25)',
    'Sublime': 'hue-rotate(95deg) saturate(1.4) brightness(1.05)',
    'Go Mango': 'hue-rotate(24deg) saturate(1.35) brightness(1.06)',
    'Pitch Black': 'grayscale(1) brightness(0.65) contrast(1.2)',
    'White Knuckle': 'grayscale(1) brightness(1.65) contrast(1.05)',
  };

  let odometerAnimId = null;

  const animateOdometer = (targetTotal) => {
    if (!odometerEl) return;
    if (odometerAnimId) cancelAnimationFrame(odometerAnimId);

    const startTotal = state.displayedTotal;
    const diff = targetTotal - startTotal;
    const duration = 420;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const current = startTotal + diff * eased;
      state.displayedTotal = current;
      odometerEl.textContent = formatMXN(current);

      if (elapsed < 1) {
        odometerAnimId = requestAnimationFrame(step);
      } else {
        state.displayedTotal = targetTotal;
        odometerEl.textContent = formatMXN(targetTotal);
      }
    };

    odometerAnimId = requestAnimationFrame(step);
  };

  const getTotalPrice = () =>
    state.basePrice + state.colorPrice + state.rimPrice + state.interiorPrice;

  const syncQuoteAndFinance = () => {
    const total = getTotalPrice();
    animateOdometer(total);

    document.getElementById('quoteTrim').textContent = state.trimName;
    document.getElementById('quoteColor').textContent = state.colorName;
    document.getElementById('quoteRim').textContent = state.rimName;
    document.getElementById('quoteInterior').textContent = state.interiorName;
    document.getElementById('quoteTotal').textContent = formatMXN(total);

    updateFinancing(total);
  };

  // Colores
  document.querySelectorAll('.swatch').forEach((swatch) => {
    swatch.addEventListener('click', () => {
      document.querySelectorAll('.swatch').forEach((s) => s.classList.remove('active'));
      swatch.classList.add('active');

      state.colorName = swatch.dataset.name;
      state.colorPrice = Number(swatch.dataset.price);

      if (configCarImg) {
        configCarImg.style.filter = colorFilters[state.colorName] || 'none';
      }
      document.getElementById('selectedColorName').textContent = state.colorName;
      syncQuoteAndFinance();
    });
  });

  // Rines
  document.querySelectorAll('#rimOptions .pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#rimOptions .pill-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      state.rimName = btn.dataset.rim;
      state.rimPrice = Number(btn.dataset.price);
      document.getElementById('selectedRimName').textContent = state.rimName;
      syncQuoteAndFinance();
    });
  });

  // Interior
  document.querySelectorAll('#interiorOptions .pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#interiorOptions .pill-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      state.interiorName = btn.dataset.interior;
      state.interiorPrice = Number(btn.dataset.price);
      document.getElementById('selectedInteriorName').textContent = state.interiorName;
      syncQuoteAndFinance();
    });
  });

  // Versión
  document.querySelectorAll('#trimOptions .pill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#trimOptions .pill-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      state.trimName = btn.dataset.trim;
      state.basePrice = Number(btn.dataset.base);
      document.getElementById('selectedTrimName').textContent = state.trimName;
      document.getElementById('configModelLabel').textContent = `DODGE CHARGER // ${state.trimName.toUpperCase()}`;
      syncQuoteAndFinance();
    });
  });

  // 5. FINANCIAMIENTO Y PDF
  const downPaymentRange = document.getElementById('downPaymentRange');
  const termSelect = document.getElementById('termSelect');

  function updateFinancing(total = getTotalPrice()) {
    const pct = Number(downPaymentRange?.value || 20);
    const months = Number(termSelect?.value || 48);
    const downAmount = total * (pct / 100);
    const principal = total - downAmount;
    const monthlyRate = 0.129 / 12;
    const monthly =
      (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));

    document.getElementById('downPaymentPct').textContent = `${pct}%`;
    document.getElementById('downPaymentAmount').textContent = formatMXN(downAmount);
    document.getElementById('monthlyPayment').textContent = `${formatMXN(monthly)} / mes`;
  }

  downPaymentRange?.addEventListener('input', () => updateFinancing());
  termSelect?.addEventListener('change', () => updateFinancing());
  updateFinancing();

  document.getElementById('downloadPdfBtn')?.addEventListener('click', () => {
    window.print();
  });

  // 6. WIZARD DE PRUEBA DE MANEJO
  let currentStep = 1;
  const totalSteps = 5;
  const form = document.getElementById('testDriveForm');
  const prevBtn = document.getElementById('prevStepBtn');
  const nextBtn = document.getElementById('nextStepBtn');
  const submitBtn = document.getElementById('submitWizardBtn');
  const wizardNav = document.getElementById('wizardNav');

  // Fecha mínima hoy
  const tdDate = document.getElementById('tdDate');
  if (tdDate) {
    tdDate.min = new Date().toISOString().split('T')[0];
  }

  // Mapa de sucursales
  document.querySelectorAll('.map-pin').forEach((pin) => {
    pin.addEventListener('click', () => {
      document.querySelectorAll('.map-pin').forEach((p) => p.classList.remove('active'));
      pin.classList.add('active');
      const branch = pin.dataset.branch;
      document.getElementById('tdBranch').value = branch;
      document.getElementById('selectedBranchDisplay').textContent = branch;
    });
  });

  const showStep = (step) => {
    document.querySelectorAll('.wizard-panel').forEach((p) => p.classList.remove('active'));
    document.querySelector(`.wizard-panel[data-panel="${step}"]`)?.classList.add('active');

    document.querySelectorAll('.step-pill').forEach((pill) => {
      const s = Number(pill.dataset.step);
      pill.classList.toggle('active', s === step);
    });

    if (step <= totalSteps) {
      wizardNav?.classList.remove('hidden');
      prevBtn.disabled = step === 1;
      nextBtn.classList.toggle('hidden', step === totalSteps);
      submitBtn.classList.toggle('hidden', step !== totalSteps);
    } else {
      wizardNav?.classList.add('hidden');
    }

    if (step === 5) {
      const model = document.querySelector('input[name="tdModel"]:checked')?.value || 'Charger R/T';
      const branch = document.getElementById('tdBranch').value;
      const date = tdDate.value;
      const time = document.getElementById('tdTime').value;
      const name = document.getElementById('tdName').value.trim();

      document.getElementById('confirmSummary').innerHTML = `
        <div><strong>MODELO:</strong> ${model}</div>
        <div><strong>SUCURSAL:</strong> ${branch}</div>
        <div><strong>FECHA Y HORA:</strong> ${date} · ${time}</div>
        <div><strong>TITULAR:</strong> ${name}</div>
      `;
    }
  };

  const validateStep = (step) => {
    if (step === 3) {
      const errDate = document.getElementById('errDate');
      const errTime = document.getElementById('errTime');
      const timeVal = document.getElementById('tdTime').value;
      let ok = true;

      if (!tdDate.value) {
        errDate.textContent = 'Selecciona una fecha.';
        ok = false;
      } else {
        errDate.textContent = '';
      }

      if (!timeVal) {
        errTime.textContent = 'Selecciona un horario.';
        ok = false;
      } else {
        errTime.textContent = '';
      }
      return ok;
    }

    if (step === 4) {
      const name = document.getElementById('tdName').value.trim();
      const email = document.getElementById('tdEmail').value.trim();
      const phone = document.getElementById('tdPhone').value.trim();
      const errName = document.getElementById('errName');
      const errEmail = document.getElementById('errEmail');
      const errPhone = document.getElementById('errPhone');
      let ok = true;

      if (name.length < 3) {
        errName.textContent = 'Ingresa tu nombre completo.';
        ok = false;
      } else {
        errName.textContent = '';
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errEmail.textContent = 'Ingresa un correo válido.';
        ok = false;
      } else {
        errEmail.textContent = '';
      }

      if (!/^\d{10}$/.test(phone.replace(/\s+/g, ''))) {
        errPhone.textContent = 'Ingresa 10 dígitos numéricos.';
        ok = false;
      } else {
        errPhone.textContent = '';
      }
      return ok;
    }

    return true;
  };

  nextBtn?.addEventListener('click', () => {
    if (!validateStep(currentStep)) return;
    if (currentStep < totalSteps) {
      currentStep++;
      showStep(currentStep);
    }
  });

  prevBtn?.addEventListener('click', () => {
    if (currentStep > 1) {
      currentStep--;
      showStep(currentStep);
    }
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const model = document.querySelector('input[name="tdModel"]:checked')?.value || 'Charger R/T';
    const branch = document.getElementById('tdBranch').value;
    const date = tdDate.value;
    const time = document.getElementById('tdTime').value;

    document.getElementById('finalBookingDetails').textContent =
      `${model} · ${branch} · ${date} a las ${time}`;
    showStep(6);
  });

  document.getElementById('resetWizardBtn')?.addEventListener('click', () => {
    form?.reset();
    currentStep = 1;
    showStep(1);
  });
});
