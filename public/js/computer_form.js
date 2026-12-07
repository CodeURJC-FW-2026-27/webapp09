// Limits of the PC build form
const MIN_DESCRIPTION = 20;
const MAX_DESCRIPTION = 500;
const MAX_PRICE = 10000;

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

document.addEventListener('DOMContentLoaded', () => {

    const form = document.getElementById('computer-form');

    // Validate each field while the user is editing it
    for (const id of Object.keys(validators)) {
        const field = form.elements[id];
        field.addEventListener('input', () => validateField(field));
    }

    // Do not send the form if there is any error
    form.addEventListener('submit', (event) => {
        if (!validateForm(form)) {
            event.preventDefault();
        }
    });
});