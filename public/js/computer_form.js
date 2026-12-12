// Limits of the PC build form
const MIN_DESCRIPTION = 20;
const MAX_DESCRIPTION = 500;
const MAX_PRICE = 10000;
// Milliseconds to wait after the last key press before asking the server
const NAME_CHECK_DELAY = 400;

// Validation rule of each field: receives the value and returns an error message ('' if it is valid)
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

// Shows (or clears) the error below a field using the Bootstrap validation classes
function showFieldError(field, message) {

    const feedback = field.parentElement.querySelector('.invalid-feedback');
    feedback.textContent = message;

    field.classList.toggle('is-invalid', message !== '');
    field.classList.toggle('is-valid', message === '');
}

// Validates one field and returns true if it is valid
function validateField(field) {

    const message = validators[field.id](field.value);
    showFieldError(field, message);

    return message === '';
}

// Validates all the fields (all of them, so every error is shown) and returns true if the form is valid
function validateForm(form) {

    let valid = true;

    for (const id of Object.keys(validators)) {
        if (!validateField(form.elements[id])) {
            valid = false;
        }
    }
    return valid;
}
// Asks the server if the name is free. Returns true only if it is available
async function checkNameAvailability(form) {

    const nameField = form.elements['name'];
    const name = nameField.value.trim();

    if (validators.name(name) !== '') {
        return false;
    }

    const params = new URLSearchParams({ name, id: form.dataset.computerId });
    const response = await fetch(`/computer/check-name?${params}`);
    const result = await response.json();

    // Ignore the answer if the user has changed the name while waiting for the server
    if (nameField.value.trim() !== name) {
        return false;
    }

    showFieldError(nameField, result.message);

    return result.valid;
}
// Shows the spinner and blocks the save button while the request is running
function setSaving(saving) {

    const button = document.getElementById('save-button');

    button.disabled = saving;
    button.querySelector('.spinner-border').classList.toggle('d-none', !saving);
}

// Shows the Bootstrap dialog with the list of errors
function showErrorModal(errors) {

    const list = document.getElementById('error-modal-list');
    list.innerHTML = '';

    for (const error of errors) {
        const item = document.createElement('li');
        item.textContent = error;
        list.appendChild(item);
    }

    bootstrap.Modal.getOrCreateInstance(document.getElementById('error-modal')).show();
}

// Sends the form in the background. If it is correct, goes to the detail page of the PC build
async function sendForm(form) {

    setSaving(true);

    const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form)
    });

    const result = await response.json();

    if (result.valid) {
        window.location = `/computer/${result.id}`;
    } else {
        showErrorModal(result.errors);
        setSaving(false);
    }
}

document.addEventListener('DOMContentLoaded', () => {

    const form = document.getElementById('computer-form');

    // Validate each field while the user is editing it
    for (const id of Object.keys(validators)) {
        const field = form.elements[id];
        field.addEventListener('input', () => validateField(field));
    }

    // Ask the server about the name once the user stops typing
    let nameTimer;
    form.elements['name'].addEventListener('input', () => {
        clearTimeout(nameTimer);
        nameTimer = setTimeout(() => checkNameAvailability(form), NAME_CHECK_DELAY);
    });

    form.addEventListener('submit', async (event) => {
        // The check needs the server, so the form is sent manually once everything is correct
        event.preventDefault();

        const valid = validateForm(form);
        const available = await checkNameAvailability(form);

        if (valid && available) {
            await sendForm(form);
        }
    });
});