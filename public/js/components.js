import { setBusy, showErrorModal } from '/js/ui.js';

const form = document.querySelector('#add-component form');
const list = document.getElementById('components-list');
const emptyMessage = document.getElementById('no-components');

form.addEventListener('submit', createComponent);
list.addEventListener('submit', deleteComponent);
list.addEventListener('submit', saveEditedComponent);
list.addEventListener('click', handleListClick);

// Sends a request to the server. Returns the JSON answer, or null after showing the errors in a dialog
async function sendRequest(url, options, errorTitle) {

    const response = await fetch(url, options);
    const isJson = response.headers.get('content-type')?.includes('application/json');

    if (response.ok && isJson) {
        return await response.json();
    }

    // The errors of the server come in JSON; any other answer is an unexpected error
    const body = isJson ? await response.json() : null;
    showErrorModal(body?.errors ?? ['Unexpected server error. Please try again.'], errorTitle);

    return null;
}


// Creates the component in the server (AJAX) and adds its card to the list without reloading the page
async function createComponent(event) {

    // The form is sent in the background, not by the browser
    event.preventDefault();

    const button = form.querySelector('button[type="submit"]');
    setBusy(button, true);

    const result = await sendRequest(form.action, { method: 'POST', body: new FormData(form) },
        'The component could not be saved');

    setBusy(button, false);

    if (result) {
        list.insertAdjacentHTML('beforeend', result.html);
        emptyMessage.classList.add('d-none');
        form.reset();
    }
}


// Deletes a component in the server (AJAX) and removes its card from the list without reloading the page
async function deleteComponent(event) {

    // Only the delete forms of the cards are handled here
    const deleteForm = event.target.closest('.delete-component');
    if (!deleteForm) return;

    event.preventDefault();

    const button = deleteForm.querySelector('button');
    setBusy(button, true);

    const result = await sendRequest(deleteForm.action, { method: 'POST' },
        'The component could not be deleted');

    if (!result) {
        setBusy(button, false);
        return;
    }

    deleteForm.closest('.col').remove();
    emptyMessage.classList.toggle('d-none', list.children.length > 0);
}
// Handles the Edit button of the cards and the Cancel button of the edit forms
function handleListClick(event) {

    const editButton = event.target.closest('.edit-component');
    if (editButton) {
        openEditForm(editButton);
        return;
    }

    const editBox = event.target.closest('.edit-box');
    if (editBox && event.target.closest('.cancel-component')) {
        event.preventDefault();
        closeEditForm(editBox);
    }
}


// Hides the card and shows in its place the edit form (rendered by the server)
async function openEditForm(editButton) {

    setBusy(editButton, true);

    const result = await sendRequest(editButton.dataset.editUrl, {}, 'The edit form could not be loaded');

    setBusy(editButton, false);

    if (!result) return;

    const card = editButton.closest('.col');
    const editBox = document.createElement('div');

    editBox.className = 'col edit-box';
    editBox.innerHTML = `<div class="card h-100 shadow-sm"><div class="card-body">${result.html}</div></div>`;

    card.classList.add('d-none');
    card.after(editBox);
}


// Removes the edit form and shows the card again
function closeEditForm(editBox) {

    editBox.previousElementSibling.classList.remove('d-none');
    editBox.remove();
}


// Saves the edited component in the server (AJAX) and replaces the form with the updated card
async function saveEditedComponent(event) {

    // Only the forms of the edit boxes are handled here
    const editForm = event.target.closest('.edit-box form');
    if (!editForm) return;

    event.preventDefault();

    const button = editForm.querySelector('button[type="submit"]');
    setBusy(button, true);

    const result = await sendRequest(editForm.action, { method: 'POST', body: new FormData(editForm) },
        'The component could not be saved');

    setBusy(button, false);

    if (!result) return;

    const editBox = editForm.closest('.edit-box');
    const oldCard = editBox.previousElementSibling;

    editBox.outerHTML = result.html;
    oldCard.remove();
}