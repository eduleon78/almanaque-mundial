# Almanaque Mundial

Plataforma web modular construida con **Node.js, Express y Pug** que compila fichas de países (geografía, clima, cultura, sistemas políticos y demografía) bajo un modelo **freemium** con comparador dinámico, series históricas y exportación CSV protegida por plan.

## Características principales

- **Catálogo con filtros combinados:** búsqueda por texto, región, clima y sistema político sincronizada con `db/catalogos.json`.
- **Renderizado híbrido SSR + CSR:** vistas iniciales generadas con Pug y actualización dinámica en cliente (`public/js/ui.js`) con banderas vía `flagcdn` y fallback automático a código ISO2.
- **Comparador de países:** comparación lado a lado con límite configurable según el plan del usuario (`free` vs `pro`/`anual`).
- **Modelo freemium protegido en backend:** middleware `requirePlan` que resguarda el acceso a las series históricas y a la descarga de archivos CSV.
- **Exportación CSV segura:** generación con BOM UTF-8 (`\uFEFF`) para compatibilidad con Excel y neutralización de inyección de fórmulas.

## Stack tecnológico

- **Backend:** Node.js, Express, `express-session`
- **Vistas:** Pug (SSR)
- **Frontend:** Vanilla JavaScript (ES Modules), HTML5, CSS3
- **Datos:** Archivos JSON locales (`db/paises.json` y `db/catalogos.json`)
- **Control de versiones:** Git y GitHub

## Estructura del proyecto

```text
almanaque-mundial/
├── controllers/
│   ├── almanaque.controller.js      # Controladores de vistas y exportación CSV
│   └── suscription.controller.js    # Gestión de planes y estado de sesión
├── db/
│   ├── catalogos.json               # Catálogos para filtros (regiones, climas, etc.)
│   └── paises.json                  # Base de datos de países y series históricas
├── middlewares/
│   └── requirePlan.js               # Protección de rutas para planes Pro/Anual
├── public/
│   ├── css/                         # Estilos de la aplicación
│   └── js/                          # Lógica cliente (ui.js, main.js, subscription.js)
├── routes/
│   ├── api.routes.js                # Endpoints REST (/api/paises, histórico, CSV)
│   └── index.routes.js              # Rutas de vistas SSR
├── services/
│   └── paises.services.js           # Lectura, búsqueda y filtrado por plan
├── views/                           # Plantillas Pug (inicio, país, suscripción, layouts)
├── .gitignore
├── package.json
└── server.js                        # Punto de entrada de Express
