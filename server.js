require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');

const indexRoutes = require('./routes/index.routes.js');
const apiRoutes = require('./routes/api.routes.js');
const suscripcionRoutes = require('./routes/suscription.routes.js');
const { construirEstadoSesion } = require('./controllers/suscription.controller.js');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(
  session({
    name: 'almanaque.sid',
    secret: process.env.SESSION_SECRET || 'dev-secret-cambiar',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 7
    }
  })
);

app.use((req, res, next) => {
  res.locals.usuario = construirEstadoSesion(req.session.usuario);
  next();
});

app.use('/', indexRoutes);
app.use('/api', apiRoutes);
app.use('/suscripcion', suscripcionRoutes);

app.listen(PORT, () => {
  console.log(`Almanaque Mundial activo en http://localhost:${PORT}`);
});