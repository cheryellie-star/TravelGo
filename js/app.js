'use strict';

// Interacciones del formulario de reservaciones.
(() => {
  const form = document.querySelector('#reservationForm');
  if (!form) return;

  const packageField = document.querySelector('#paquete');
  const destinationField = document.querySelector('#destino');
  const packageGroup = document.querySelector('#packageFieldGroup');
  const destinationGroup = document.querySelector('#destinationFieldGroup');
  const packageMode = document.querySelector('#tripTypePackage');
  const flightMode = document.querySelector('#tripTypeFlight');
  const dateField = document.querySelector('#fecha');
  const peopleField = document.querySelector('#personas');
  const alertBox = document.querySelector('#bookingAlert');
  const byId = (id) => document.getElementById(id);
  const currency = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0
  });

  // Evita permitir fechas anteriores al día local actual.
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  dateField.min = today.toISOString().slice(0, 10);

  // Preselecciona el paquete enviado por los enlaces del catálogo.
  const requestedPackage = new URLSearchParams(window.location.search).get('paquete');
  if (requestedPackage) {
    const matchingOption = Array.from(packageField.options).find(
      (option) => option.value.toLocaleLowerCase('es-MX') === requestedPackage.trim().toLocaleLowerCase('es-MX')
    );
    if (matchingOption) packageField.value = matchingOption.value;
  }

  // Precarga destino, fecha y viajeros provenientes del buscador principal.
  const query = new URLSearchParams(window.location.search);
  const requestedDestination = query.get('destino');
  if (requestedDestination) {
    const matchingDestination = Array.from(destinationField.options).find(
      (option) => option.value.toLocaleLowerCase('es-MX') === requestedDestination.trim().toLocaleLowerCase('es-MX')
    );
    if (matchingDestination) {
      destinationField.value = matchingDestination.value;
      flightMode.checked = true;
      packageMode.checked = false;
    }
  }
  const requestedDate = query.get('fecha');
  if (requestedDate) dateField.value = requestedDate;
  const requestedTravelers = Number.parseInt(query.get('viajeros'), 10);
  if (Number.isInteger(requestedTravelers) && requestedTravelers >= 1 && requestedTravelers <= 20) {
    peopleField.value = String(requestedTravelers);
  }

  function syncTripMode() {
    const isFlightOnly = flightMode.checked;
    packageGroup.classList.toggle('d-none', isFlightOnly);
    destinationGroup.classList.toggle('d-none', !isFlightOnly);
    packageField.disabled = isFlightOnly;
    packageField.required = !isFlightOnly;
    destinationField.disabled = !isFlightOnly;
    destinationField.required = isFlightOnly;
    byId('summaryTripLabel').textContent = isFlightOnly ? 'Destino' : 'Paquete';
    byId('summaryUnitLabel').textContent = isFlightOnly
      ? 'Vuelo redondo por persona'
      : 'Precio por persona';
    byId('summaryTotalLabel').textContent = isFlightOnly
      ? 'Total de vuelos estimado'
      : 'Total estimado';
    updateSummary();
  }

  function updateSummary() {
    const isFlightOnly = flightMode.checked;
    const selectedOption = (isFlightOnly ? destinationField : packageField).selectedOptions[0];
    const unitPrice = Number(selectedOption?.dataset.price || 0);
    const people = Math.max(1, Number.parseInt(peopleField.value, 10) || 1);
    const selectedName = selectedOption?.value || '';
    const rawDate = dateField.value;
    const parsedDate = rawDate ? new Date(`${rawDate}T00:00:00`) : null;

    byId('summaryName').textContent = document.querySelector('#nombre').value.trim() || '—';
    byId('summaryEmail').textContent = document.querySelector('#correo').value.trim() || '—';
    byId('summaryPhone').textContent = document.querySelector('#telefono').value.trim() || '—';
    byId('summaryPackage').textContent = selectedName || (isFlightOnly ? 'Sin seleccionar' : 'Sin seleccionar');
    byId('summaryDate').textContent = parsedDate
      ? new Intl.DateTimeFormat('es-MX', { dateStyle: 'long' }).format(parsedDate)
      : '—';
    byId('summaryPeople').textContent = String(people);
    byId('summaryUnit').textContent = currency.format(unitPrice);
    byId('summaryTotal').textContent = currency.format(unitPrice * people);

    const includedSection = byId('summaryIncludedSection');
    const includedList = byId('summaryIncludedList');
    includedList.replaceChildren();
    const includedServices = !isFlightOnly && selectedName
      ? (selectedOption.dataset.includes || '').split('|').filter(Boolean)
      : [];
    includedServices.forEach((service) => {
      const item = document.createElement('li');
      const icon = document.createElement('i');
      icon.className = 'bi bi-check-circle-fill';
      const text = document.createElement('span');
      text.textContent = service;
      item.append(icon, text);
      includedList.append(item);
    });
    includedSection.classList.toggle('d-none', includedServices.length === 0);
  }

  form.addEventListener('input', updateSummary);
  form.addEventListener('change', updateSummary);
  packageMode.addEventListener('change', syncTripMode);
  flightMode.addEventListener('change', syncTripMode);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    form.classList.add('was-validated');
    updateSummary();

    if (!form.checkValidity()) {
      form.querySelector(':invalid')?.focus();
      return;
    }

    // Simula el envío y confirma con una alerta de Bootstrap; no persiste datos.
    alertBox.classList.remove('d-none');
    alertBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  syncTripMode();
})();

// Validación y confirmación del formulario de contacto.
(() => {
  const form = document.querySelector('#contactForm');
  if (!form) return;

  const alertBox = document.querySelector('#contactAlert');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    form.classList.add('was-validated');

    if (!form.checkValidity()) {
      form.querySelector(':invalid')?.focus();
      return;
    }

    // Confirma el envío localmente; no envía ni almacena la información.
    alertBox.classList.remove('d-none');
    alertBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();
