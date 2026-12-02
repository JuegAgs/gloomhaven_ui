const fs = require('fs');
const path = require('path');
const axios = require('axios');
const { XMLParser } = require('fast-xml-parser');

const games = JSON.parse(
    fs.readFileSync('./data/games.json', 'utf8')
);

const parser = new XMLParser();

const imageFolder =
    './assets/games';

if (!fs.existsSync(imageFolder)) {
    fs.mkdirSync(imageFolder, { recursive: true });
}

async function downloadGameImage(game) {

    try {
        const url =
            `https://boardgamegeek.com/xmlapi2/thing?id=${game.bggid}`;
        console.log(
            `Consultando ${game.nombre}`
        );
        const response =
            await axios.get(url);
        const parsed =
            parser.parse(response.data);
        const item =
            parsed.items.item;
        const imageUrl =
            item.image;
        if (!imageUrl) {
            console.log(
                `Sin imagen: ${game.nombre}`
            );
            return;
        }

        const imageResponse =
            await axios({
                url: imageUrl,
                responseType: 'stream'
            });

        const fileName =
            game.nombre
                .toLowerCase()
                .replace(/[^a-z0-9]/gi, '-')
                .replace(/-+/g, '-')
                + '.jpg';

        const filePath =
            path.join(
                imageFolder,
                fileName
            );

        const writer =
            fs.createWriteStream(filePath);

        imageResponse.data.pipe(writer);

        await new Promise(
            (resolve, reject) => {
                writer.on(
                    'finish',
                    resolve
                );
                writer.on(
                    'error',
                    reject
                );
            }
        );

        console.log(
            `✅ Imagen descargada: ${game.nombre}`
        );
    }
    catch(err) {
        console.log(
            `❌ Error: ${game.nombre}`
        );
        console.log(err);
    }
}

async function run() {
    for (const game of games) {
        await downloadGameImage(game);
    }

    console.log(
        'Proceso finalizado'
    );
}

run();