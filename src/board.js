import express from 'express';
import { MongoClient, ObjectId } from 'mongodb';

const router = express.Router();
export default router;

const client = new MongoClient('mongodb://localhost:27017');

const db = client.db('board');
const computers = db.collection('computers');

const components = db.collection('components');

export const UPLOADS_FOLDER = './uploads';
export const DATA_UPLOADS_FOLDER = './data/uploads';

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ---------- Computers (main entity: PC builds) ----------

export async function addComputer(computer) {

    return await computers.insertOne(computer);
}

export async function deleteComputer(id) {

    return await computers.findOneAndDelete({ _id: new ObjectId(id) });
}

export async function deleteComputers() {

    return await computers.deleteMany();
}

export async function getComputers() {

    return await computers.find().toArray();
}

export async function getComputer(id) {

    return await computers.findOne({ _id: new ObjectId(id) });
}

// Searches for a PC build by its name (case-insensitive, ignoring surrounding spaces)
// Returns null if it doesn't exist
export async function getComputerByName(name) {

    return await computers.findOne({
        name: { $regex: '^\\s*' + escape(name) + '\\s*$', $options: 'i' }
    });
}

function buildFilter({ search, category } = {}) {

    const filter = {};

    if (search) {
        // Partial match on the name
        filter.name = { $regex: escape(search), $options: 'i' };
    }
    if (category) {
        // Exact match on the category (High End, Low End, Modern Computer), ignoring case and surrounding spaces
        filter.category = { $regex: '^\\s*' + escape(category) + '\\s*$', $options: 'i' };
    }
    return filter;
}

// Counts the PC builds that match the search and category filters
export async function countComputers(options) {

    return await computers.countDocuments(buildFilter(options));
}

// Returns one page of PC builds that match the filters (skip/limit do the pagination)
export async function getComputersPage({ search, category, skip = 0, limit = 6 } = {}) {

    return await computers.find(buildFilter({ search, category }))
        .sort({ _id: 1 })
        .skip(skip)
        .limit(limit)
        .toArray();
}

// Updates the specified fields of a PC build (the other fields are not touched)
export async function updateComputer(id, fields) {

    return await computers.updateOne({ _id: new ObjectId(id) }, { $set: fields });
}

// Removes the image field of a PC build
export async function removeComputerImage(id) {

    return await computers.updateOne({ _id: new ObjectId(id) }, { $unset: { imageFilename: '' } });
}

// ---------- Components (secondary entity). Each component is linked to a PC build by "computerId" ----------

export async function addComponent(component) {

    return await components.insertOne(component);
}

// Returns all the components of one PC build
export async function getComponentsByComputer(computerId) {

    return await components.find({ computerId: new ObjectId(computerId) }).sort({ _id: 1 }).toArray();
}

// Looks for a component of the same PC build with the same type (CPU, GPU, RAM...)
export async function getComponentByType(computerId, type) {

    return await components.findOne({ computerId: new ObjectId(computerId), type });
}

export async function getComponent(id) {

    return await components.findOne({ _id: new ObjectId(id) });
}

export async function deleteComponent(id) {

    return await components.findOneAndDelete({ _id: new ObjectId(id) });
}

// Updates the given fields of a component (the other fields are not touched)
export async function updateComponent(id, fields) {

    return await components.updateOne({ _id: new ObjectId(id) }, { $set: fields });
}
// Removes the image of a component (the file must be deleted by the caller)
export async function removeComponentImage(id) {

    return await components.updateOne({ _id: new ObjectId(id) }, { $unset: { imageFilename: '' } });
}
export async function deleteComponents() {

    return await components.deleteMany();
}

// Deletes all the components of a PC build and returns them (to be able to remove their images)
export async function deleteComponentsByComputer(computerId) {

    const computerComponents = await getComponentsByComputer(computerId);
    await components.deleteMany({ computerId: new ObjectId(computerId) });
    return computerComponents;
}