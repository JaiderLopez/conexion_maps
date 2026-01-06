# NetMonitor - Real-Time Latency Map

Una aplicación "Premium" de monitoreo de red geoespacial. Permite visualizar el estado (Online/Offline) y la latencia de servidores remotos en un mapa interactivo.

## 🌟 Concepto

La idea es combinar la visualización geográfica con herramientas de monitoreo de red. En lugar de una lista aburrida de IPs, **NetMonitor** ofrece una experiencia visual donde los operadores pueden ver físicamente dónde están sus puntos de conexión y cuál es su estado de salud en tiempo real.

### Características Clave
- **Mapa Interactivo**: Basado en Leaflet con tiles "Dark Matter" para una estética profesional.
- **Monitoreo en Tiempo Real**: Backend en Node.js que ejecuta pings reales (ICMP) y transmite resultados vía WebSockets.
- **Feedback Visual Inmediato**: Marcadores con bordes de color dinámico (Verde/Rojo) según el estado del servidor.
- **Interfaz Glassmorphism**: UI moderna y limpia construida con React.

## 🚀 Tecnologías

La solución se divide en dos componentes desacoplados para garantizar rendimiento y escalabilidad:

### Frontend (Cliente)
- **React (Vite)**: Framework principal para una UI reactiva y veloz.
- **Leaflet & React-Leaflet**: Librería líder para mapas interactivos open-source.
- **Socket.io-client**: Para recibir actualizaciones de latencia en tiempo real sin recargar la página.
- **CSS Vanilla (Variables)**: Estilos personalizados para lograr un look "Dark Mode" premium sin la sobrecarga de frameworks CSS pesados.

### Backend (Servidor)
- **Node.js & Express**: Servidor ligero y eficiente.
- **Socket.io**: Manejo de comunicación bidireccional en tiempo real.
- **Ping Wrapper**: Utilidad del sistema para ejecutar comandos ICMP nativos y procesar la respuesta.
- **In-Memory State**: Gestión de sesiones y objetivos volátil para máxima velocidad en esta versión demo.

## 🛠️ Instalación y Ejecución

### Prerrequisitos
- Node.js (v18 o superior)
- npm

### 1. Clonar/Preparar
Asegúrate de tener la carpeta del proyecto con los subdirectorios `frontend` y `backend`.

### 2. Backend (Servicio de Ping)
El backend debe ejecutarse primero para gestionar las conexiones.

```bash
cd backend
npm install
node server.js
```
*El servidor iniciará en http://localhost:3001*

### 3. Frontend (Interfaz de Usuario)
En una nueva terminal:

```bash
cd frontend
npm install
npm run dev
```
*La aplicación abrirá en http://localhost:5173* (o el puerto que indique Vite).

## 💡 ¿Por qué esta solución?

### ¿Por qué Node.js y no solo Frontend?
Los navegadores web, por razones de seguridad (Sandbox), **no pueden hacer Pings ICMP reales** ni acceder a sockets TCP arbitrarios. Necesitamos un "agente" (backend) que tenga permisos de sistema operativo para ejecutar el comando `ping`. Node.js es perfecto para esto por su naturaleza asíncrona (Event Loop), permitiendo manejar cientos de pings simultáneos sin bloquearse.

### ¿Por qué React + Leaflet?
Flet (Python) o soluciones "todo en uno" a menudo carecen de la flexibilidad para personalizar eventos de mapa complejos (como clics derechos, popups personalizados HTML/CSS) o integraciones fluidas con WebSockets a 60fps. React permite un control total sobre el DOM y el estado de la aplicación.
