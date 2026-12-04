# Spritmonitor

Cuaderno de consumo para Gladys: consumo, distancia recorrida y combustible comprado, por vehículo.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Spritmonitor** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor y abra su pestaña **Configuración**.

## Configuración

La integración lee su cuenta de [Spritmonitor](https://www.spritmonitor.de) (servicio en la nube, disponible en todo el mundo). Necesita dos valores:

- un **Application-Id**: un token de aplicación que [solicita a Spritmonitor](https://www.spritmonitor.de/en/request_apptoken.html);
- su **token Bearer** personal, desde su cuenta de Spritmonitor.

Ambos se guardan como secretos. El intervalo de actualización es de una hora por defecto. Haga clic en **Probar la conexión**, abra la pestaña Descubrimiento y añada sus vehículos.

## Uso

Cada vehículo se convierte en un dispositivo con tres sensores, con historial: consumo medio (en la unidad de su cuenta de Spritmonitor), distancia recorrida (km) y combustible comprado (L). Los valores cambian cuando registra un repostaje en Spritmonitor.

## Escenas y paneles

- **Disparador** _Repostaje registrado_: se activa cuando crece el total de combustible de un vehículo. Filtro por vehículo; variables: nombre del vehículo, combustible añadido, consumo medio.
- **Acción de escena** _Actualizar datos de Spritmonitor_: vuelve a leer la cuenta; salida: número de vehículos leídos.
- **Widget** _Vehículos_: consumo y distancia de cada vehículo, con botón de actualizar.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abra un issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-spritmonitor/issues).
