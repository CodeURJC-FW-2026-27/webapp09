import fs from 'node:fs/promises';
import * as board from './board.js';

const DATA_FOLDER = './data';

// We only load the demo data if the database is empty, to avoid overwriting existing data.
const existingComputers = await board.countComputers();

if (existingComputers === 0) {

    const dataString = await fs.readFile(DATA_FOLDER + '/data.json', 'utf8');
    const computers = JSON.parse(dataString);

    // If there are no PC builds, we delete any existing components so they don't end up orphaned.
    await board.deleteComponents();

    // We keep the generated ids to link each component with its PC build.
    const computerIds = {};
    for (let computer of computers) {
        const result = await board.addComputer(computer);
        computerIds[computer.name] = result.insertedId;
    }

    const componentsString = await fs.readFile(DATA_FOLDER + '/ComponentsData.json', 'utf8');
    for (let { computerName, ...component } of JSON.parse(componentsString)) {
        await board.addComponent({ ...component, computerId: computerIds[computerName] });
    }

    // We copy the images to the uploads folder, creating it if it doesn't exist
    await fs.mkdir(board.UPLOADS_FOLDER, { recursive: true });
    await fs.cp(DATA_FOLDER + '/uploads', board.UPLOADS_FOLDER, { recursive: true });
    console.log('Demo data loaded');
} else {
    console.log('The database already has data: demo data not loaded');
}
