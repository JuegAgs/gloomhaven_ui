const fs = require('fs');

const dashboard =
    fs.readFileSync(
        './JuegAgs_dashboard_ejecutivo_2026.html',
        'utf8'
    );

const jsonMatch =
    dashboard.match(
        /<script type="application\/json" id="source-data">(.*?)<\/script>/s
    );

if (!jsonMatch) {

    console.log(
        'No se encontró source-data'
    );

    process.exit(1);

}

const source =
    JSON.parse(jsonMatch[1]);

function primerNombre(nombre) {

    const alias =
        nombre.match(/\((.*?)\)/);

    if (alias) {

        return alias[1].trim();

    }

    return nombre
        .trim()
        .split(/\s+/)[0];

}

const cumpleanos = {};

for (const session of source.sessions) {

    for (const record of session.records) {

        if (
            !record.birthday_day ||
            !record.birthday_month
        ) continue;

        const key =
            `${String(record.birthday_month).padStart(2,'0')}-${String(record.birthday_day).padStart(2,'0')}`;

        const nombre =
            primerNombre(record.name);

        if (!cumpleanos[key]) {

            cumpleanos[key] = [];

        }

        if (
            !cumpleanos[key]
                .includes(nombre)
        ) {

            cumpleanos[key]
                .push(nombre);

        }

    }

}

const ordenado =
    Object.fromEntries(

        Object.entries(cumpleanos)
            .sort()

    );

fs.writeFileSync(

    './data/cumpleanos.json',

    JSON.stringify(
        ordenado,
        null,
        2
    ),

    'utf8'

);

console.log(
    `Archivo generado con ${Object.keys(ordenado).length} fechas`
);