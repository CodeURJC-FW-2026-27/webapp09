import { setBusy, showErrorModal } from '/js/ui.js';
import { showFieldError, validateField, validateForm, clearValidation } from '/js/form_validation.js';
import { setupImageFields, resetImageField } from '/js/image_field.js';

// Limits of the component form (the same as in the server)
const MIN_DESCRIPTION = 10;
const MAX_DESCRIPTION = 1000;
const MAX_MODEL = 100;
const MAX_PRICE = 5000;

const form = document.querySelector('#add-component form');
const list = document.getElementById('components-list');
const emptyMessage = document.getElementById('no-components');

// Validation rule of each field of the form (the key is the name of the field)
const componentValidators = {

    type(value) {
        return value ? '' : 'Type is required.';
    },

    model(value) {
        const model = value.trim();

        if (!model) return 'Model is required.';
        if (model.length > MAX_MODEL) return `Model cannot be longer than ${MAX_MODEL} characters.`;
        return '';
    },

    price(value) {
        const price = Number(value);

        if (!value.trim() || !Number.isFinite(price) || price < 0 || price > MAX_PRICE) {
            return `Price must be a number between 0 and ${MAX_PRICE}.`;
        }
        return '';
    },

    description(value) {
        const length = value.trim().length;

        if (length < MIN_DESCRIPTION || length > MAX_DESCRIPTION) {
            return `Description must be between ${MIN_DESCRIPTION} and ${MAX_DESCRIPTION} characters.`;
        }
        return '';
    }
};

form.addEventListener('submit', createComponent);
form.addEventListener('input', validateWhileEditing);
list.addEventListener('submit', deleteComponent);
list.addEventListener('submit', saveEditedComponent);
list.addEventListener('input', validateWhileEditing);
list.addEventListener('click', handleListClick);
setupImageFields(form);
setupImageFields(list);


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


// Asks the server if the selected type is free in the PC build. Returns true only if it is available
async function checkTypeAvailability(componentForm) {

    const typeField = componentForm.elements['type'];
    const type = typeField.value;

    if (componentValidators.type(type) !== '') {
        return false;
    }

    const params = new URLSearchParams({ type, componentId: componentForm.dataset.componentId });
    const response = await fetch(`${componentForm.dataset.checkUrl}?${params}`);
    const result = await response.json();

    // Ignore the answer if the user has changed the type while waiting for the server
    if (typeField.value !== type) {
        return false;
    }

    showFieldError(typeField, result.message);

    return result.valid;
}


// Validates a field while the user is editing it (the type is also checked in the server)
function validateWhileEditing(event) {

    const field = event.target;

    if (!Object.hasOwn(componentValidators, field.name)) return;

    validateField(field, componentValidators);

    if (field.name === 'type') {
        checkTypeAvailability(field.form);
    }
}


// Validates the form and sends it to the server (AJAX).
// Returns the answer, or null if the form is not valid or the server returned an error
async function submitComponentForm(componentForm) {

    const valid = validateForm(componentForm, componentValidators);
    const available = await checkTypeAvailability(componentForm);

    if (!valid || !available) return null;

    const button = componentForm.querySelector('button[type="submit"]');
    setBusy(button, true);

    const result = await sendRequest(componentForm.action,
        { method: 'POST', body: new FormData(componentForm) }, 'The component could not be saved');

    setBusy(button, false);

    return result;
}


// Creates the component in the server and adds its card to the list without reloading the page
async function createComponent(event) {

    // The form is sent in the background, not by the browser
    event.preventDefault();

    const result = await submitComponentForm(form);

    if (!result) return;

    list.insertAdjacentHTML('beforeend', result.html);
    emptyMessage.classList.add('d-none');
    form.reset();
    clearValidation(form);
        resetImageField(form);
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


// Saves the edited component in the server and replaces the form with the updated card
async function saveEditedComponent(event) {

    // Only the forms of the edit boxes are handled here
    const editForm = event.target.closest('.edit-box form');
    if (!editForm) return;

    event.preventDefault();

    const result = await submitComponentForm(editForm);

    if (!result) return;

    const editBox = editForm.closest('.edit-box');
    const oldCard = editBox.previousElementSibling;

    editBox.outerHTML = result.html;
    oldCard.remove();
}