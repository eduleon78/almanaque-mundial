(function () {
      "use strict";

      /* ----------------------------------------------------------------------
         1. Base de datos local de ejemplo (10 países de distintos continentes)
         ---------------------------------------------------------------------- */
      const COUNTRIES = [
        {
          iso: "VE",
          bandera: "🇻🇪",
          nombre: "Venezuela",
          nombreOficial: "República Bolivariana de Venezuela",
          region: "América",
          capital: "Caracas",
          poblacion: 28800000,
          poblacionTexto: "28,8 M",
          superficie: 916445,
          idiomas: ["Español"],
          husoHorario: "UTC-4",
          climaDominante: "Tropical",
          sistemaPolitico: "República presidencialista",
          resumen: "País sudamericano con costas en el mar Caribe y el océano Atlántico, conocido por albergar el Salto Ángel, los Andes, los Llanos y una amplia diversidad ecológica.",
          geografia: {
            climas: ["Tropical húmedo", "Sabana", "Alta montaña (páramo)", "Árido costero"],
            biomas: "Selva amazónica, llanos inundables, cordillera andina, tepuyes guayaneses y manglares costeros.",
            notas: "Su relieve varía desde el nivel del mar hasta los casi 5.000 metros en el Pico Bolívar."
          },
          politica: {
            descripcion: "República federal con división en cinco poderes públicos: Ejecutivo, Legislativo, Judicial, Ciudadano y Electoral.",
            division: "23 estados, un Distrito Capital y las Dependencias Federales."
          },
          cultura: {
            festividades: ["Carnavales de El Callao", "Diablos Danzantes de Yare", "Feria de la Chinita"],
            gastronomia: ["Arepa", "Pabellón criollo", "Hallaca", "Cachapa"],
            tradiciones: "Fuerte influencia indígena, africana e hispánica reflejada en el joropo, la música llanera y la artesanía regional."
          }
        },
        {
          iso: "ES",
          bandera: "🇪🇸",
          nombre: "España",
          nombreOficial: "Reino de España",
          region: "Europa",
          capital: "Madrid",
          poblacion: 48600000,
          poblacionTexto: "48,6 M",
          superficie: 505990,
          idiomas: ["Español", "Catalán", "Euskera", "Gallego"],
          husoHorario: "UTC+1",
          climaDominante: "Mediterráneo",
          sistemaPolitico: "Monarquía parlamentaria",
          resumen: "Nación ibérica ubicada entre el mar Mediterráneo y el océano Atlántico, con una marcada diversidad cultural, histórica, lingüística y climática.",
          geografia: {
            climas: ["Mediterráneo", "Oceánico", "Continental", "Semiárido"],
            biomas: "Bosque mediterráneo, dehesas, sistemas montañosos (Pirineos, Sierra Nevada) y ecosistemas insulares.",
            notas: "Incluye los archipiélagos de Baleares y Canarias, además de las ciudades autónomas de Ceuta y Melilla."
          },
          politica: {
            descripcion: "Estado social y democrático de derecho organizado como monarquía parlamentaria bajo la Constitución de 1978.",
            division: "17 comunidades autónomas y 2 ciudades autónomas."
          },
          cultura: {
            festividades: ["La Tomatina", "Las Fallas", "Semana Santa", "San Fermín"],
            gastronomia: ["Paella", "Tortilla de patatas", "Gazpacho", "Jamón ibérico"],
            tradiciones: "Destaca por su patrimonio arquitectónico, la cultura de tapas, el flamenco y las fiestas populares regionales."
          }
        },
        {
          iso: "JP",
          bandera: "🇯🇵",
          nombre: "Japón",
          nombreOficial: "Estado de Japón",
          region: "Asia",
          capital: "Tokio",
          poblacion: 124500000,
          poblacionTexto: "124,5 M",
          superficie: 377975,
          idiomas: ["Japonés"],
          husoHorario: "UTC+9",
          climaDominante: "Templado",
          sistemaPolitico: "Monarquía parlamentaria",
          resumen: "Archipiélago volcánico del este asiático que combina una tradición milenaria profundamente arraigada con una economía tecnológica de vanguardia.",
          geografia: {
            climas: ["Templado húmedo", "Subtropical en el sur", "Subártico en Hokkaido"],
            biomas: "Bosques templados caducifolios, cadenas montañosas volcánicas y costas escarpadas.",
            notas: "Compuesto por cuatro islas principales (Honshu, Hokkaido, Kyushu y Shikoku) y más de 6.800 islas menores."
          },
          politica: {
            descripcion: "Monarquía constitucional con un sistema parlamentario bicameral (la Dieta) donde el emperador actúa como símbolo del Estado.",
            division: "47 prefecturas organizadas en 8 regiones."
          },
          cultura: {
            festividades: ["Hanami (floración del cerezo)", "Obon", "Shogatsu (Año Nuevo)"],
            gastronomia: ["Sushi", "Ramen", "Tempura", "Okonomiyaki"],
            tradiciones: "La ceremonia del té, el ikebana, el respeto por las estaciones y la convivencia entre sintoísmo y budismo."
          }
        },
        {
          iso: "BR",
          bandera: "🇧🇷",
          nombre: "Brasil",
          nombreOficial: "República Federativa de Brasil",
          region: "América",
          capital: "Brasilia",
          poblacion: 216400000,
          poblacionTexto: "216,4 M",
          superficie: 8515767,
          idiomas: ["Portugués"],
          husoHorario: "UTC-3",
          climaDominante: "Tropical",
          sistemaPolitico: "República presidencialista",
          resumen: "El país más extenso y poblado de América Latina, hogar de la mayor parte de la selva amazónica y de una riqueza cultural de alcance global.",
          geografia: {
            climas: ["Ecuatorial amazónico", "Tropical", "Semiárido (Sertão)", "Subtropical en el sur"],
            biomas: "Amazonía, Cerrado, Pantanal, Mata Atlántica, Caatinga y Pampa.",
            notas: "Posee la mayor biodiversidad registrada del planeta y la cuenca fluvial del Amazonas."
          },
          politica: {
            descripcion: "República federal presidencialista integrada por la unión indisoluble de estados, municipios y un distrito federal.",
            division: "26 estados y 1 Distrito Federal (Brasilia)."
          },
          cultura: {
            festividades: ["Carnaval de Río y Salvador", "Festa Junina", "Año Nuevo en Copacabana"],
            gastronomia: ["Feijoada", "Pão de queijo", "Moqueca", "Açaí"],
            tradiciones: "Samba, bossa nova, capoeira y una vibrante mezcla cultural afrobrasileña, indígena y europea."
          }
        },
        {
          iso: "EG",
          bandera: "🇪🇬",
          nombre: "Egipto",
          nombreOficial: "República Árabe de Egipto",
          region: "África",
          capital: "El Cairo",
          poblacion: 112700000,
          poblacionTexto: "112,7 M",
          superficie: 1001450,
          idiomas: ["Árabe"],
          husoHorario: "UTC+2",
          climaDominante: "Árido",
          sistemaPolitico: "República semipresidencialista",
          resumen: "Puente geográfico entre el noreste de África y Medio Oriente, cuna de una de las civilizaciones antiguas más influyentes de la historia humana.",
          geografia: {
            climas: ["Desértico árido", "Mediterráneo en la costa norte"],
            biomas: "Desierto del Sahara, oasis y el fértil valle y delta del río Nilo.",
            notas: "Más del 90% de la población vive concentrada a lo largo del corredor del Nilo."
          },
          politica: {
            descripcion: "República semipresidencialista con un parlamento unicameral (Cámara de Representantes) y un senado consultivo.",
            division: "27 gobernaciones administrativas."
          },
          cultura: {
            festividades: ["Eid al-Fitr", "Eid al-Adha", "Sham El-Nessim"],
            gastronomia: ["Koshari", "Ful medames", "Falafel (Ta'ameya)", "Baklava"],
            tradiciones: "Hospitalidad tradicional, música árabe clásica y la preservación del patrimonio faraónico, copto e islámico."
          }
        },
        {
          iso: "CA",
          bandera: "🇨🇦",
          nombre: "Canadá",
          nombreOficial: "Canadá",
          region: "América",
          capital: "Ottawa",
          poblacion: 40500000,
          poblacionTexto: "40,5 M",
          superficie: 9984670,
          idiomas: ["Inglés", "Francés"],
          husoHorario: "UTC-5",
          climaDominante: "Frío / Continental",
          sistemaPolitico: "Monarquía parlamentaria",
          resumen: "Segundo país más grande del mundo en superficie, reconocido por sus extensos bosques boreales, lagos glaciares y sociedad multicultural.",
          geografia: {
            climas: ["Continental húmedo", "Subártico", "Polar en el extremo norte", "Oceánico en la costa oeste"],
            biomas: "Bosque boreal (taiga), tundra ártica, praderas centrales y montañas Rocosas.",
            notas: "Cuenta con la línea costera más extensa del mundo y millones de lagos de agua dulce."
          },
          politica: {
            descripcion: "Federación con democracia parlamentaria y monarquía constitucional; cuenta con bilingüismo oficial federal.",
            division: "10 provincias y 3 territorios."
          },
          cultura: {
            festividades: ["Día de Canadá", "Carnaval de Quebec", "Acción de Gracias canadiense"],
            gastronomia: ["Poutine", "Jarabe de arce", "Tourtière", "Nanaimo bar"],
            tradiciones: "Fuerte cultura de deportes de invierno (hockey sobre hielo), herencia indígena de las Primeras Naciones e influencia francófona y anglófona."
          }
        },
        {
          iso: "AU",
          bandera: "🇦🇺",
          nombre: "Australia",
          nombreOficial: "Mancomunidad de Australia",
          region: "Oceanía",
          capital: "Canberra",
          poblacion: 26600000,
          poblacionTexto: "26,6 M",
          superficie: 7692024,
          idiomas: ["Inglés"],
          husoHorario: "UTC+10",
          climaDominante: "Árido",
          sistemaPolitico: "Monarquía parlamentaria",
          resumen: "País-continente situado en el hemisferio sur, famoso por su fauna endémica, la Gran Barrera de Coral y vastas zonas desérticas en el interior.",
          geografia: {
            climas: ["Desértico y semiárido", "Tropical en el norte", "Templado en el sureste"],
            biomas: "Outback árido, arrecifes de coral, bosques de eucalipto y selvas tropicales costeras.",
            notas: "La mayoría de sus ciudades principales se concentran en las franjas costeras del este y suroeste."
          },
          politica: {
            descripcion: "Monarquía constitucional federal con sistema parlamentario inspirado en el modelo de Westminster.",
            division: "6 estados y 2 territorios continentales principales."
          },
          cultura: {
            festividades: ["Australia Day", "ANZAC Day", "Festival VIVID de Sídney"],
            gastronomia: ["Meat pie", "Lamington", "Pavlova", "Vegemite"],
            tradiciones: "Cultura aborigen con más de 60.000 años de historia, vida al aire libre, surf y deportes como el críquet y el rugby."
          }
        },
        {
          iso: "IN",
          bandera: "🇮🇳",
          nombre: "India",
          nombreOficial: "República de la India",
          region: "Asia",
          capital: "Nueva Delhi",
          poblacion: 1428600000,
          poblacionTexto: "1.428,6 M",
          superficie: 3287263,
          idiomas: ["Hindi", "Inglés"],
          husoHorario: "UTC+5:30",
          climaDominante: "Tropical",
          sistemaPolitico: "República parlamentaria",
          resumen: "El país más poblado del mundo, un subcontinente de extraordinaria diversidad étnica, religiosa, filosófica, lingüística y geográfica.",
          geografia: {
            climas: ["Tropical monzónico", "Subtropical húmedo", "Árido (desierto de Thar)", "Alpino en el Himalaya"],
            biomas: "Llanuras fluviales del Ganges, cordillera del Himalaya, selvas monzónicas y costas tropicales.",
            notas: "Los vientos monzónicos determinan el ciclo agrícola y climático de gran parte del territorio."
          },
          politica: {
            descripcion: "La democracia parlamentaria más grande del mundo, organizada como república federal con un poder judicial independiente.",
            division: "28 estados y 8 territorios de la unión."
          },
          cultura: {
            festividades: ["Diwali", "Holi", "Navratri", "Pongal"],
            gastronomia: ["Biryani", "Butter chicken", "Masala dosa", "Samosa"],
            tradiciones: "Cuna del yoga, la medicina ayurvédica, el cine de Bollywood y una rica herencia textil y musical clásica."
          }
        },
        {
          iso: "IT",
          bandera: "🇮🇹",
          nombre: "Italia",
          nombreOficial: "República Italiana",
          region: "Europa",
          capital: "Roma",
          poblacion: 58800000,
          poblacionTexto: "58,8 M",
          superficie: 301340,
          idiomas: ["Italiano"],
          husoHorario: "UTC+1",
          climaDominante: "Mediterráneo",
          sistemaPolitico: "República parlamentaria",
          resumen: "Península mediterránea célebre por su legado romano y renacentista, su liderazgo en diseño y moda, y una gastronomía regional incomparable.",
          geografia: {
            climas: ["Mediterráneo costero", "Continental en el norte", "Alpino en los Alpes"],
            biomas: "Colinas mediterráneas, llanura del río Po, cordillera de los Apeninos y zonas volcánicas activas.",
            notas: "Es el país con mayor número de sitios declarados Patrimonio Mundial de la UNESCO."
          },
          politica: {
            descripcion: "República parlamentaria bicameral donde el Presidente de la República ejerce como jefe de Estado y el Primer Ministro dirige el gobierno.",
            division: "20 regiones (5 de ellas con estatuto especial)."
          },
          cultura: {
            festividades: ["Carnaval de Venecia", "Palio de Siena", "Ferragosto"],
            gastronomia: ["Pizza napolitana", "Pasta artesanal", "Risotto", "Gelato"],
            tradiciones: "La cultura del café espresso, la ópera, el arte clásico y las sobremesas familiares en cada región."
          }
        },
        {
          iso: "KE",
          bandera: "🇰🇪",
          nombre: "Kenia",
          nombreOficial: "República de Kenia",
          region: "África",
          capital: "Nairobi",
          poblacion: 55100000,
          poblacionTexto: "55,1 M",
          superficie: 580367,
          idiomas: ["Suajili", "Inglés"],
          husoHorario: "UTC+3",
          climaDominante: "Tropical",
          sistemaPolitico: "República presidencialista",
          resumen: "Referente de África Oriental por sus icónicas reservas de vida silvestre, el Gran Valle del Rift y un ecosistema tecnológico en expansión en Nairobi.",
          geografia: {
            climas: ["Tropical costero", "Templado de altitud", "Árido y semiárido en el norte"],
            biomas: "Sabana africana, tierras altas volcánicas, lagos tectónicos y arrecifes en el océano Índico.",
            notas: "El país es atravesado por la línea del ecuador, pero su altitud modera la temperatura en el centro."
          },
          politica: {
            descripcion: "República democrática presidencialista con descentralización administrativa hacia gobiernos locales.",
            division: "47 condados autónomos."
          },
          cultura: {
            festividades: ["Jamhuri Day", "Festival Cultural de Lamu", "Mashujaa Day"],
            gastronomia: ["Ugali", "Nyama choma", "Sukuma wiki", "Chapati"],
            tradiciones: "Herencia de más de 40 comunidades étnicas (como los masái y kikuyu), cestería, música benga y atletismo de fondo."
          }
        }
      ];

      /* ----------------------------------------------------------------------
         2. Referencias del DOM y Estado
         ---------------------------------------------------------------------- */
      const els = {
        searchInput: document.getElementById("searchInput"),
        regionFilter: document.getElementById("regionFilter"),
        climateFilter: document.getElementById("climateFilter"),
        systemFilter: document.getElementById("systemFilter"),
        clearFiltersBtn: document.getElementById("clearFiltersBtn"),
        countryCount: document.getElementById("countryCount"),
        countriesGrid: document.getElementById("countriesGrid"),

        compareSelectA: document.getElementById("compareSelectA"),
        compareSelectB: document.getElementById("compareSelectB"),
        compareTable: document.getElementById("compareTable"),

        countryModal: document.getElementById("countryModal"),
        closeCountryModal: document.getElementById("closeCountryModal"),
        modalFlag: document.getElementById("modalFlag"),
        modalCountryName: document.getElementById("modalCountryName"),
        modalOfficialName: document.getElementById("modalOfficialName"),
        modalIso: document.getElementById("modalIso"),
        modalRegion: document.getElementById("modalRegion"),
        modalSummary: document.getElementById("modalSummary"),
        modalKpis: document.getElementById("modalKpis"),
        modalTabContent: document.getElementById("modalTabContent"),
        tabBtns: document.querySelectorAll(".tab-btn"),

        subModal: document.getElementById("subModal"),
        openSubModalBtn: document.getElementById("openSubModalBtn"),
        openSubFromBannerBtn: document.getElementById("openSubFromBannerBtn"),
        closeSubModal: document.getElementById("closeSubModal"),
        stayFreeBtn: document.getElementById("stayFreeBtn"),
        demoSubscribeBtn: document.getElementById("demoSubscribeBtn")
      };

      let activeCountry = null;
      let activeTab = "geografia";

      /* ----------------------------------------------------------------------
         3. Helpers
         ---------------------------------------------------------------------- */
      function formatNumber(num) {
        return new Intl.NumberFormat("es-ES").format(num);
      }

      function uniqueValues(key) {
        return [...new Set(COUNTRIES.map((c) => c[key]))].sort((a, b) =>
          a.localeCompare(b, "es")
        );
      }

      function populateSelect(selectEl, values, placeholder) {
        selectEl.innerHTML = `<option value="">${placeholder}</option>`;
        values.forEach((val) => {
          const opt = document.createElement("option");
          opt.value = val;
          opt.textContent = val;
          selectEl.appendChild(opt);
        });
      }

      /* ----------------------------------------------------------------------
         4. Inicialización de Filtros y Comparador
         ---------------------------------------------------------------------- */
      function initFilters() {
        populateSelect(els.regionFilter, uniqueValues("region"), "Todas las regiones");
        populateSelect(els.climateFilter, uniqueValues("climaDominante"), "Todos los climas");
        populateSelect(els.systemFilter, uniqueValues("sistemaPolitico"), "Todos los sistemas");
      }

      function initComparator() {
        const optionsHtml = COUNTRIES.map(
          (c) => `<option value="${c.iso}">${c.bandera} ${c.nombre}</option>`
        ).join("");
        els.compareSelectA.innerHTML = optionsHtml;
        els.compareSelectB.innerHTML = optionsHtml;
        els.compareSelectA.value = "VE";
        els.compareSelectB.value = "ES";
        renderComparison();
      }

      /* ----------------------------------------------------------------------
         5. Renderizado de Tarjetas y Filtrado en Vivo
         ---------------------------------------------------------------------- */
      function getFilteredCountries() {
        const q = els.searchInput.value.trim().toLowerCase();
        const region = els.regionFilter.value;
        const climate = els.climateFilter.value;
        const system = els.systemFilter.value;

        return COUNTRIES.filter((c) => {
          const matchesRegion = !region || c.region === region;
          const matchesClimate = !climate || c.climaDominante === climate;
          const matchesSystem = !system || c.sistemaPolitico === system;

          const haystack = [
            c.nombre,
            c.nombreOficial,
            c.capital,
            c.region,
            c.climaDominante,
            c.sistemaPolitico,
            ...c.idiomas
          ]
            .join(" ")
            .toLowerCase();

          const matchesQuery = !q || haystack.includes(q);
          return matchesRegion && matchesClimate && matchesSystem && matchesQuery;
        });
      }

      function renderCountries() {
        const list = getFilteredCountries();

        els.countryCount.innerHTML = `Mostrando <strong>${list.length}</strong> de <strong>${COUNTRIES.length}</strong> países`;

        if (list.length === 0) {
          els.countriesGrid.innerHTML = `
            <div class="empty-state">
              <h3>Sin coincidencias en el almanaque</h3>
              <p>No se encontraron países con esa combinación de búsqueda y filtros.</p>
              <button class="btn btn-outline" type="button" id="emptyResetBtn">Restablecer filtros</button>
            </div>
          `;
          const resetBtn = document.getElementById("emptyResetBtn");
          if (resetBtn) {
            resetBtn.addEventListener("click", clearAllFilters);
          }
          return;
        }

        els.countriesGrid.innerHTML = list
          .map(
            (c) => `
            <article class="country-card" tabindex="0" role="button" data-iso="${c.iso}" aria-label="Abrir ficha de ${c.nombre}">
              <div>
                <div class="card-top">
                  <div class="card-title-group">
                    <span class="flag-emoji" aria-hidden="true">${c.bandera}</span>
                    <div>
                      <h3>${c.nombre}</h3>
                      <div class="card-capital">Capital: ${c.capital}</div>
                    </div>
                  </div>
                  <span class="badge">${c.region}</span>
                </div>

                <div class="card-meta">
                  <div class="meta-item">
                    <span>Población</span>
                    <strong>${c.poblacionTexto}</strong>
                  </div>
                  <div class="meta-item">
                    <span>Clima principal</span>
                    <strong>${c.climaDominante}</strong>
                  </div>
                  <div class="meta-item" style="grid-column: 1 / -1;">
                    <span>Sistema político</span>
                    <strong>${c.sistemaPolitico}</strong>
                  </div>
                </div>
              </div>

              <div class="card-footer">
                <span class="badge badge-pro">ISO: ${c.iso}</span>
                <span class="card-link">Ver ficha completa →</span>
              </div>
            </article>
          `
          )
          .join("");

        // Eventos para abrir ficha de país con clic o teclado
        els.countriesGrid.querySelectorAll(".country-card").forEach((card) => {
          card.addEventListener("click", () => openCountryModal(card.dataset.iso));
          card.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openCountryModal(card.dataset.iso);
            }
          });
        });
      }

      function clearAllFilters() {
        els.searchInput.value = "";
        els.regionFilter.value = "";
        els.climateFilter.value = "";
        els.systemFilter.value = "";
        renderCountries();
      }

      /* ----------------------------------------------------------------------
         6. Comparador Lado a Lado
         ---------------------------------------------------------------------- */
      function renderComparison() {
        const a = COUNTRIES.find((c) => c.iso === els.compareSelectA.value);
        const b = COUNTRIES.find((c) => c.iso === els.compareSelectB.value);
        if (!a || !b) return;

        els.compareTable.innerHTML = `
          <thead>
            <tr>
              <th>Indicador</th>
              <th>${a.bandera} ${a.nombre}</th>
              <th>${b.bandera} ${b.nombre}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="label-col">Capital</td>
              <td>${a.capital}</td>
              <td>${b.capital}</td>
            </tr>
            <tr>
              <td class="label-col">Población</td>
              <td><strong>${formatNumber(a.poblacion)}</strong> hab.</td>
              <td><strong>${formatNumber(b.poblacion)}</strong> hab.</td>
            </tr>
            <tr>
              <td class="label-col">Superficie</td>
              <td>${formatNumber(a.superficie)} km²</td>
              <td>${formatNumber(b.superficie)} km²</td>
            </tr>
            <tr>
              <td class="label-col">Clima dominante</td>
              <td>${a.climaDominante}</td>
              <td>${b.climaDominante}</td>
            </tr>
            <tr>
              <td class="label-col">Sistema político</td>
              <td>${a.sistemaPolitico}</td>
              <td>${b.sistemaPolitico}</td>
            </tr>
          </tbody>
        `;
      }

      /* ----------------------------------------------------------------------
         7. Modal de Ficha de País y Pestañas Temáticas
         ---------------------------------------------------------------------- */
      function openCountryModal(iso) {
        const country = COUNTRIES.find((c) => c.iso === iso);
        if (!country) return;

        activeCountry = country;
        activeTab = "geografia";

        els.modalFlag.textContent = country.bandera;
        els.modalCountryName.textContent = country.nombre;
        els.modalOfficialName.textContent = country.nombreOficial;
        els.modalIso.textContent = `ISO: ${country.iso}`;
        els.modalRegion.textContent = country.region;
        els.modalSummary.textContent = country.resumen;

        els.modalKpis.innerHTML = `
          <div class="kpi-box"><span>Población</span><strong>${country.poblacionTexto}</strong></div>
          <div class="kpi-box"><span>Superficie</span><strong>${formatNumber(country.superficie)} km²</strong></div>
          <div class="kpi-box"><span>Capital</span><strong>${country.capital}</strong></div>
          <div class="kpi-box"><span>Idioma(s)</span><strong>${country.idiomas.join(", ")}</strong></div>
          <div class="kpi-box"><span>Huso horario</span><strong>${country.husoHorario}</strong></div>
        `;

        updateTabButtons();
        renderActiveTab();

        els.countryModal.classList.add("is-open");
        document.body.style.overflow = "hidden";
      }

      function closeCountryModal() {
        els.countryModal.classList.remove("is-open");
        document.body.style.overflow = "";
      }

      function updateTabButtons() {
        els.tabBtns.forEach((btn) => {
          btn.classList.toggle("active", btn.dataset.tab === activeTab);
        });
      }

      function renderActiveTab() {
        if (!activeCountry) return;
        const c = activeCountry;

        if (activeTab === "geografia") {
          els.modalTabContent.innerHTML = `
            <div class="detail-grid">
              <div class="detail-box">
                <h4>Climas y estaciones</h4>
                <p>${c.geografia.notas}</p>
                <div class="tag-list">
                  ${c.geografia.climas.map((cl) => `<span class="badge">${cl}</span>`).join("")}
                </div>
              </div>
              <div class="detail-box">
                <h4>Biomas y relieve</h4>
                <p>${c.geografia.biomas}</p>
                <p style="margin-top:0.65rem; font-size:0.84rem; color: var(--text-muted);">
                  <strong>Capital nacional:</strong> ${c.capital}
                </p>
              </div>
            </div>
          `;
        } else if (activeTab === "politica") {
          els.modalTabContent.innerHTML = `
            <div class="detail-grid">
              <div class="detail-box">
                <h4>Sistema político</h4>
                <p><strong>${c.sistemaPolitico}</strong></p>
                <p style="margin-top:0.45rem;">${c.politica.descripcion}</p>
              </div>
              <div class="detail-box">
                <h4>División territorial</h4>
                <p>${c.politica.division}</p>
              </div>
            </div>
          `;
        } else if (activeTab === "cultura") {
          els.modalTabContent.innerHTML = `
            <div class="detail-grid">
              <div class="detail-box">
                <h4>Festividades principales</h4>
                <ul>
                  ${c.cultura.festividades.map((f) => `<li>${f}</li>`).join("")}
                </ul>
              </div>
              <div class="detail-box">
                <h4>Gastronomía típica</h4>
                <div class="tag-list">
                  ${c.cultura.gastronomia.map((g) => `<span class="badge">${g}</span>`).join("")}
                </div>
              </div>
              <div class="detail-box" style="grid-column: 1 / -1;">
                <h4>Tradiciones y patrimonio</h4>
                <p>${c.cultura.tradiciones}</p>
              </div>
            </div>
          `;
        } else if (activeTab === "pro") {
          els.modalTabContent.innerHTML = `
            <div class="pro-lock-box">
              <span class="badge badge-pro">🔒 Contenido Exclusivo Suscriptores</span>
              <h4>Dossier Pro de ${c.nombre}</h4>
              <p>
                Desbloquea datos históricos, reportes descargables y análisis comparativos
                avanzados para investigación, estudio o prensa con el Pase Anual.
              </p>
              <div class="pro-features-preview">
                <div class="pro-feat">
                  <strong>Series históricas</strong>
                  Evolución demográfica, urbana y económica de los últimos 30 años.
                </div>
                <div class="pro-feat">
                  <strong>Exportación PDF / CSV</strong>
                  Descarga la ficha completa lista para informes o uso académico.
                </div>
                <div class="pro-feat">
                  <strong>Dossier anual</strong>
                  Resumen geopolítico actualizado e incluido en la futura edición física.
                </div>
              </div>
              <button class="btn btn-gold" type="button" id="unlockFromTabBtn">
                Ver planes del Pase Anual
              </button>
            </div>
          `;
          const unlockBtn = document.getElementById("unlockFromTabBtn");
          if (unlockBtn) {
            unlockBtn.addEventListener("click", () => {
              closeCountryModal();
              openSubModal();
            });
          }
        }
      }

      /* ----------------------------------------------------------------------
         8. Modal de Suscripción
         ---------------------------------------------------------------------- */
      function openSubModal() {
        els.subModal.classList.add("is-open");
        document.body.style.overflow = "hidden";
      }

      function closeSubModal() {
        els.subModal.classList.remove("is-open");
        document.body.style.overflow = "";
      }

      /* ----------------------------------------------------------------------
         9. Eventos Globales
         ---------------------------------------------------------------------- */
      els.searchInput.addEventListener("input", renderCountries);
      els.regionFilter.addEventListener("change", renderCountries);
      els.climateFilter.addEventListener("change", renderCountries);
      els.systemFilter.addEventListener("change", renderCountries);
      els.clearFiltersBtn.addEventListener("click", clearAllFilters);

      els.compareSelectA.addEventListener("change", renderComparison);
      els.compareSelectB.addEventListener("change", renderComparison);

      els.tabBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          activeTab = btn.dataset.tab;
          updateTabButtons();
          renderActiveTab();
        });
      });

      els.closeCountryModal.addEventListener("click", closeCountryModal);
      els.countryModal.addEventListener("click", (e) => {
        if (e.target === els.countryModal) closeCountryModal();
      });

      els.openSubModalBtn.addEventListener("click", openSubModal);
      els.openSubFromBannerBtn.addEventListener("click", openSubModal);
      els.closeSubModal.addEventListener("click", closeSubModal);
      els.stayFreeBtn.addEventListener("click", closeSubModal);
      els.subModal.addEventListener("click", (e) => {
        if (e.target === els.subModal) closeSubModal();
      });

      els.demoSubscribeBtn.addEventListener("click", () => {
        els.demoSubscribeBtn.textContent = "✓ Solicitud registrada (Demo)";
        els.demoSubscribeBtn.disabled = true;
        setTimeout(() => {
          els.demoSubscribeBtn.textContent = "Probar Pase Anual (Demo)";
          els.demoSubscribeBtn.disabled = false;
          closeSubModal();
        }, 1200);
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          closeCountryModal();
          closeSubModal();
        }
      });

      // Arranque inicial
      initFilters();
      initComparator();
      renderCountries();
    })();