import fs from 'node:fs/promises';
import * as board from './board.js';

const DATA_FOLDER = './data';

await fs.mkdir(board.UPLOADS_FOLDER, { recursive: true });

const dataString = await fs.readFile(DATA_FOLDER + '/data.json', 'utf8');
const computers = JSON.parse(dataString);

// Copy tracked demo images into the ignored uploads folder so they can be served by the web server, and all user can see the demo data images.
for (const computer of computers) {
    if (computer.imageFilename) {
        const destination = board.UPLOADS_FOLDER + '/' + computer.imageFilename;
        try {
            await fs.copyFile(
                board.DATA_UPLOADS_FOLDER + '/' + computer.imageFilename,
                destination
            );
        } catch (error) {
            if (error.code !== 'ENOENT') {
                throw error;
            }
            await fs.copyFile('./public/images/' + computer.imageFilename, destination);
        }
    }
}

// We only load the demo data if the database is empty, to avoid overwriting existing data.
const existingComputers = await board.countComputers();

if (existingComputers === 0) {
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

    console.log('Demo data loaded');
} else {
    console.log('The database already has data: demo data not loaded');
}
