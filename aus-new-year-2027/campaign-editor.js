const $ = id => document.getElementById(id);
const statusLine = $('status');
const versions = {
  hubspot: { name: 'HubSpot Marketing', source: 'aus-new-year-2027.html' },
  regular: { name: 'Regular email', source: 'regular-email.html' },
};
const defaultSubject = 'See you in 2027 | AUS';
const drafts = Object.fromEntries(Object.keys(versions).map(key => [key, { subject: defaultSubject, edits: new Map() }]));
const sources = new Map();
const editButtons = [...document.querySelectorAll('[data-edit]')];
const previewButtons = [...document.querySelectorAll('[data-preview]')];
const groups = [
  ['Opening', [['preheader', 'Inbox preheader'], ['tagline', 'Header tagline'], ['established', 'Founding line'],
    ['greeting', 'Greeting'], ['intro', 'Opening paragraph', true]]],
  ['Year in pictures', [['year-heading', 'Section title'], ['winter-label', 'Winter label'], ['winter', 'Winter caption'],
    ['spring-label', 'Spring label'], ['spring', 'Spring caption'], ['summer-label', 'Summer label'], ['summer', 'Summer caption'],
    ['fall-label', 'Fall label'], ['fall', 'Fall caption']]],
  ['Looking ahead', [['chapter-heading', 'Next chapter title'], ['chapter', 'Next chapter message', true],
    ['ahead-heading', 'AUS update title'], ['ahead', 'AUS update message', true]]],
  ['Programs', [['programs-heading', 'Section title'], ['bachelor-heading', 'Bachelor’s title', true],
    ['bachelor', 'Bachelor’s description', true], ['bachelor-button', 'Bachelor’s button label'],
    ['master-heading', 'Master’s title', true], ['master', 'Master’s description', true], ['master-button', 'Master’s button label']]],
  ['Brand, website and sign-off', [['brand-heading', 'Brand title'], ['brand', 'Brand message', true],
    ['website-heading', 'Website title'], ['website', 'Website message', true], ['website-button', 'Website button label'],
    ['closing', 'Closing message', true], ['closing-heading', 'Closing headline'], ['signoff', 'Signature']]],
];
let editingVersion;
let subjectVersion;
let previewTrigger;

function textFromHtml(html) {
  return new DOMParser().parseFromString(html.replace(/<br\s*\/?>/gi, '\n'), 'text/html').body.textContent.trim();
}

function escapeText(text) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '{': '&#123;', '}': '&#125;', '\n': '<br>' };
  return text.replace(/[&<>{}\n]/g, char => entities[char]);
}

function copyMarker() {
  return /<span data-copy="([\w-]+)">([\s\S]*?)<\/span>/g;
}

function getSource(key) {
  if (!sources.has(key)) {
    const request = fetch(versions[key].source).then(response => {
      if (!response.ok) throw new Error('Template unavailable');
      return response.text();
    }).catch(error => {
      sources.delete(key);
      throw error;
    });
    sources.set(key, request);
  }
  return sources.get(key);
}

function updateDisplayedSubject(key) {
  subjectVersion = key;
  $('subject-label').textContent = versions[key].name + ' subject';
  $('subject').textContent = drafts[key].subject;
}

async function renderTemplate(key) {
  const source = await getSource(key);
  const draft = drafts[key];
  const body = source.replace(copyMarker(), (_, id, original) => (
    draft.edits.has(id) ? escapeText(draft.edits.get(id)) : original
  ));
  return key === 'hubspot' ? body : body.replace(/<title>.*?<\/title>/, () => '<title>' + escapeText(draft.subject) + '</title>');
}

async function renderPreview(key) {
  const html = await renderTemplate(key);
  if (key === 'regular') return html;
  const sampleValues = {
    'content.body.subject': escapeText(drafts[key].subject),
    'site_settings.company_name': 'American Institute of Applied Sciences in Switzerland',
    'site_settings.company_street_address_1': 'Chemin du Levant 5',
    'site_settings.company_zip': '1814',
    'site_settings.company_city': 'La Tour-de-Peilz',
    'site_settings.company_country': 'Switzerland',
    'unsubscribe_link': '#preview-only',
    'unsubscribe_link_all': '#preview-only',
  };
  return html.replace(/\{\{\s*([^{}]*?)\s*\}\}/g, (_, token) => (
    token.startsWith('personalization_token(') ? 'there' : (sampleValues[token] ?? '')
  ));
}

function makeField(id, label, value, multiline, onInput) {
  const wrapper = document.createElement('div');
  wrapper.className = 'edit-field';
  const caption = document.createElement('label');
  caption.htmlFor = 'field-' + id;
  caption.textContent = label;
  const input = document.createElement(multiline ? 'textarea' : 'input');
  input.id = caption.htmlFor;
  input.value = value;
  input.addEventListener('input', () => onInput(input.value));
  wrapper.append(caption, input);
  return wrapper;
}

async function openEditor(key) {
  editingVersion = key;
  const source = await getSource(key);
  if (editingVersion !== key) return;
  const draft = drafts[key];
  const original = new Map([...source.matchAll(copyMarker())].map(([, id, html]) => [id, textFromHtml(html)]));
  const fields = $('editor-fields');
  $('editor-heading').textContent = 'Edit ' + versions[key].name + ' text';
  $('editor-note').textContent = key === 'hubspot'
    ? 'Edit the greeting prefix and email copy here. HubSpot inserts the first name. Use Preview edited email to see the updates. Changes stay in this tab until you reload.'
    : 'Edit the full greeting and email copy here. Use Preview edited email to see the updates. Changes stay in this tab until you reload.';
  const subject = makeField('subject', 'Email subject', draft.subject, false, value => {
    draft.subject = value;
    updateDisplayedSubject(key);
  });
  fields.replaceChildren(subject);
  for (const [title, entries] of groups) {
    const details = document.createElement('details');
    details.open = title === 'Opening';
    const summary = document.createElement('summary');
    summary.textContent = title;
    const section = document.createElement('div');
    section.className = 'editor-fields';
    for (const [id, label, multiline] of entries) {
      if (!original.has(id)) continue;
      const initial = original.get(id);
      section.append(makeField(id, key === 'hubspot' && id === 'greeting' ? 'Greeting before first name' : label,
        draft.edits.get(id) ?? initial, multiline, value => {
          if (value === initial) draft.edits.delete(id);
          else draft.edits.set(id, value);
        }));
    }
    details.append(summary, section);
    fields.append(details);
  }
  editButtons.forEach(button => button.setAttribute('aria-expanded', String(button.dataset.edit === key)));
  updateDisplayedSubject(key);
  $('editor').hidden = false;
  $('editor-heading').focus();
}

async function openPreview(key, trigger) {
  previewTrigger = trigger;
  const markup = await renderPreview(key);
  if (previewTrigger !== trigger) return;
  updateDisplayedSubject(key);
  previewButtons.forEach(button => button.setAttribute('aria-expanded', String(button.dataset.preview === key)));
  $('preview-heading').textContent = versions[key].name + ' preview';
  $('preview-frame').title = $('preview-heading').textContent;
  $('preview-frame').srcdoc = markup;
  $('preview').hidden = false;
  $('preview-heading').focus();
}

function bind(control, action, success, failure) {
  control.addEventListener('click', async event => {
    event.preventDefault();
    try {
      await action(control);
      statusLine.textContent = success;
    } catch {
      statusLine.textContent = failure;
    }
  });
}

const loadError = 'The email could not be loaded. Refresh the page and try again.';
editButtons.forEach(button => bind(button, () => openEditor(button.dataset.edit), '', loadError));
previewButtons.forEach(button => bind(button, () => openPreview(button.dataset.preview, button), '', loadError));
bind($('preview-edits'), button => openPreview(editingVersion, button), '', loadError);
$('close-preview').addEventListener('click', () => {
  $('preview').hidden = true;
  $('preview-frame').removeAttribute('srcdoc');
  previewButtons.forEach(button => button.setAttribute('aria-expanded', 'false'));
  const trigger = previewTrigger;
  previewTrigger = null;
  trigger?.focus();
});
bind($('reset-edits'), () => {
  const draft = drafts[editingVersion];
  draft.subject = defaultSubject;
  draft.edits.clear();
  return openEditor(editingVersion);
}, 'Original wording restored for this version.', loadError);

const subjectCopyError = 'Select the displayed subject to copy it manually.';
bind($('copy-subject'), () => navigator.clipboard.writeText(drafts[subjectVersion]?.subject ?? defaultSubject), 'Subject copied.', subjectCopyError);
bind($('copy-edited-subject'), () => navigator.clipboard.writeText(drafts[editingVersion].subject), 'Edited subject copied.', subjectCopyError);

bind($('copy-hubspot'), () => {
  updateDisplayedSubject('hubspot');
  const html = renderTemplate('hubspot');
  if (window.ClipboardItem && navigator.clipboard?.write) {
    return navigator.clipboard.write([new ClipboardItem({ 'text/plain': html.then(text => new Blob([text], { type: 'text/plain' })) })]);
  }
  return html.then(text => navigator.clipboard.writeText(text));
}, 'HubSpot HTML copied. Paste it into a coded email template in Design Manager.', 'Use Download HTML to get the edited HubSpot template.');

bind($('copy-regular'), () => {
  updateDisplayedSubject('regular');
  if (!window.ClipboardItem || !navigator.clipboard?.write) throw new Error('Formatted clipboard unavailable');
  const source = renderTemplate('regular');
  const html = source.then(text => new Blob([text], { type: 'text/html' }));
  const plain = source.then(text => {
    const doc = new DOMParser().parseFromString(text, 'text/html');
    doc.body.firstElementChild?.remove();
    return new Blob([doc.body.textContent.replace(/\n[ \t]+/g, '\n').replace(/\n{3,}/g, '\n\n').trim()], { type: 'text/plain' });
  });
  return navigator.clipboard.write([new ClipboardItem({ 'text/html': html, 'text/plain': plain })]);
}, 'Formatted email copied. Paste it into the message body in Gmail or Outlook.', 'Use Preview regular email to select and copy the design, or download the edited HTML.');

document.querySelectorAll('[data-download]').forEach(link => {
  bind(link, async () => {
    const key = link.dataset.download;
    updateDisplayedSubject(key);
    const html = await renderTemplate(key);
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    const download = document.createElement('a');
    download.href = url;
    download.download = versions[key].source;
    download.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'Email HTML downloaded.', loadError);
});
