import { setBusy, showErrorModal, readErrors } from '/js/ui.js';

const form = document.querySelector('#add-component form');
const list = document.getElementById('components-list');
const emptyMessage = document.getElementById('no-components');

form.addEventListener('submit', createComponent);
list.addEventListener('submit', deleteComponent);


// Sends a request to the server. Returns the JSON answer, or null after showing the errors in a dialog
async function sendRequest(url, options, errorTitle) {

    try {
        const response = await fetch(url, options);

        if (response.ok) {
            return await response.json();
        }
        showErrorModal(await readErrors(response), errorTitle);

    } catch (error) {
        showErrorModal(['The server could not be reached. Please try again.'], errorTitle);
    }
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