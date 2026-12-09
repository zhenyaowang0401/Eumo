'use strict';

if (document.body.hasAttribute('data-local-editor')) {
  document.querySelectorAll('[data-editor], [data-editor-until-photo]').forEach(element => { element.hidden = false; });
  const status = document.querySelector('#editor-status');
  const picker = document.querySelector('#photo-input');
  const editButton = document.querySelector('#edit-text');
  const credit = document.querySelector('#teaching-credit');
  const creditText = credit.querySelector('dd');
  const photoSlots = [...document.querySelectorAll('[data-photo-slot]')];
  let selectedSlot;
  let readingPhoto = false;

  function edit(active) {
    document.body.classList.toggle('edit-active', active);
    editButton.setAttribute('aria-pressed', String(active));
    editButton.textContent = active ? 'Finish editing' : 'Edit text';
    document.querySelectorAll('[data-editable]').forEach(element => {
      if (active) element.setAttribute('contenteditable', 'plaintext-only');
      else element.removeAttribute('contenteditable');
    });
  }

  editButton.addEventListener('click', () => {
    const active = editButton.getAttribute('aria-pressed') !== 'true';
    edit(active);
    status.textContent = active ? 'Select outlined text to edit it.' : 'Text editing finished. Save a copy to keep the changes.';
  });
  document.querySelector('#add-credit').addEventListener('click', () => {
    credit.hidden = false;
    edit(true);
    creditText.focus();
    status.textContent = 'Enter the TA’s verified name and contribution.';
  });

  for (const slot of photoSlots) {
    slot.querySelector('button').addEventListener('click', () => {
      selectedSlot = slot;
      picker.value = '';
      picker.click();
    });
  }

  picker.addEventListener('change', () => {
    const file = picker.files[0];
    const slot = selectedSlot;
    if (!file || !slot) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 20 * 1024 * 1024) {
      status.textContent = 'Choose a PNG, JPEG or WebP image under 20 MB.';
      return;
    }
    const reader = new FileReader();
    readingPhoto = true;
    status.textContent = 'Reading the local photo…';
    reader.addEventListener('loadend', () => {
      readingPhoto = false;
      if (typeof reader.result !== 'string') {
        status.textContent = 'Could not read the image. Try another file.';
        return;
      }
      const photo = slot.querySelector('[data-photo]');
      photo.src = reader.result;
      photo.hidden = false;
      const fallback = slot.querySelector('[data-photo-fallback]');
      if (fallback) fallback.hidden = true;
      const caption = slot.querySelector('figcaption');
      caption.textContent = 'Add a caption with the date, what is shown and the photographer’s credit.';
      slot.querySelector('button').textContent = 'Replace photo';
      edit(true);
      caption.focus();
      status.textContent = 'Photo added locally. Update its caption and save a copy.';
    });
    reader.readAsDataURL(file);
  });

  function download(fixed) {
    if (readingPhoto) {
      status.textContent = 'Wait for the photo to finish loading.';
      return;
    }
    if (fixed && photoSlots.some(slot => {
      const photo = slot.querySelector('[data-photo]');
      return photo.hidden || !photo.getAttribute('src') || slot.querySelector('figcaption').textContent.startsWith('Add a caption');
    })) {
      status.textContent = 'Add and caption the process and enclosure photos before exporting the fixed copy.';
      return;
    }
    const clone = document.documentElement.cloneNode(true);
    const body = clone.querySelector('body');
    body.classList.remove('edit-active');
    clone.querySelectorAll('[contenteditable]').forEach(element => element.removeAttribute('contenteditable'));
    if (!creditText.textContent.trim()) clone.querySelector('#teaching-credit').hidden = true;

    // Export the unenhanced markup so every panel also works without JavaScript.
    clone.querySelector('#walkthrough [data-walkthrough-tabs]')?.removeAttribute('role');
    clone.querySelectorAll('#walkthrough [data-walkthrough-tabs] [role="tab"]').forEach(tab => {
      ['role', 'aria-controls', 'aria-selected', 'tabindex'].forEach(attribute => tab.removeAttribute(attribute));
    });
    clone.querySelectorAll('#walkthrough [data-walkthrough-panels] [role="tabpanel"]').forEach(panel => {
      panel.hidden = false;
      panel.removeAttribute('role');
      panel.removeAttribute('tabindex');
      const originalLabel = panel.dataset.walkthroughLabel;
      if (originalLabel) panel.setAttribute('aria-labelledby', originalLabel);
      else panel.removeAttribute('aria-labelledby');
      delete panel.dataset.walkthroughLabel;
    });

    if (fixed) {
      body.removeAttribute('data-local-editor');
      clone.querySelectorAll('[data-editor], script:not([data-walkthrough-script])').forEach(element => element.remove());
      clone.querySelectorAll('[data-editor-until-photo]').forEach(element => element.removeAttribute('data-editor-until-photo'));
    } else {
      const edit = clone.querySelector('#edit-text');
      edit.textContent = 'Edit text';
      edit.setAttribute('aria-pressed', 'false');
      clone.querySelector('#editor-status').textContent = 'Local editor. Save a copy to keep your changes.';
    }
    const blob = new Blob(['<!doctype html>\n', clone.outerHTML], {type:'text/html;charset=utf-8'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    if (fixed) {
      const stamp = new Date().toISOString().slice(0, 10);
      link.download = `Eumo_Individual_Portfolio_Fixed_${stamp}.html`;
    } else {
      link.download = 'Eumo_Individual_Portfolio_Editable.html';
    }
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1500);
    status.textContent = fixed ? 'Fixed HTML exported.' : 'Editable draft exported.';
  }

  document.querySelector('#save-draft').addEventListener('click', () => download(false));
  document.querySelector('#export-final').addEventListener('click', () => download(true));
}
