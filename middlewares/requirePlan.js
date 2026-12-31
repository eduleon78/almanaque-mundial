function requirePlan(planesPermitidos = ['pro', 'anual']) {
  const permitidos = new Set(
    (Array.isArray(planesPermitidos) ? planesPermitidos : [planesPermitidos])
      .map((p) => String(p || '').trim().toLowerCase())
      .filter(Boolean)
  );

  return (req, res, next) => {
    const estado = res.locals.usuario || req.session?.usuario || { plan: 'free' };
    const planActual = String(estado.plan || 'free').toLowerCase();
    const estadoSus = String(estado.estadoSuscripcion || 'activo').toLowerCase();
    const activo = estadoSus !== 'vencida' && estadoSus !== 'cancelada';

    if (activo && permitidos.has(planActual)) {
      req.usuarioPlan = estado;
      return next();
    }

    const aceptaJson =
      req.xhr ||
      (!req.originalUrl.includes('/exportar.csv') &&
        Boolean(req.get('Accept')?.includes('application/json')));

    if (aceptaJson) {
      return res.status(403).json({
        error: 'PLAN_REQUERIDO',
        message: 'Esta ruta requiere un pase Pro o Anual activo.',
        planActual,
        planesPermitidos: Array.from(permitidos)
      });
    }

    return res.redirect(
      `/suscripcion?requiere=pro&planActual=${encodeURIComponent(planActual)}`
    );
  };
}

module.exports = { requirePlan };