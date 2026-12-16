import express from 'express';
import multer from 'multer';
import fs from 'node:fs/promises';

import * as board from './board.js';

const router = express.Router();
export default router;

const upload = multer({ dest: board.UPLOADS_FOLDER })

// Available categories for the form (value is what the form stores in the database)
const FORM_CATEGORIES = ['High End', 'Low End', 'Modern Computer'];

// Available component types for the component form
const COMPONENT_TYPES = [
    'CPU', 'GPU', 'Motherboard', 'RAM',
    'Storage', 'Power supply', 'Case', 'Cooler'
];

// Deletes an uploaded image from the uploads folder (does nothing if there is no filename)
async function removeUpload(filename) {

    if (filename) {
        await fs.rm(board.UPLOADS_FOLDER + '/' + filename, { force: true });
    }
}

// Shows the error page with a list of errors, a back button and a link to the next page
function showError(res, errors, backUrl, backText) {

    res.status(400).render('error', { errors, backUrl, backText });
}

// Shows a confirmation page with a message and a link to the next page
function showMessage(res, title, message, nextUrl, nextText) {

    res.render('message', { title, message, nextUrl, nextText });
}

// Sends a list of errors as JSON (used by the AJAX forms)
function sendErrors(res, errors, status = 400) {

    res.status(status).json({ valid: false, errors });
}


// minimum and maximum length of the description field
const MIN_DESCRIPTION = 20;
const MAX_DESCRIPTION = 500;

// A date is valid if it is not empty and can be parsed
function isValidDate(date) {

    return Boolean(date) && !Number.isNaN(Date.parse(date));
}

// Checks if the name is already used by another PC build
async function isNameTaken(name, currentId) {

    const existing = await board.getComputerByName(name);

    return Boolean(existing) && existing._id.toString() !== currentId;
}

// Checks the form data and returns a list of errors (empty if everything is fine)
async function validateComputer(data, currentId = null) {

    const errors = [];
    const name = data.name?.trim();
    const price = Number(data.price);
    const description = data.description?.trim();

    if (!name) {
        errors.push('Name is required.');
    } else {
        // The name must start with a capital letter
        if (!/^[A-ZÁÉÍÓÚÑ]/.test(name)) {
            errors.push('Name must start with a capital letter.');
        }
        // The name cannot match another PC build's name
        if (await isNameTaken(name, currentId)) {
            errors.push('A PC build with this name already exists.');
        }
    }

    if (!data.company?.trim()) {
        errors.push('Company is required.');
    }

    if (data.category && !FORM_CATEGORIES.includes(data.category)) {
        errors.push('Category is invalid.');
    }

    if (!isValidDate(data.date)) {
        errors.push('Date is invalid.');
    }

    if (!data.price?.trim() || !Number.isFinite(price) || price < 0 || price > 10000) {
        errors.push('Price must be a number between 0 and 10000.');
    }

    if (!description || description.length < MIN_DESCRIPTION || description.length > MAX_DESCRIPTION) {
        errors.push(`Description must be between ${MIN_DESCRIPTION} and ${MAX_DESCRIPTION} characters.`);
    }

    return errors;
}

// Number of PC builds loaded each time the main page asks for more (infinite scroll)
const COMPUTERS_PER_PAGE = 6;

// Categories offered as filter buttons (same values as the form)
const CATEGORIES = FORM_CATEGORIES.map(name => ({ value: name, label: name }));

// Builds a main page URL keeping the current search and category
function buildUrl({ search, category }) {

    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);

    const query = params.toString();
    return query ? '/?' + query : '/';
}

// Reads the optional search and category query parameters (anything that is not plain text is ignored)
function readFilters(query) {

    return {
        search: typeof query.search === 'string' ? query.search.trim() : '',
        category: typeof query.category === 'string' ? query.category.trim() : ''
    };
}

// Returns one page of PC builds (page 1 is the first) and whether there are more pages after it.
// It asks for one extra element: if it exists there is a next page, so no extra count query is needed
async function loadComputersPage(filters, page) {

    const found = await board.getComputersPage({
        ...filters,
        skip: (page - 1) * COMPUTERS_PER_PAGE,
        limit: COMPUTERS_PER_PAGE + 1
    });

    return {
        computers: found.slice(0, COMPUTERS_PER_PAGE),
        hasMore: found.length > COMPUTERS_PER_PAGE
    };
}

// Saves a PC build: serves both for creating (without id) and editing (with id)

async function saveComputer(req, res) {

    const id = req.params.id;
    const isEdit = Boolean(id);

    // We validate the data and, if there are errors, we delete the uploaded image (if any) and show the error page
    const errors = await validateComputer(req.body, id);

    if (errors.length > 0) {
        await removeUpload(req.file?.filename);
        return sendErrors(res, errors);
    }

    const { company, date, price, category } = req.body;

    // Fields to save in the database (trimmed and converted to the correct type)
    // "used" comes from a checkbox: it is only sent when it is checked
    const fields = {
        name: req.body.name.trim(),
        company: company.trim(),
        date: date.trim(),
        price: Number(price),
        description: req.body.description.trim(),
        used: Boolean(req.body.used),
        ...(category && { category })
    };

    // Creating a new PC build
    if (!isEdit) {
        if (req.file) fields.imageFilename = req.file.filename;

        const result = await board.addComputer(fields);

        return res.json({ valid: true, id: result.insertedId });
    }

    // Editing an existing PC build
    const oldComputer = await board.getComputer(id);

    if (!oldComputer) {
        await removeUpload(req.file?.filename);
        return sendErrors(res, ['PC build does not exist.'], 404);
    }

    // A new image replaces the previous one. Without a new image, the current one is kept
    // unless the user asked to remove it
    if (req.file) {
        fields.imageFilename = req.file.filename;
        await removeUpload(oldComputer.imageFilename);
    } else if (req.body.removeImage === 'true') {
        await removeUpload(oldComputer.imageFilename);
        await board.removeComputerImage(id);
    }

    await board.updateComputer(id, fields);

    res.json({ valid: true, id });
}


router.get('/', async (req, res) => {

    const filters = readFilters(req.query);
    const { search, category } = filters;

    // Only the first page is rendered here; the rest is loaded by the browser while scrolling
    const { computers, hasMore } = await loadComputersPage(filters, 1);

    // Category buttons: changing the category keeps the current search
    const categories = CATEGORIES.map(c => ({
        label: c.label,
        url: buildUrl({ search, category: c.value }),
        active: c.value.toLowerCase() === category.toLowerCase()
    }));

    res.render('Index', {
        computers,
        hasMore,
        search,
        category,
        categories,
        allCategoriesUrl: buildUrl({ search }),
        allCategoriesActive: !category,
        filtered: Boolean(search || category)
    });
});

// Next pages of the main page for the infinite scroll: returns only the HTML of the cards.
// The header X-Has-More tells the browser if it has to keep asking
router.get('/computers/page', async (req, res) => {

    const requested = parseInt(req.query.page, 10);
    const page = Number.isInteger(requested) && requested > 0 ? requested : 1;

    const { computers, hasMore } = await loadComputersPage(readFilters(req.query), page);

    res.set('X-Has-More', String(hasMore));
    res.render('computer_cards', { computers });
});

// new PC build form
router.get('/computer/new', (req, res) => {

    renderForm(res, 'New PC Build', '/computer/new', {}, '/');
});

// create a new PC build
router.post('/computer/new', upload.single('image'), saveComputer);

// Tells the client if a PC build name is available (used by the AJAX validation of the form)
router.get('/computer/check-name', async (req, res) => {

    const name = typeof req.query.name === 'string' ? req.query.name.trim() : '';
    const id = typeof req.query.id === 'string' ? req.query.id : null;

    const taken = name !== '' && await isNameTaken(name, id);

    res.json({
        valid: !taken,
        message: taken ? 'A PC build with this name already exists.' : ''
    });
});

router.get('/computer/:id', async (req, res) => {

    const computer = await board.getComputer(req.params.id);

    if (!computer) {
        return showError(res, ['PC build does not exist.'], '/', 'Go to homepage');
    }

    const components = await board.getComponentsByComputer(req.params.id);
    const detailUrl = `/computer/${req.params.id}`;

    res.render('show_computer', {
        computer,
        components,
        componentForm: componentFormData(`${detailUrl}/component/new`, {}, detailUrl)
    });
});

// Edit form, filled with the current values of the PC build
router.get('/computer/:id/edit', async (req, res) => {

    const computer = await board.getComputer(req.params.id);

    if (!computer) {
        return showError(res, ['PC build does not exist.'], '/', 'Go to homepage');
    }

    renderForm(res, 'Edit PC Build', `/computer/${req.params.id}/edit`, computer, `/computer/${req.params.id}`);
});

// Save the edited PC build
router.post('/computer/:id/edit', upload.single('image'), saveComputer);

router.post('/computer/:id/delete', async (req, res) => {

    const computer = await board.deleteComputer(req.params.id);

    if (!computer) {
        return showError(res, ['PC build does not exist.'], '/', 'Go to homepage');
    }

    // if the PC build had an image, we also delete the file from uploads
    await removeUpload(computer.imageFilename);

    // If the PC build had components, we delete them and their images as well
    const oldComponents = await board.deleteComponentsByComputer(req.params.id);
    for (const component of oldComponents) {
        await removeUpload(component.imageFilename);
    }

    showMessage(res, 'PC build deleted', 'The PC build was deleted successfully.', '/', 'Go to homepage');
});

// Renders the form for creating or editing a PC build, with the current values filled in
function renderForm(res, formTitle, action, computer, cancelUrl) {

    const categories = FORM_CATEGORIES.map(name => ({ name, selected: name === computer.category }));

    res.render('computer_form', { formTitle, action, computer, categories, cancelUrl, isEdit: Boolean(computer._id) });
}

router.get('/computer/:id/image', async (req, res) => {

    const computer = await board.getComputer(req.params.id);

    if (!computer?.imageFilename) {
        return showError(res, ['This PC build has no image.'], `/computer/${req.params.id}`, 'Back to PC build');
    }

    res.download(board.UPLOADS_FOLDER + '/' + computer.imageFilename);
});

// ---------- Components (secondary entity of each PC build) ----------

// Data needed by the component form (shared by the "new component" and the "edit component" pages)
function componentFormData(action, component, cancelUrl) {

    const types = COMPONENT_TYPES.map(name => ({ name, selected: name === component.type }));

        // idSuffix keeps the field ids unique when there is more than one form in the page
    return {
        action, component, types, cancelUrl,
        isEdit: Boolean(component._id),
        idSuffix: String(component._id ?? 'new')
    };
}

const MIN_COMPONENT_DESCRIPTION = 10;
const MAX_COMPONENT_DESCRIPTION = 1000;
const MAX_COMPONENT_MODEL = 100;
const MAX_COMPONENT_PRICE = 5000;

// Returns an error message if the type is already used by another component of the PC build ('' if it is free)
async function typeTakenMessage(computerId, type, currentId) {

    const existing = await board.getComponentByType(computerId, type);
    const taken = existing && existing._id.toString() !== currentId;

    return taken ? 'This PC build already has a component of this type.' : '';
}

// Checks the component data and returns a list of errors (empty if everything is fine)
async function validateComponent(data, computerId, currentId = null) {

    const errors = [];
    const price = Number(data.price);
    const type = data.type?.trim();
    const model = data.model?.trim();
    const description = data.description?.trim();

    if (!type || COMPONENT_TYPES.indexOf(type) === -1) {
        errors.push('Component type is invalid.');
    } else {
        // The type cannot match another component of the same PC build
        const takenMessage = await typeTakenMessage(computerId, type, currentId);
        if (takenMessage) {
            errors.push(takenMessage);
        }
    }

    if (!model) {
        errors.push('Model is required.');
    } else if (model.length > MAX_COMPONENT_MODEL) {
        errors.push(`Model cannot be longer than ${MAX_COMPONENT_MODEL} characters.`);
    }

    if (!data.price?.trim() || isNaN(price) || price < 0 || price > MAX_COMPONENT_PRICE) {
        errors.push(`Price must be a number between 0 and ${MAX_COMPONENT_PRICE}.`);
    }

    if (!description || description.length < MIN_COMPONENT_DESCRIPTION || description.length > MAX_COMPONENT_DESCRIPTION) {
        errors.push(`Description must be between ${MIN_COMPONENT_DESCRIPTION} and ${MAX_COMPONENT_DESCRIPTION} characters.`);
    }

    return errors;
}

// Tells the client if a component type is available in the PC build (used by the AJAX validation of the form)
router.get('/computer/:id/component/check-type', async (req, res) => {

    const type = typeof req.query.type === 'string' ? req.query.type.trim() : '';
    const componentId = typeof req.query.componentId === 'string' && req.query.componentId
        ? req.query.componentId : null;

    const message = type ? await typeTakenMessage(req.params.id, type, componentId) : '';

    res.json({ valid: message === '', message });
});

// Sends a view rendered on the server as HTML inside a JSON answer (used by the AJAX requests)
function sendRenderedView(res, view, data) {

    res.render(view, data, (error, html) => {
        if (error) {
            return sendErrors(res, ['The page could not be created.'], 500);
        }
        res.json({ valid: true, html });
    });
}

// Saves a component: serves both for creating (without componentId) and editing (with componentId)
async function saveComponent(req, res) {

    const { id: computerId, componentId } = req.params;
    const isEdit = Boolean(componentId);

    const computer = await board.getComputer(computerId);
    const oldComponent = isEdit ? await board.getComponent(componentId) : null;

    // The PC build must exist and, when editing, the component must belong to that PC build
    if (!computer || (isEdit && oldComponent?.computerId.toString() !== computerId)) {
        await removeUpload(req.file?.filename);
        return sendErrors(res, ['PC build or component does not exist.'], 404);
    }

    const errors = await validateComponent(req.body, computerId, componentId);

    if (errors.length > 0) {
        await removeUpload(req.file?.filename);
        return sendErrors(res, errors);
    }

    const fields = {
        type: req.body.type.trim(),
        model: req.body.model.trim(),
        price: Number(req.body.price),
        description: req.body.description.trim()
    };

        // If a new image is uploaded, it replaces the previous one; otherwise, the current image is kept
    // (unless the user asked to remove it while editing)
    const removeImage = isEdit && !req.file && req.body.removeImage === 'true';

    if (req.file) {
        fields.imageFilename = req.file.filename;
    }

    if (isEdit) {
        await board.updateComponent(componentId, fields);

        if (req.file || removeImage) {
            await removeUpload(oldComponent.imageFilename);
        }

        const updatedComponent = { ...oldComponent, ...fields };

        if (removeImage) {
            await board.removeComponentImage(componentId);
            delete updatedComponent.imageFilename;
        }

        return sendRenderedView(res, 'component_card', { ...updatedComponent, computer });
    }

    const result = await board.addComponent({ ...fields, computerId: computer._id });

    sendRenderedView(res, 'component_card', { ...fields, _id: result.insertedId, computer });
}

// Create a new component for the PC build
router.post('/computer/:id/component/new', upload.single('image'), saveComponent);

router.post('/computer/:id/component/:componentId/delete', async (req, res) => {

    const component = await board.getComponent(req.params.componentId);

    if (!component || component.computerId.toString() !== req.params.id) {
        return sendErrors(res, ['Component does not exist.'], 404);
    }

    await board.deleteComponent(req.params.componentId);

    // If the component had an image, we also delete the file from uploads
    await removeUpload(component.imageFilename);

    res.json({ valid: true });
});

// Edit form, filled with the current values of the component (the page loads it with AJAX)
router.get('/computer/:id/component/:componentId/edit', async (req, res) => {

    const component = await board.getComponent(req.params.componentId);

    if (!component || component.computerId.toString() !== req.params.id) {
        return sendErrors(res, ['Component does not exist.'], 404);
    }

    const detailUrl = `/computer/${req.params.id}`;

    sendRenderedView(res, 'Component_form',
        componentFormData(`${detailUrl}/component/${component._id}/edit`, component, detailUrl));
});

// Save the edited component
router.post('/computer/:id/component/:componentId/edit', upload.single('image'), saveComponent);

router.get('/computer/:id/component/:componentId/image', async (req, res) => {

    const component = await board.getComponent(req.params.componentId);

    if (!component || component.computerId.toString() !== req.params.id || !component.imageFilename) {
        return showError(res, ['This component has no image.'], `/computer/${req.params.id}`, 'Back to PC build');
    }

    res.download(board.UPLOADS_FOLDER + '/' + component.imageFilename);
});