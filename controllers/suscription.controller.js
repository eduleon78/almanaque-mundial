const fs = require('fs').promises;
const path = require('path');

const USUARIOS_PATH = path.join(__dirname, '..', 'db', 'usuarios.json');

const PLANES = {
  free: {
    id: 'free',
    nombre: 'Edición Gratuita',
    precioMensual: 0,
    moneda: 'USD',
    duracionDias: null,
    incluyeEdicionFisica: false,
    capacidades: {
      fichasBase: true,
      comparadorMax: 2,
      seriesHistoricas: false,
      exportarCsvPdf: false,
      dossiersGeopoliticos: false
    }
  },
  pro: {
    id: 'pro',
    nombre: 'Almanaque Pro',
    precioMensual: 9,
    moneda: 'USD',
    duracionDias: 30,
    incluyeEdicionFisica: false,
    capacidades: {
      fichasBase: true,
      comparadorMax: 4,
      seriesHistoricas: true,
      exportarCsvPdf: true,
      dossiersGeopoliticos: false
    }
  },
  anual: {
    id: 'anual',
    nombre: 'Pase Anual + Editorial',
    precioMensual: 7, // facturado anualmente
    precioAnual: 84,
    moneda: 'USD',
    duracionDias: 365,
    incluyeEdicionFisica: true, // crédito o descuento futuro en Print-on-Demand
    capacidades: {
      fichasBase: true,
      comparadorMax: 10,
      seriesHistoricas: true,
      exportarCsvPdf: true,
      dossiersGeopoliticos: true
    }
  }
};

function normalizarEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

async function leerUsuarios() {
  try {
    const raw = await fs.readFile(USUARIOS_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function guardarUsuarioLocal(registro) {
  const usuarios = await leerUsuarios();
  const idx = usuarios.findIndex((u) => u.email === registro.email);
  if (idx >= 0) {
    usuarios[idx] = { ...usuarios[idx], ...registro };
  } else {
    usuarios.push(registro);
  }
  const tmpPath = `${USUARIOS_PATH}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(usuarios, null, 2), 'utf8');
  await fs.rename(tmpPath, USUARIOS_PATH);
}

function calcularVencimiento(planId) {
  const plan = PLANES[planId];
  if (!plan || !plan.duracionDias) return null;
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + plan.duracionDias);
  return fecha.toISOString();
}

function construirEstadoSesion(sessionUsuario = {}) {
  const planId = PLANES[sessionUsuario.plan] ? sessionUsuario.plan : 'free';
  const vencimiento = sessionUsuario.fechaVencimiento || null;
  const estaVencido = vencimiento ? new Date(vencimiento) <= new Date() : false;

  const planEfectivo = planId !== 'free' && estaVencido ? 'free' : planId;
  const meta = PLANES[planEfectivo];

  return {
    email: sessionUsuario.email || null,
    plan: planEfectivo,
    nombrePlan: meta.nombre,
    estadoSuscripcion:
      planEfectivo === 'free'
        ? estaVencido
          ? 'vencida'
          : 'libre'
        : sessionUsuario.estadoSuscripcion || 'activa',
    fechaVencimiento: planEfectivo === 'free' ? null : vencimiento,
    incluyeEdicionFisica: meta.incluyeEdicionFisica,
    capacidades: meta.capacidades
  };
}

function mostrarSuscripcion(req, res) {
  const estado = construirEstadoSesion(req.session.usuario);
  const quiereJson =
    req.xhr || (req.headers.accept && req.headers.accept.includes('application/json'));

  if (quiereJson) {
    return res.json({ planes: Object.values(PLANES), suscripcion: estado });
  }

  return res.render('suscripcion', {
    titulo: 'Suscripciones — Almanaque Mundial',
    planes: Object.values(PLANES),
    suscripcion: estado,
    mensaje: req.query.msg || null,
    error: req.query.err || null
  });
}

function obtenerEstado(req, res) {
  const estado = construirEstadoSesion(req.session.usuario);
  return res.json({ suscripcion: estado, planes: Object.values(PLANES) });
}

async function activarPlan(req, res, next) {
  try {
    const planSolicitado = String(req.body.plan || '').toLowerCase();
    if (!PLANES[planSolicitado]) {
      return res.status(400).json({
        error: 'PLAN_INVALIDO',
        mensaje: 'El plan seleccionado no existe. Usa free, pro o anual.'
      });
    }

    const email = normalizarEmail(req.body.email || req.session.usuario?.email);
    const esFree = planSolicitado === 'free';
    const fechaVencimiento = esFree ? null : calcularVencimiento(planSolicitado);

    const usuarioSesion = {
      email: email || null,
      plan: planSolicitado,
      estadoSuscripcion: esFree ? 'libre' : 'activa',
      fechaVencimiento,
      actualizadoEn: new Date().toISOString()
    };

    req.session.usuario = usuarioSesion;
    res.locals.usuario = construirEstadoSesion(usuarioSesion);

    if (email) {
      await guardarUsuarioLocal({
        email,
        plan: usuarioSesion.plan,
        estadoSuscripcion: usuarioSesion.estadoSuscripcion,
        fechaVencimiento: usuarioSesion.fechaVencimiento,
        actualizadoEn: usuarioSesion.actualizadoEn
      });
    }

    const quiereJson =
      req.xhr || (req.headers.accept && req.headers.accept.includes('application/json'));

    if (quiereJson) {
      return res.json({
        ok: true,
        mensaje: `Plan ${PLANES[planSolicitado].nombre} activado en sesión.`,
        suscripcion: construirEstadoSesion(usuarioSesion)
      });
    }

    return res.redirect(`/suscripcion?msg=${encodeURIComponent('Plan actualizado')}`);
  } catch (err) {
    return next(err);
  }
}

async function cancelarSuscripcion(req, res, next) {
  try {
    const email = req.session.usuario?.email || null;
    const usuarioSesion = {
      email,
      plan: 'free',
      estadoSuscripcion: 'cancelada',
      fechaVencimiento: null,
      actualizadoEn: new Date().toISOString()
    };

    req.session.usuario = usuarioSesion;
    res.locals.usuario = construirEstadoSesion(usuarioSesion);

    if (email) {
      await guardarUsuarioLocal({
        email,
        plan: 'free',
        estadoSuscripcion: 'cancelada',
        fechaVencimiento: null,
        actualizadoEn: usuarioSesion.actualizadoEn
      });
    }

    const quiereJson =
      req.xhr || (req.headers.accept && req.headers.accept.includes('application/json'));

    if (quiereJson) {
      return res.json({
        ok: true,
        mensaje: 'Suscripción cancelada. Has vuelto a la Edición Gratuita.',
        suscripcion: construirEstadoSesion(usuarioSesion)
      });
    }

    return res.redirect('/suscripcion?msg=Suscripcion%20cancelada');
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  PLANES,
  construirEstadoSesion,
  mostrarSuscripcion,
  obtenerEstado,
  activarPlan,
  cancelarSuscripcion
};