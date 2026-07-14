const PDFDocument = require("pdfkit");
const fs = require("fs");


const generateInvoice =
async (purchase) => {


    if (!fs.existsSync("./invoices")) {
        fs.mkdirSync("./invoices");
    }


    const path =
    `./invoices/factura-${purchase.id}.pdf`;


    const doc =
    new PDFDocument({
        margin:50
    });

    


    const stream = fs.createWriteStream(path);

    doc.pipe(stream);


    // ENCABEZADO

    doc
    .fontSize(22)
    .text(
        "GAME STORE",
        {
            align:"center"
        }
    );


    doc.moveDown();


    doc
    .fontSize(14)
    .text(
        "FACTURA DE COMPRA",
        {
            align:"center"
        }
    );


    doc.moveDown();

    const date =
    new Date(
        purchase.purchase_date
    ).toLocaleDateString("es-CO");


    // INFORMACION

    doc.fontSize(12);

    doc.text(
        `Factura Nº: ${purchase.id}`
    );

    doc.text(
        `Cliente: ${purchase.username}`
    );

    doc.text(
        `Correo: ${purchase.email}`
    );

    doc.text(
        `Fecha: ${date}`
    );


    doc.moveDown();


    // PRODUCTOS


    doc.fontSize(14)
       .text("Productos");


    doc.moveDown();


    purchase.items.forEach(item => {


        doc.fontSize(12)
        .text(
        `${item.title} (${item.platform || 'N/A'}) | Cantidad: ${item.quantity} | $${item.subtotal}`
        );


    });



    // TOTAL


    const total =
    purchase.items.reduce(
        (sum,item)=>
        sum + Number(item.subtotal),
        0
    );


    doc.moveDown();


    doc.fontSize(15)
    .text(
        `TOTAL: $${total.toFixed(2)}`
    );


    doc.moveDown();


    doc.fontSize(10)
    .text(
        "Gracias por tu compra",
        {
            align:"center"
        }
    );


    doc.end();

     await new Promise((resolve, reject) => {

        stream.on(
            "finish",
            resolve
        );

        stream.on(
            "error",
            reject
        );

    });


    return path;
};


module.exports = {
    generateInvoice
};