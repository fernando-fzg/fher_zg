# Hi, I'm Fernando Zela

Sitio personal estático (HTML, CSS y JS, sin compilación) con dos partes:

| Página | Qué contiene | Acceso |
|---|---|---|
| `index.html` | Perfil profesional, proyectos, trayectoria, habilidades, publicaciones y contacto (ES/EN) | Público |
| `privado.html` | Horario, calendario, registro corporal, despensa y menú semanal, buscador de prácticas | Solo tú (Supabase) |

## Estructura

```
index.html            Página pública
privado.html          Panel privado
css/base.css          Colores, tipografía y botones (modo claro/oscuro)
css/public.css        Estilos de la página pública
css/private.css       Estilos del panel
js/content.js         ← TODO el contenido de la página pública (editar aquí)
js/public.js          Renderizado + selector ES/EN
js/supabase-config.js ← URL, clave pública y tu correo
js/app.js             Login, almacenamiento y navegación
js/schedule.js        Horario semanal
js/calendar.js        Calendario de actividades
js/health.js          Registro corporal y metas
js/recipes.js         ← Base de recetas e ingredientes (editable)
js/menu.js            Generador de menú (motor de reglas, sin IA)
js/practicas.js       Buscador de prácticas (ofertas, estados, fechas límite)
supabase/schema.sql   Tabla y reglas de seguridad
supabase/ofertas.sql  Tabla de ofertas y función de ingreso del lector
apps-script/practicas.gs  Lector de alertas de empleo (Google Apps Script)
assets/               Foto, CV y fotos de proyectos
```

## 1. Probar en tu computadora

Abre `privado.html` con doble clic. Mientras Supabase no esté configurado, aparece el botón **Entrar en modo local**: los datos se guardan solo en ese navegador. Este modo solo funciona en tu PC, no en GitHub Pages.

Para la página pública, coloca:
- `assets/foto.jpg`: tu foto, cuadrada y de al menos 800×800 px. Aparece en blanco y negro dentro del círculo amarillo.
  - **Efecto de la referencia** (la persona "sale" del círculo): quítale el fondo a tu foto (por ejemplo con remove.bg o Canva), guárdala como `assets/foto.png`, y en `js/content.js` pon `photo: "assets/foto.png"` y `photoCutout: true`.
- `assets/cv-es.pdf` y `assets/cv-en.pdf`: tu CV en cada idioma.

## 2. Configurar Supabase (gratis)

1. Crea un proyecto en <https://supabase.com>.
2. Abre **SQL Editor**, pega `supabase/schema.sql`, cambia `TU_CORREO@ejemplo.com` por tu correo y presiona **Run**.
3. En **Authentication → Users → Add user → Create new user**, crea tu usuario con ese mismo correo. Así solo existe tu cuenta.
4. En **Authentication → Sign In / Providers**, desactiva **Allow new users to sign up**.
5. En **Authentication → URL Configuration**:
   - *Site URL*: `https://fernando-fzg.github.io/fher_zg/`
   - *Redirect URLs*: agrega `https://fernando-fzg.github.io/fher_zg/**` y, para probar en tu PC, `http://localhost:8770/**`.
6. En **Project Settings → API Keys**, copia la *Project URL* y la *anon public key* en `js/supabase-config.js`, junto con tu correo en `OWNER_EMAIL`.

7. En **SQL Editor**, ejecuta también `supabase/login-requests.sql`. Permite autorizar desde otro dispositivo: pides el enlace en la PC, lo abres en el celular, pulsas **Autorizar el otro dispositivo** y la PC entra sola.

Para entrar, escribes tu correo, te llega un **enlace** y al abrirlo (en ese mismo dispositivo o en otro) la sesión continúa donde lo pediste. La plantilla de correo de Supabase no necesita cambios.

> **Opcional: entrar con código en vez de enlace.** Supabase solo deja editar la plantilla si configuras un SMTP propio (por ejemplo Gmail con una "contraseña de aplicación"). Si lo haces, pon `{{ .Token }}` en la plantilla *Magic Link* y la página aceptará el código de 6 dígitos. Un SMTP propio también aumenta el límite de correos por hora.

> La *anon key* es pública por diseño. La seguridad la dan las reglas RLS: aunque alguien vea el código de la página, sin acceso a tu correo no puede leer ni escribir nada.

## 3. Publicar en GitHub Pages

1. Repositorio: `fernando-fzg/fher_zg` → el sitio queda en <https://fernando-fzg.github.io/fher_zg/>.
2. Sube todos los archivos (menos la carpeta `.claude`). Esta carpeta ya está conectada con Git, así que basta con `git add -A`, `git commit` y `git push`.
   - Al cambiar CSS o JS, actualiza el número `?v=` de los enlaces en `index.html` y `privado.html`; así los navegadores descargan la versión nueva en lugar de la guardada.
3. Ve a **Settings → Pages → Source: Deploy from a branch → main / (root)**.
4. Comprueba que la dirección de tu sitio esté en Supabase → **Authentication → URL Configuration** (paso 5 de la sección anterior).

## 4. Formulario de contacto (opcional)

Crea un formulario gratis en <https://formspree.io> y pega la URL en `formEndpoint`, dentro de `js/content.js`.

## Motor del menú

El menú se genera con reglas, sin depender de ninguna IA:
1. Lo que escribes en la despensa se traduce a ingredientes de la base (con sinónimos: "pechuga" = pollo, "palta" = aguacate, etc.).
2. Se filtran las recetas según cuántos ingredientes faltantes permites.
3. Se eligen 7 desayunos, almuerzos y cenas sin repetir, variando la proteína entre almuerzo y cena.
4. Las porciones se ajustan (×0.75 a ×1.75) a tus calorías objetivo: 25 % desayuno, 40 % almuerzo y 35 % cena.

Para agregar recetas, edita `js/recipes.js`. Si en el futuro conectas una IA, basta con reemplazar `generateWeek()` en `js/menu.js`.

## Buscador de prácticas

La sección **Prácticas** del panel reúne convocatorias de tu carrera y del sector salud que piden carreras afines (electrónica, mecatrónica, eléctrica, industrial, mecánica…). Las ofertas llegan solas desde las **alertas de empleo por correo** de LinkedIn, Computrabajo, Bumeran, Indeed, Laborum y otras plataformas. No se entra a ninguna cuenta ni se copia ningún sitio: un script lee las alertas que ya te llegan.

```
Alertas por correo ──► Apps Script (cada 2 h, en tu Gmail) ──► Supabase `ofertas` ──► privado.html › Prácticas
                        filtra y pone puntaje                   solo tu correo lee/edita
```

### 1. Crear la tabla
1. En Supabase → **SQL Editor**, ejecuta `supabase/ofertas.sql`.
2. En una consulta nueva, ejecuta el bloque **PASO SIGUIENTE** que está al final de ese archivo. Te devuelve un **token**: cópialo, solo se muestra esa vez.

### 2. Crear las alertas de empleo
En cada plataforma, haz una búsqueda y activa la alerta por correo (frecuencia diaria o inmediata). Ejemplos: *practicante ingeniería biomédica*, *practicante equipos médicos*, *practicante ingeniería clínica*, *practicante electrónica hospital*, *practicante mantenimiento clínica*, *practicante profesional ingeniería biomédica*, *ingeniero biomédico junior*, *ingeniero de servicio equipos médicos*. Las alertas deben llegar al Gmail donde instales el lector.

### 3. Instalar el lector (Google Apps Script)
1. Entra a <https://script.google.com> con la cuenta de Gmail que recibe las alertas → **Nuevo proyecto**.
2. Borra el contenido de `Código.gs` y pega todo `apps-script/practicas.gs`. Guarda.
3. **Configuración del proyecto (⚙) → Propiedades del script**, agrega:
   - `SUPABASE_URL`: la misma de `js/supabase-config.js`.
   - `SUPABASE_ANON_KEY`: la misma clave pública de `js/supabase-config.js`.
   - `INGEST_TOKEN`: el token del paso 1.
4. Arriba elige la función `probar` y pulsa **Ejecutar**. Google te pedirá permisos para leer tu Gmail: acéptalos. En el **Registro de ejecución** verás qué ofertas encontró (✔ encaja · ✘ descartada) y por qué.
5. Elige `revisarAlertas` y **Ejecutar** una vez: guarda las ofertas y etiqueta los correos como `Prácticas/procesado`.
6. Elige `instalar` y **Ejecutar**: desde ahora corre sola cada 2 horas. Esto también mantiene activo tu proyecto gratuito de Supabase.

### Ajustar el filtro
Al inicio de `practicas.gs`:
- `REGLAS`: palabras que suman o restan puntos. Una oferta entra si es de tu carrera, o si es del sector salud y pide una carrera afín o un rol técnico (mantenimiento, servicio técnico, calidad, especialista de producto…), y además llega a `puntajeMinimo`.
- `TIPOS`: cómo se clasifica (clínicas, farmacéuticas, equipos médicos, sector público, proyectos).
- `plataformas`: remitentes que se leen. Para agregar una, añade su dominio.

Después de cambiar algo, pega de nuevo el archivo en Apps Script y ejecuta `probar`.

### Interruptor y categorías
- **Búsqueda encendida / apagada** (arriba a la derecha): apágala cuando ya tengas empleo; el lector sigue revisando tu correo pero no guarda ofertas nuevas. Enciéndela cuando tu contrato esté por terminar. Las ofertas que ya tienes se conservan.
- **Tres categorías**, cada una con su propio interruptor:
  - *Practicante preprofesional*: para estudiantes de últimos ciclos.
  - *Practicante profesional*: para egresados y bachilleres (incluye programas trainee).
  - *Ingeniero biomédico*: puestos de ingeniero junior.
  Una categoría apagada no guarda ofertas nuevas y se oculta del panel. Haz clic en el nombre de una categoría para ver solo sus ofertas.
- El lector asigna la categoría según el aviso (`categorizar()` en `practicas.gs`). La configuración se guarda en la tabla `modules` (clave `practicas`) y la función `ingest_ofertas` la respeta.

> Si ejecutaste `supabase/ofertas.sql` antes de este cambio, vuelve a ejecutarlo: agrega la columna `categoria` y actualiza la función. Tus ofertas se conservan.

### En el panel
- El menú muestra cuántas ofertas nuevas no has visto.
- **✓ Ya postulé** saca la oferta de la lista "Por postular"; la encuentras en el filtro **Postuladas**, donde **↺ No he postulado** la devuelve a la lista.
- Cada oferta también tiene un estado: nueva → guardada → postulé → entrevista → descartada. Para que no vuelva a aparecer, márcala como **Descartada** (si la eliminas y vuelve a llegar en una alerta, se agrega otra vez).
- Si pones una **fecha límite**, se crea una actividad "Postular: …" en el calendario.
- **+ Agregar oferta** sirve para convocatorias que encuentres por tu cuenta.