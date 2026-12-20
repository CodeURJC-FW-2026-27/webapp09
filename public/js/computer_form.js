import { setBusy, sendRequest } from '/js/ui.js';
import { validateField, validateForm, checkAvailability } from '/js/form_validation.js';
import { setupImageFields } from '/js/image_field.js';

// Limits of the PC build form (the same as in the server)
const MIN_DESCRIPTION = 20;
const MAX_DESCRIPTION = 500;
const MAX_PRICE = 10000;

// Milliseconds to wait after the last key press before asking the server
const NAME_CHECK_DELAY = 400;

const form = document.getElementById('computer-form');
const saveButton = document.getElementById('save-button');

// Validation rule of each field (the key is the name of the field)
const validators = {

    name(value) {
        const name = value.trim();

        if (!name) return 'Name is required.';
        if (!/^[A-ZÁÉÍÓÚÑ]/.test(name)) return 'Name must start with a capital letter.';
        return '';
    },

    company(value) {
        return value.trim() ? '' : 'Company is required.';
    },

    category(value) {
        return value ? '' : 'Category is required.';
    },

    date(value) {
        return value && !Number.isNaN(Date.parse(value)) ? '' : 'Date is invalid.';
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


// Asks the server if the name is free. Returns true only if it is available
async function checkNameAvailability() {

    const nameField = form.elements['name'];

    // There is no point in asking the server if the name already breaks a local rule
    if (validators.name(nameField.value) !== '') {
        return false;
    }

    return await checkAvailability(nameField, '/computer/check-name',
        { name: nameField.value.trim(), id: form.dataset.computerId });
}


// Sends the form in the background. If it is correct, goes to the detail page of the PC build
async function sendForm() {

    setBusy(saveButton, true);

    const result = await sendRequest(form.action,
        { method: 'POST', body: new FormData(form) }, 'The PC build could not be saved');

    if (result) {
        window.location = `/computer/${result.id}`;
        return;
    }

    setBusy(saveButton, false);
}


// Validate each field while the user is editing it
for (const name of Object.keys(validators)) {
    const field = form.elements[name];
    field.addEventListener('input', () => validateField(field, validators));
}

// Ask the server about the name once the user stops typing
let nameTimer;
form.elements['name'].addEventListener('input', () => {
    clearTimeout(nameTimer);
    nameTimer = setTimeout(checkNameAvailability, NAME_CHECK_DELAY);
});

// Image preview, remove and drag and drop. It listens in the whole page because
// the button to remove the current image is outside the form
setupImageFields(document.body);

form.addEventListener('submit', async (event) => {

    // The check needs the server, so the form is sent manually once everything is correct
    event.preventDefault();

    const valid = validateForm(form, validators);
    const available = await checkNameAvailability();

    if (valid && available) {
        await sendForm();
    }
});
