const fs = require('fs');
const csv = require('csv-parser');

const juegos = [];

fs.createReadStream('./data/collection.csv')
  .pipe(csv())
  .on('data', (row) => {
    const nombre = row.objectname?.trim();
    if (!nombre) return;

    const juego = {

    bggid: Number(row.objectid),

    nombre: nombre,

    imagen: null,

    jugadores:
        `${row.minplayers}-${row.maxplayers}`,

    duracion:
        `${row.minplaytime}-${row.maxplaytime} min`,

    anio: Number(row.yearpublished),

    busqueda: nombre.toLowerCase(),

    duenos: [
        "Isa y Juan"
    ],

    disponible: true

};

    juegos.push(juego);

  })

  .on('end', () => {
    juegos.sort((a, b) =>
      a.nombre.localeCompare(b.nombre)
    );

    fs.writeFileSync(
      './data/games.json',
      JSON.stringify(juegos, null, 2),
      'utf8'
    );

    console.log(
      `games.json generado correctamente con ${juegos.length} juegos`
    );

  });