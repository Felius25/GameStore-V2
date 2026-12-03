/**
 * Servicio de generación de facturas en PDF (`facture.service`).
 * Construye facturas de venta en formato A4 con PDFKit, incluyendo logotipo (imagen o fallback vectorial),
 * datos del cliente y transacción, tabla paginada de productos con claves digitales,
 * código QR de acceso directo a las claves, resumen de totales y marca de agua/pie de página global.
 */
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");
const QRCode = require("qrcode");

/**
 * Formatea valores numéricos en formato de moneda colombiana (COP)
 */
const formatCurrency = (amount) => {
    return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount || 0);
};

/**
 * Formatea la fecha y hora de compra
 */
const formatDate = (dateString) => {
    try {
        const date = dateString ? new Date(dateString) : new Date();
        return new Intl.DateTimeFormat("es-CO", {
            year: "numeric",
            month: "short",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        }).format(date);
    } catch {
        return new Date().toLocaleDateString("es-CO");
    }
};

/**
 * Dibuja el logo gamer moderno utilizando primitivas vectoriales de PDFKit
 */
const drawGameStoreLogo = (doc, x, y) => {
    doc.save();

    // Fondo del logo con esquinas redondeadas y gradiente visual
    doc.roundedRect(x, y, 44, 44, 10).fill("#4F46E5");

    // Cuerpo principal del control gamer (blanco)
    doc.roundedRect(x + 7, y + 13, 30, 19, 5).fill("#FFFFFF");

    // D-Pad / Cruceta direccional (gris oscuro)
    doc.rect(x + 12, y + 19, 7, 3).fill("#1E293B");
    doc.rect(x + 14, y + 17, 3, 7).fill("#1E293B");

    // Botones de acción estilizados
    doc.circle(x + 28, y + 19, 1.3).fill("#EF4444"); // Rojo
    doc.circle(x + 32, y + 22, 1.3).fill("#3B82F6"); // Azul
    doc.circle(x + 28, y + 25, 1.3).fill("#10B981"); // Verde
    doc.circle(x + 25, y + 22, 1.3).fill("#F59E0B"); // Amarillo

    // Grips ergonómicos inferiores
    doc.circle(x + 11, y + 30, 2.2).fill("#4338CA");
    doc.circle(x + 33, y + 30, 2.2).fill("#4338CA");

    doc.restore();
};

/**
 * Dibuja la cabecera de la tabla de productos
 */
const drawTableHeader = (doc, y) => {
    doc.save();
    doc.roundedRect(40, y, 515, 24, 4).fill("#1E293B");

    doc.font("Helvetica-Bold")
       .fontSize(8.5)
       .fillColor("#FFFFFF");

    doc.text("PRODUCTO / ARTÍCULO", 52, y + 7, { width: 210 });
    doc.text("PLATAFORMA", 265, y + 7, { width: 90, align: "center" });
    doc.text("CANT.", 360, y + 7, { width: 35, align: "center" });
    doc.text("UNITARIO", 400, y + 7, { width: 70, align: "right" });
    doc.text("SUBTOTAL", 475, y + 7, { width: 70, align: "right" });
    doc.restore();
};

/**
 * Genera una factura estética en formato PDF para una compra
 * @param {Object} purchase - Objeto con datos de la compra (id, username, email, purchase_date, items)
 * @returns {Promise<string>} Ruta del archivo PDF generado
 */
const generateInvoice = async (purchase) => {
    const invoicesDir = path.resolve("./invoices");
    if (!fs.existsSync(invoicesDir)) {
        fs.mkdirSync(invoicesDir, { recursive: true });
    }

    const filePath = path.join(invoicesDir, `factura-${purchase.id}.pdf`);

    // Crear documento A4 con bufferPages para numeración y estilos de página
    const doc = new PDFDocument({
        size: "A4",
        margin: 40,
        bufferPages: true
    });

    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // Paleta de diseño
    const colors = {
        primary: "#4F46E5",
        primaryDark: "#3730A3",
        textMain: "#0F172A",
        textMuted: "#64748B",
        textLight: "#94A3B8",
        bgLight: "#F8FAFC",
        border: "#E2E8F0",
        badgeBg: "#DCFCE7",
        badgeText: "#15803D"
    };

    // ==========================================
    // 1. ENCABEZADO Y MARCA
    // ==========================================
    const logoPath = path.join(__dirname, "../assets/Logo.png");
    if (fs.existsSync(logoPath)) {
        doc.image(logoPath, 40, 24, { width: 180 });
        doc.font("Helvetica")
           .fontSize(8)
           .fillColor(colors.textMuted)
           .text("NIT: 901.834.120-7 • soporte@gamestore.com", 40, 70)
           .text("Bogotá, Colombia • https://gamestore-v2.vercel.app/", 40, 82);
    } else {
        drawGameStoreLogo(doc, 40, 32);
        doc.font("Helvetica-Bold")
           .fontSize(22)
           .fillColor(colors.textMain)
           .text("GAME STORE", 94, 32);
        doc.font("Helvetica")
           .fontSize(8.5)
           .fillColor(colors.textMuted)
           .text("Tu tienda de videojuegos y contenido digital", 94, 56)
           .text("NIT: 901.834.120-7 • soporte@gamestore.com", 94, 68)
           .text("Bogotá, Colombia • https://gamestore.com", 94, 79);
    }

    // Información de la factura (lado derecho)
    const formattedInvoiceNo = `#FAC-${String(purchase.id).padStart(6, "0")}`;
    const purchaseDate = formatDate(purchase.purchase_date);

    doc.font("Helvetica-Bold")
       .fontSize(16)
       .fillColor(colors.primary)
       .text("FACTURA DE VENTA", 350, 32, { width: 205, align: "right" });

    doc.font("Helvetica-Bold")
       .fontSize(10.5)
       .fillColor(colors.textMain)
       .text(`Nº: ${formattedInvoiceNo}`, 350, 52, { width: 205, align: "right" });

    doc.font("Helvetica")
       .fontSize(8.5)
       .fillColor(colors.textMuted)
       .text(`Fecha: ${purchaseDate}`, 350, 68, { width: 205, align: "right" });

    // Badge de estado "PAGADA"
    doc.save();
    doc.roundedRect(465, 84, 90, 18, 9).fill(colors.badgeBg);
    doc.font("Helvetica-Bold")
       .fontSize(8)
       .fillColor(colors.badgeText)
       .text("PAGADA", 465, 88, { width: 90, align: "center" });
    doc.restore();

    // Línea divisoria
    doc.moveTo(40, 110)
       .lineTo(555, 110)
       .strokeColor(colors.border)
       .lineWidth(1)
       .stroke();

    // ==========================================
    // 2. TARJETAS DE DATOS (CLIENTE Y TRANSACCIÓN)
    // ==========================================
    const cardY = 122;
    const cardHeight = 72;
    const cardWidth = 250;

    // Tarjeta del Cliente
    doc.save();
    doc.roundedRect(40, cardY, cardWidth, cardHeight, 6)
       .fillColor(colors.bgLight)
       .strokeColor(colors.border)
       .lineWidth(1)
       .fillAndStroke();

    doc.font("Helvetica-Bold")
       .fontSize(7.5)
       .fillColor(colors.primary)
       .text("FACTURADO A", 52, cardY + 10);

    doc.font("Helvetica-Bold")
       .fontSize(10.5)
       .fillColor(colors.textMain)
       .text(purchase.username || "Cliente GameStore", 52, cardY + 23, { width: 226, ellipsis: true });

    doc.font("Helvetica")
       .fontSize(8.5)
       .fillColor(colors.textMuted)
       .text(`Correo: ${purchase.email || "No registrado"}`, 52, cardY + 39, { width: 226, ellipsis: true })
       .text("Entrega: Activación y Códigos Digitales", 52, cardY + 52);
    doc.restore();

    // Tarjeta de la Transacción
    doc.save();
    doc.roundedRect(305, cardY, cardWidth, cardHeight, 6)
       .fillColor(colors.bgLight)
       .strokeColor(colors.border)
       .lineWidth(1)
       .fillAndStroke();

    doc.font("Helvetica-Bold")
       .fontSize(7.5)
       .fillColor(colors.primary)
       .text("DETALLES DEL PAGO", 317, cardY + 10);

    doc.font("Helvetica-Bold")
       .fontSize(9.5)
       .fillColor(colors.textMain)
       .text("Transacción Digital Aprobada", 317, cardY + 23);

    doc.font("Helvetica")
       .fontSize(8.5)
       .fillColor(colors.textMuted)
       .text(`Orden: #ORD-${purchase.id}-${Date.now().toString().slice(-4)}`, 317, cardY + 39)
       .text("Moneda: Pesos Colombianos (COP)", 317, cardY + 52);
    doc.restore();

    // ==========================================
    // 3. TABLA DE PRODUCTOS
    // ==========================================
    let currentY = 210;
    const tableHeaderHeight = 24;

    drawTableHeader(doc, currentY);
    currentY += tableHeaderHeight;

    const items = purchase.items || [];
    let calculatedTotal = 0;

    items.forEach((item, index) => {
        const itemSubtotal = Number(item.subtotal || item.unit_price * item.quantity || 0);
        calculatedTotal += itemSubtotal;

        const hasKey = Boolean(item.digitalKey);
        const rowHeight = hasKey ? 36 : 28;

        // Si se acerca al final de la página, agregar nueva página con encabezado de tabla
        if (currentY + rowHeight > 700) {
            doc.addPage();
            currentY = 40;
            drawTableHeader(doc, currentY);
            currentY += tableHeaderHeight;
        }

        const isEven = index % 2 === 0;

        doc.save();
        // Fondo de fila alternada
        doc.rect(40, currentY, 515, rowHeight)
           .fill(isEven ? "#FFFFFF" : colors.bgLight);

        // Borde inferior sutil
        doc.moveTo(40, currentY + rowHeight)
           .lineTo(555, currentY + rowHeight)
           .strokeColor("#F1F5F9")
           .lineWidth(1)
           .stroke();

        // Título del juego
        const titleY = hasKey ? currentY + 6 : currentY + 9;
        doc.font("Helvetica-Bold")
           .fontSize(9)
           .fillColor(colors.textMain)
           .text(item.title || "Juego Digital", 52, titleY, { width: 210, ellipsis: true });

        // Si tiene clave digital, mostrarla bajo el título
        if (hasKey) {
            doc.font("Courier-Bold")
               .fontSize(7.5)
               .fillColor("#4F46E5")
               .text(`KEY: ${item.digitalKey}`, 52, currentY + 20, { width: 210, ellipsis: true });
        }

        // Plataforma
        const platformText = item.platform || "Digital";
        doc.font("Helvetica")
           .fontSize(8)
           .fillColor("#475569")
           .text(platformText, 265, currentY + 10, { width: 90, align: "center", ellipsis: true });

        // Cantidad
        doc.font("Helvetica")
           .fontSize(9)
           .fillColor(colors.textMain)
           .text(String(item.quantity || 1), 360, currentY + 9, { width: 35, align: "center" });

        // Precio Unitario
        doc.font("Helvetica")
           .fontSize(8.5)
           .fillColor(colors.textMuted)
           .text(formatCurrency(item.unit_price), 400, currentY + 9, { width: 70, align: "right" });

        // Subtotal
        doc.font("Helvetica-Bold")
           .fontSize(9)
           .fillColor(colors.textMain)
           .text(formatCurrency(itemSubtotal), 475, currentY + 9, { width: 70, align: "right" });

        doc.restore();
        currentY += rowHeight;
    });

    // ==========================================
    // 4. CÓDIGO QR Y RESUMEN DE TOTALES
    // ==========================================
    // Si no queda espacio suficiente para el bloque de resumen, pasar a la siguiente página
    if (currentY + 115 > 725) {
        doc.addPage();
        currentY = 40;
    }

    const summaryY = Math.max(currentY + 16, currentY < 320 ? 430 : currentY + 16);

    // Generar Código QR que apunta directamente a las claves en la orden del cliente
    try {
        // Normaliza la URL del frontend (incluyendo migración heredada v1 -> v2) antes de generar el QR
        let rawFrontendUrl = process.env.FRONTEND_URL || (process.env.NODE_ENV === "production" ? "https://gamestore-v2.vercel.app" : "http://localhost:5173");
        if (rawFrontendUrl.includes("game-store-v1")) {
            rawFrontendUrl = rawFrontendUrl.replace("game-store-v1", "gamestore-v2");
        }
        const frontendUrl = rawFrontendUrl.replace(/\/+$/, "");
        const qrPayload = `${frontendUrl}/purchases/${purchase.id}?qr=1`;
        const qrBuffer = await QRCode.toBuffer(qrPayload, {
            width: 160,
            margin: 1,
            color: {
                dark: "#0F172A",
                light: "#FFFFFF"
            }
        });

        // Contenedor del QR
        doc.save();
        doc.roundedRect(40, summaryY, 260, 96, 6)
           .fillColor(colors.bgLight)
           .strokeColor(colors.border)
           .lineWidth(1)
           .fillAndStroke();

        // Código QR
        doc.image(qrBuffer, 50, summaryY + 10, { width: 76, height: 76 });

        // Texto informativo del QR
        doc.font("Helvetica-Bold")
           .fontSize(8.5)
           .fillColor(colors.textMain)
           .text("Tus Claves Digitales", 136, summaryY + 14);

        doc.font("Helvetica")
           .fontSize(7.5)
           .fillColor(colors.textMuted)
           .text(
               "Escanea este código QR con tu móvil para ver, revelar y canjear tus claves de activación en GameStore.",
               136,
               summaryY + 28,
               { width: 154, lineGap: 1.5 }
           );

        doc.font("Helvetica-Bold")
           .fontSize(7)
           .fillColor(colors.primary)
           .text("✓ Ver claves de activación", 136, summaryY + 74);

        doc.restore();
    } catch (qrErr) {
        console.warn("No se pudo generar el código QR:", qrErr.message);
    }

    // Caja de Totales (Lado Derecho)
    const totalsX = 315;
    const totalsWidth = 240;
    const totalsHeight = 96;

    doc.save();
    doc.roundedRect(totalsX, summaryY, totalsWidth, totalsHeight, 6)
       .fillColor(colors.bgLight)
       .strokeColor(colors.border)
       .lineWidth(1)
       .fillAndStroke();

    // Subtotal
    doc.font("Helvetica")
       .fontSize(8.5)
       .fillColor(colors.textMuted)
       .text("Subtotal:", totalsX + 14, summaryY + 12);

    doc.font("Helvetica")
       .fontSize(8.5)
       .fillColor(colors.textMain)
       .text(formatCurrency(calculatedTotal), totalsX + 115, summaryY + 12, { width: 110, align: "right" });

    // IVA
    doc.font("Helvetica")
       .fontSize(8.5)
       .fillColor(colors.textMuted)
       .text("IVA (19% Incluido):", totalsX + 14, summaryY + 27);

    doc.font("Helvetica")
       .fontSize(8.5)
       .fillColor(colors.textMuted)
       .text("$ 0", totalsX + 115, summaryY + 27, { width: 110, align: "right" });

    // Descuento
    doc.font("Helvetica")
       .fontSize(8.5)
       .fillColor(colors.textMuted)
       .text("Descuento especial:", totalsX + 14, summaryY + 42);

    doc.font("Helvetica")
       .fontSize(8.5)
       .fillColor("#16A34A")
       .text("-$ 0", totalsX + 115, summaryY + 42, { width: 110, align: "right" });

    // Barra destacada de TOTAL
    doc.roundedRect(totalsX + 1, summaryY + 59, totalsWidth - 2, 36, 5)
       .fill(colors.primary);

    doc.font("Helvetica-Bold")
       .fontSize(9.5)
       .fillColor("#FFFFFF")
       .text("TOTAL PAGADO:", totalsX + 14, summaryY + 72);

    doc.font("Helvetica-Bold")
       .fontSize(12)
       .fillColor("#FFFFFF")
       .text(formatCurrency(calculatedTotal), totalsX + 110, summaryY + 70, { width: 116, align: "right" });

    doc.restore();

    // ==========================================
    // 5. DECORACIONES GLOBALES Y PIE DE PÁGINA
    // ==========================================
    // Recorre todas las páginas almacenadas en memoria (bufferPages) para estampar marca de agua y pie uniforme
    const range = doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i++) {
        doc.switchToPage(i);

        // Marca de agua sutil en el centro de la página
        const watermarkPath = path.join(__dirname, "../assets/Favicon.png");
        if (fs.existsSync(watermarkPath)) {
            doc.save();
            doc.opacity(0.035);
            doc.image(watermarkPath, 172.64, 275, { width: 250 });
            doc.restore();
        }

        // Barra superior decorativa
        doc.rect(0, 0, 595.28, 6).fill(colors.primary);

        // Barra inferior decorativa
        doc.rect(0, 836, 595.28, 6).fill(colors.primaryDark);

        const footerY = 750;

        // Línea divisoria del pie
        doc.moveTo(40, footerY)
           .lineTo(555, footerY)
           .strokeColor(colors.border)
           .lineWidth(1)
           .stroke();

        doc.font("Helvetica-Bold")
           .fontSize(8.5)
           .fillColor(colors.textMain)
           .text("¡Gracias por tu compra en GameStore! Que disfrutes tu aventura gamer.", 40, footerY + 12, {
               width: 515,
               align: "center"
           });

        doc.font("Helvetica")
           .fontSize(7.5)
           .fillColor(colors.textMuted)
           .text(
               "Licencias digitales intransferibles y de entrega inmediata. Para soporte o aclaraciones escribe a ayuda@gamestore.com",
               40,
               footerY + 26,
               { width: 515, align: "center" }
           );

        // Indicador de página (si hay más de 1)
        if (range.count > 1) {
            doc.font("Helvetica")
               .fontSize(7.5)
               .fillColor(colors.textLight)
               .text(`Página ${i + 1} de ${range.count}`, 40, footerY + 40, {
                   width: 515,
                   align: "center"
               });
        }
    }

    // Finaliza el PDF y espera a que el stream termine de volcar el archivo en disco antes de devolver la ruta
    doc.end();

    await new Promise((resolve, reject) => {
        stream.on("finish", resolve);
        stream.on("error", reject);
    });

    return filePath;
};

module.exports = {
    generateInvoice
};