'use strict';

/**
 * Interfaz web del catálogo de muestras.
 * Permite usar la misma pantalla con la API REST o con la API GraphQL.
 */

/** Nombres que se muestran en pantalla para cada valor de los enums. */
const LABELS = {
  status: {
    QUARANTINED: 'Quarantined',
    SCANNING: 'Scanning',
    CATALOGED: 'Cataloged',
    DECOMMISSIONED: 'Decommissioned',
  },
  property: {
    RADIOACTIVE: 'Radioactive',
    ORGANIC: 'Organic',
    CRYSTALLINE: 'Crystalline',
    VOLATILE: 'Volatile',
  },
  sector: {
    CRATER_NORTE: 'Cráter Norte',
    SUBSUELO_ALPHA: 'Subsuelo Alpha',
    ZONA_ABISAL: 'Zona Abisal',
  },
};

/** Campos que se piden en las consultas GraphQL. */
const SAMPLE_FIELDS = 'id title description status properties collectedAt sector createdAt updatedAt';

const $ = (selector) => document.querySelector(selector);

/**
 * Muestra en el panel inferior la última petición y su respuesta.
 * @param {string} summary Método y URL.
 * @param {unknown} sent Lo que se envió.
 * @param {unknown} received Lo que respondió el servidor.
 */
function showRequest(summary, sent, received) {
  const parts = [`>>> ${summary}`];
  if (sent) parts.push(typeof sent === 'string' ? sent : JSON.stringify(sent, null, 2));
  parts.push('<<< Respuesta', JSON.stringify(received, null, 2));
  $('#request-log').textContent = parts.join('\n\n');
}

/**
 * Une los mensajes de error (pueden venir como lista).
 * @param {string|string[]} message Mensaje o lista de mensajes.
 * @returns {string}
 */
function formatError(message) {
  return Array.isArray(message) ? message.join('. ') : String(message);
}

/**
 * Quita de un objeto los valores vacíos (para no mandar filtros en blanco).
 * @param {Record<string, string>} values
 * @returns {Record<string, string>}
 */
function withoutEmpty(values) {
  return Object.fromEntries(Object.entries(values).filter(([, value]) => value));
}

/**
 * Hace una petición a la API REST.
 * @param {string} method Método HTTP.
 * @param {string} url Ruta.
 * @param {object} [body] Cuerpo JSON.
 */
async function restRequest(method, url, body) {
  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json();
  showRequest(`${method} ${url}`, body, data);
  if (!response.ok) throw new Error(formatError(data.message));
  return data;
}

/**
 * Hace una petición a la API GraphQL.
 * @param {string} query Consulta o mutación.
 * @param {object} variables Variables de la operación.
 */
async function graphqlRequest(query, variables) {
  const response = await fetch('/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  const result = await response.json();
  showRequest('POST /graphql', `${query}\n\nvariables: ${JSON.stringify(variables, null, 2)}`, result);
  if (result.errors && result.errors.length) {
    const error = result.errors[0];
    const original = error.extensions && error.extensions.originalError;
    throw new Error(formatError(original ? original.message : error.message));
  }
  return result.data;
}

/** Implementación de las operaciones usando la API REST. */
const restApi = {
  list(filters) {
    const query = new URLSearchParams(withoutEmpty(filters)).toString();
    return restRequest('GET', `/api/samples${query ? `?${query}` : ''}`);
  },
  create: (input) => restRequest('POST', '/api/samples', input),
  update: (id, input) => restRequest('PATCH', `/api/samples/${id}`, input),
  remove: (id) => restRequest('DELETE', `/api/samples/${id}`),
};

/** Implementación de las mismas operaciones usando la API GraphQL. */
const graphqlApi = {
  async list(filters) {
    const data = await graphqlRequest(
      `query Samples($status: SampleStatus, $sector: ExplorationSector) {
  samples(status: $status, sector: $sector) { ${SAMPLE_FIELDS} }
}`,
      withoutEmpty(filters),
    );
    return data.samples;
  },
  async create(input) {
    const data = await graphqlRequest(
      `mutation CreateSample($input: CreateSampleInput!) {
  createSample(input: $input) { ${SAMPLE_FIELDS} }
}`,
      { input },
    );
    return data.createSample;
  },
  async update(id, input) {
    const data = await graphqlRequest(
      `mutation UpdateSample($id: ID!, $input: UpdateSampleInput!) {
  updateSample(id: $id, input: $input) { ${SAMPLE_FIELDS} }
}`,
      { id, input },
    );
    return data.updateSample;
  },
  async remove(id) {
    const data = await graphqlRequest(
      `mutation RemoveSample($id: ID!) {
  removeSample(id: $id) { id title }
}`,
      { id },
    );
    return data.removeSample;
  },
};

/** Devuelve la API elegida en el selector (REST o GraphQL). */
function api() {
  return $('input[name="api"]:checked').value === 'graphql' ? graphqlApi : restApi;
}

/**
 * Llena un <select> con las opciones de un enum.
 * @param {HTMLSelectElement} select
 * @param {Record<string, string>} labels
 * @param {string} [emptyLabel] Texto de la opción "todos", si aplica.
 */
function fillSelect(select, labels, emptyLabel) {
  const entries = emptyLabel ? [['', emptyLabel], ...Object.entries(labels)] : Object.entries(labels);
  entries.forEach(([value, label]) => select.add(new Option(label, value)));
}

/** Dibuja las casillas de propiedades del formulario. */
function renderPropertyChecks() {
  Object.entries(LABELS.property).forEach(([value, label]) => {
    const wrapper = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.value = value;
    wrapper.append(input, ` ${label}`);
    $('#properties').append(wrapper);
  });
}

/**
 * Crea un elemento con texto (textContent evita inyectar HTML).
 * @param {string} tag
 * @param {string} text
 * @param {string} [className]
 */
function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

/**
 * Construye la tarjeta de una muestra.
 * @param {object} sample
 */
function sampleCard(sample) {
  const card = element('article', '', 'card');
  const chips = element('div', '', 'chips');
  sample.properties.forEach((property) => chips.append(element('span', LABELS.property[property], 'chip')));
  if (!sample.properties.length) chips.append(element('span', 'Sin propiedades', 'chip'));

  const editButton = element('button', 'Editar', 'secondary');
  editButton.addEventListener('click', () => startEditing(sample));
  const deleteButton = element('button', 'Eliminar', 'danger');
  deleteButton.addEventListener('click', () => deleteSample(sample));
  const actions = element('div', '', 'actions');
  actions.append(editButton, deleteButton);

  card.append(
    element('span', LABELS.status[sample.status], `badge ${sample.status}`),
    element('h3', sample.title),
    element('p', sample.description),
    chips,
    element('span', `${LABELS.sector[sample.sector]} · recolectada el ${sample.collectedAt}`, 'meta'),
    actions,
  );
  return card;
}

/** Pide las muestras a la API elegida y las dibuja. */
async function loadSamples() {
  const container = $('#samples');
  try {
    const samples = await api().list({ status: $('#filter-status').value, sector: $('#filter-sector').value });
    container.replaceChildren(...samples.map(sampleCard));
    if (!samples.length) container.append(element('p', 'No hay muestras con esos filtros.', 'empty'));
  } catch (error) {
    container.replaceChildren(element('p', `No se pudieron cargar las muestras: ${error.message}`, 'empty'));
  }
}

/** Lee los datos del formulario. */
function readForm() {
  return {
    title: $('#title').value,
    description: $('#description').value,
    status: $('#status').value,
    sector: $('#sector').value,
    collectedAt: $('#collectedAt').value,
    properties: [...document.querySelectorAll('#properties input:checked')].map((input) => input.value),
  };
}

/**
 * Muestra un mensaje bajo el formulario.
 * @param {string} text
 * @param {'ok'|'error'} type
 */
function setMessage(text, type) {
  const message = $('#form-message');
  message.textContent = text;
  message.className = `message ${type}`;
}

/** Deja el formulario listo para registrar una muestra nueva. */
function resetForm() {
  $('#sample-form').reset();
  $('#sample-id').value = '';
  $('#form-title').textContent = 'Registrar muestra';
  $('#submit-btn').textContent = 'Registrar';
  $('#cancel-btn').hidden = true;
}

/**
 * Carga una muestra en el formulario para editarla.
 * @param {object} sample
 */
function startEditing(sample) {
  $('#sample-id').value = sample.id;
  $('#title').value = sample.title;
  $('#description').value = sample.description;
  $('#status').value = sample.status;
  $('#sector').value = sample.sector;
  $('#collectedAt').value = sample.collectedAt;
  document.querySelectorAll('#properties input').forEach((input) => {
    input.checked = sample.properties.includes(input.value);
  });
  $('#form-title').textContent = 'Editar muestra';
  $('#submit-btn').textContent = 'Guardar cambios';
  $('#cancel-btn').hidden = false;
  setMessage('', 'ok');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Elimina una muestra después de confirmar.
 * @param {object} sample
 */
async function deleteSample(sample) {
  if (!confirm(`¿Eliminar la muestra "${sample.title}"?`)) return;
  try {
    await api().remove(sample.id);
    setMessage(`Muestra "${sample.title}" eliminada.`, 'ok');
    if ($('#sample-id').value === sample.id) resetForm();
    await loadSamples();
  } catch (error) {
    setMessage(error.message, 'error');
  }
}

/**
 * Crea o edita una muestra según el estado del formulario.
 * @param {SubmitEvent} event
 */
async function submitForm(event) {
  event.preventDefault();
  const id = $('#sample-id').value;
  try {
    const saved = id ? await api().update(id, readForm()) : await api().create(readForm());
    setMessage(`Muestra "${saved.title}" ${id ? 'actualizada' : 'registrada'}.`, 'ok');
    resetForm();
    await loadSamples();
  } catch (error) {
    setMessage(error.message, 'error');
  }
}

/** Prepara la página al cargar. */
function init() {
  fillSelect($('#status'), LABELS.status);
  fillSelect($('#sector'), LABELS.sector);
  fillSelect($('#filter-status'), LABELS.status, 'Todos los estados');
  fillSelect($('#filter-sector'), LABELS.sector, 'Todos los sectores');
  renderPropertyChecks();

  $('#sample-form').addEventListener('submit', submitForm);
  $('#cancel-btn').addEventListener('click', resetForm);
  $('#refresh-btn').addEventListener('click', loadSamples);
  document.querySelectorAll('input[name="api"]').forEach((radio) => radio.addEventListener('change', loadSamples));

  loadSamples();
}

init();
