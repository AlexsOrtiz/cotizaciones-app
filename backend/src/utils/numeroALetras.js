const UNIDADES = [
  '', 'UN', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE',
  'DIEZ', 'ONCE', 'DOCE', 'TRECE', 'CATORCE', 'QUINCE', 'DIECISEIS', 'DIECISIETE', 'DIECIOCHO', 'DIECINUEVE',
  'VEINTE', 'VEINTIUN', 'VEINTIDOS', 'VEINTITRES', 'VEINTICUATRO', 'VEINTICINCO', 'VEINTISEIS', 'VEINTISIETE', 'VEINTIOCHO', 'VEINTINUEVE'
];

const DECENAS = [
  '', '', '', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA'
];

const CENTENAS = [
  '', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS', 'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS'
];

function unidades(num) {
  return UNIDADES[num] || '';
}

function decenas(num) {
  if (num < 30) {
    return UNIDADES[num];
  }
  const decena = Math.floor(num / 10);
  const unidad = num % 10;
  if (unidad === 0) {
    return DECENAS[decena];
  }
  return `${DECENAS[decena]} Y ${UNIDADES[unidad]}`;
}

function centenas(num) {
  if (num === 100) {
    return 'CIEN';
  }
  const centena = Math.floor(num / 100);
  const resto = num % 100;
  if (resto === 0) {
    return CENTENAS[centena];
  }
  if (centena === 0) {
    return decenas(resto);
  }
  return `${CENTENAS[centena]} ${decenas(resto)}`;
}

function miles(num) {
  const millar = Math.floor(num / 1000);
  const resto = num % 1000;

  let resultado = '';

  if (millar === 1) {
    resultado = 'MIL';
  } else if (millar > 1) {
    resultado = `${centenas(millar)} MIL`;
  }

  if (resto > 0) {
    resultado += ` ${centenas(resto)}`;
  }

  return resultado.trim();
}

function millones(num) {
  const millon = Math.floor(num / 1000000);
  const resto = num % 1000000;

  let resultado = '';

  if (millon === 1) {
    resultado = 'UN MILLON';
  } else if (millon > 1) {
    resultado = `${miles(millon)} MILLONES`;
  }

  if (resto > 0) {
    if (resto < 1000) {
      resultado += ` ${centenas(resto)}`;
    } else {
      resultado += ` ${miles(resto)}`;
    }
  }

  return resultado.trim();
}

function milesDeMillones(num) {
  const milMillones = Math.floor(num / 1000000000);
  const resto = num % 1000000000;

  let resultado = '';

  if (milMillones === 1) {
    resultado = 'MIL MILLONES';
  } else if (milMillones > 1) {
    resultado = `${centenas(milMillones)} MIL MILLONES`;
  }

  if (resto > 0) {
    if (resto < 1000000) {
      resultado += ` ${miles(resto)}`;
    } else {
      resultado += ` ${millones(resto)}`;
    }
  }

  return resultado.trim();
}

function numeroALetras(numero) {
  if (numero === 0) return 'CERO PESOS (M/C)';
  if (numero < 0) return `MENOS ${numeroALetras(Math.abs(numero))}`;

  const parteEntera = Math.floor(numero);

  let resultado = '';

  if (parteEntera === 0) {
    resultado = 'CERO';
  } else if (parteEntera < 1000) {
    resultado = centenas(parteEntera);
  } else if (parteEntera < 1000000) {
    resultado = miles(parteEntera);
  } else if (parteEntera < 1000000000) {
    resultado = millones(parteEntera);
  } else {
    resultado = milesDeMillones(parteEntera);
  }

  return `${resultado} PESOS (M/C)`.replace(/\s+/g, ' ').trim();
}

function formatearNumero(numero) {
  return new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(numero);
}

module.exports = { numeroALetras, formatearNumero };
