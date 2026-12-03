/**
 * Utilidad de formateo de moneda para el frontend de GameStore.
 * Convierte valores numéricos al formato de pesos colombianos (COP).
 */

/**
 * Formatea una cantidad numérica como moneda colombiana (COP) sin decimales mínimos.
 * @param {number} amount - Monto numérico a formatear.
 * @returns {string} Cadena formateada en formato moneda (ej. "$ 50.000").
 */
export const formatCurrency = (amount) => {

    return new Intl.NumberFormat(
        "es-CO",
        {
            style: "currency",
            currency: "COP",
            minimumFractionDigits: 0
        }
    ).format(amount);

};