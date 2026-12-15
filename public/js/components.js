import { setBusy, showErrorModal, readErrors } from '/js/ui.js';

const form = document.querySelector('#add-component form');
const list = document.getElementById('components-list');
const emptyMessage = document.getElementById('no-components');

form.addEventListener('submit', createComponent);


// Sends a request to the server. Returns the JSON answer, or null after showing the errors in a dialog
async function sendRequest(url, options) {

    try {
        const response = await fetch(url, options);

        if (response.ok) {
            return await response.json();
        }
        showErrorModal(await readErrors(response), 'The component could not be saved');

    } catch (error) {
        showErrorModal(['The server could not be reached. Please try again.']);
    }
    return null;
}


// Creates the component in the server (AJAX) and adds its card to the list without reloading the page
async function createComponent(event) {

    // The form is sent in the background, not by the browser
    event.preventDefault();

    const button = form.querySelector('button[type="submit"]');
    setBusy(button, true);

    const result = await sendRequest(form.action, { method: 'POST', body: new FormData(form) });

    setBusy(button, false);

    if (result) {
        list.insertAdjacentHTML('beforeend', result.html);
        emptyMessage.classList.add('d-none');
        form.reset();
    }
}