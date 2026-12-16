# Celebra

[Abre Celebra](https://celebra-tau-jet.vercel.app) para preparar una reunión, crear el menú, comparar precios, repartir gastos y descargar invitaciones.

## Puesta en marcha

Con Node.js 22 y Python 3, ejecuta desde la raíz del repositorio

```sh
node build.mjs
python3 -m http.server 8000 --directory public
```

Abre [localhost:8000](http://localhost:8000). El servidor estático usa el catálogo incluido. Para probar también la función de precios con Vercel CLI puedes ejecutar `vercel dev` después de generar los archivos.

## Desarrollo y despliegue

- Edita las vistas, estilos y lógica en `src/`. Ejecuta `node build.mjs` después de modificar el código.
- Vercel utiliza `vercel.json` para generar las páginas en `public/` y servir la función `api/precios.js`.
- El comparador usa catálogos y folletos de cobertura parcial. El buscador puede enviar el nombre del artículo a DIA. Si una tienda no responde, se muestran las referencias disponibles en `prices/rows.json`. Comprueba la vigencia y las unidades antes de comprar.
- La integración opcional de Google Apps Script tiene su propio despliegue. Usa el asistente de acceso con Google para configurar tu copia. Mantén los correos autorizados fuera del repositorio público.

## Historial y privacidad

La aplicación pública comienza vacía y guarda las actividades en el navegador de cada dispositivo. Usa **Guardar copia** e **Importar copia** para trasladarlas entre navegadores o dominios. Una copia editable incluye la compra y el reparto. Para compartir únicamente la invitación, descarga el PNG.
