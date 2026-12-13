# GymLog

App Android personal para registrar el gimnasio con recomendaciones basadas en evidencia científica.
Es negra y azul y usa dos tipografías: Barlow Condensed e Inter.

## Instalar en tu teléfono
1. Abre en tu teléfono la página de **Releases** del repositorio y entra en la versión más reciente de **GymLog**.
2. Descarga `GymLog-1.0.X.apk` y ábrelo.
3. Si Android lo pide, permite "Instalar apps desconocidas" para tu navegador o gestor de archivos.

Las versiones nuevas se instalan encima de la anterior y conservan tus datos, porque todas se firman con la misma clave.

## Qué hace
- **Rutina:** pegas tu rutina en texto libre y la app detecta días, ejercicios, series, repeticiones, RIR/RPE, peso y descanso. Te deja corregir lo que no reconozca.
- **Análisis:** calcula las series semanales por músculo, la frecuencia y si usas ejercicios con mejor evidencia. Cada recomendación cita su estudio.
- **Entrenar:** te muestra la sesión anterior, te sugiere el peso con progresión doble y te avisa cuándo subirlo o bajarlo. Incluye temporizador de descanso con notificación, series de calentamiento, calculadora de discos y récords.
- **Progreso:** calendario de asistencia, rachas, 1RM estimado y gráficas por ejercicio, volumen real de la semana, peso corporal e historial.
- **Ejercicios:** 145 ejercicios en español con técnica, nivel A/B/C y evidencia. A eso se suma una biblioteca ampliada de 743 ejercicios de Free Exercise DB (dominio público, en inglés).
- **Ciencia:** principios con su nivel de evidencia y 40 fuentes revisadas por pares, cada una enlazada a PubMed.
- **Respaldo:** exportas e importas tus datos en un archivo JSON. Todo se guarda solo en tu teléfono, sin cuentas.

## Desarrollo
```bash
npm install
npm test                         # pruebas del lector de rutinas y de la lógica de progresión
npx http-server www              # vista previa en el navegador
node scripts/build-assets.mjs    # regenera imágenes y la biblioteca ampliada
node scripts/build-icons.mjs     # regenera el ícono y la pantalla de inicio
npx cap sync android && cd android && ./gradlew assembleRelease
```
El APK se compila solo con GitHub Actions (`.github/workflows/gymlog-apk.yml`) cada vez que cambia `gym-tracker/`.

La clave de firma `android/app/gymlog.keystore` está en el repositorio a propósito, para que cualquier compilación pueda actualizar la app instalada. Es solo para uso personal; para publicar en una tienda usa una clave propia, mediante las variables de entorno `GYMLOG_KEYSTORE` y `GYMLOG_KEY_PASSWORD`.

Esta app no reemplaza el consejo médico.
