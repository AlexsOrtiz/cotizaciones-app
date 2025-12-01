# Sistema de Cotizaciones y Cuentas de Cobro

Aplicación web para gestionar cotizaciones y cuentas de cobro para RUBER ORTIZ.

## Estructura del Proyecto

```
cotizaciones-app/
├── backend/          # API Node.js + Express + PostgreSQL
│   ├── src/
│   │   ├── config/   # Configuración de BD
│   │   ├── models/   # Modelos Sequelize
│   │   ├── routes/   # Rutas de la API
│   │   ├── controllers/
│   │   └── utils/    # Utilidades (número a letras)
│   └── package.json
├── frontend/         # React + Vite
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   └── App.jsx
│   └── package.json
└── README.md
```

## Despliegue

### 1. Backend en Render

#### Opción A: Usando render.yaml (Blueprint)

1. Sube el código a un repositorio de GitHub
2. Ve a [Render Dashboard](https://dashboard.render.com/)
3. Click en "New" > "Blueprint"
4. Conecta tu repositorio
5. Render detectará el `render.yaml` y creará automáticamente:
   - Base de datos PostgreSQL
   - Servicio web para la API

#### Opción B: Configuración manual

1. **Crear base de datos PostgreSQL:**
   - En Render Dashboard, click "New" > "PostgreSQL"
   - Nombre: `cotizaciones-db`
   - Plan: Free
   - Crear y copiar la "Internal Database URL"

2. **Crear Web Service:**
   - Click "New" > "Web Service"
   - Conectar repositorio GitHub
   - Configurar:
     - Name: `cotizaciones-api`
     - Root Directory: `backend`
     - Build Command: `npm install`
     - Start Command: `npm start`
   - Variables de entorno:
     - `NODE_ENV`: `production`
     - `DATABASE_URL`: (pegar URL de la BD)
     - `FRONTEND_URL`: (URL de Vercel, después de desplegar)

3. **Inicializar base de datos:**
   - Una vez desplegado, ve a la pestaña "Shell" del servicio
   - Ejecuta: `npm run db:sync`
   - Esto creará las tablas y cargará las empresas iniciales

### 2. Frontend en Vercel

1. Ve a [Vercel](https://vercel.com/)
2. Click "New Project"
3. Importa tu repositorio de GitHub
4. Configura:
   - Root Directory: `frontend`
   - Framework Preset: Vite
5. Variables de entorno:
   - `VITE_API_URL`: URL de tu backend en Render (ej: `https://cotizaciones-api.onrender.com/api`)
6. Click "Deploy"

### 3. Configuración final

1. Una vez tengas la URL del frontend en Vercel, ve a Render
2. En el servicio del backend, actualiza la variable `FRONTEND_URL` con la URL de Vercel
3. Esto habilita CORS correctamente

## Desarrollo Local

### Backend

```bash
cd backend
cp .env.example .env
# Editar .env con tu DATABASE_URL local
npm install
npm run db:sync  # Primera vez: crea tablas y datos iniciales
npm run dev
```

### Frontend

```bash
cd frontend
cp .env.example .env
# Editar .env si es necesario
npm install
npm run dev
```

El frontend correrá en `http://localhost:5173`
El backend correrá en `http://localhost:3001`

## Funcionalidades

- Crear cotizaciones y cuentas de cobro
- Consecutivo automático por grupo de empresa
- Conversión automática de números a letras
- Búsqueda por número de consecutivo
- Edición de documentos existentes
- Generación y descarga de PDF
- Historial de documentos con filtros

## Empresas Configuradas

### Grupo TECNOQUIMICAS (consecutivo compartido)
- TECNOQUIMICAS S.A. - NIT: 890.300.466-5
- TECNOSUR S.A.S - NIT: 817.000.808-8
- TECNOFAR TQ S.A.S - NIT: 817.003.055-2
- INVERSIONES TQ S.A.S - NIT: 900.220.408-1
- TQ BRANDS SA - NIT: 901.602.798-0
- TECNOCENDIS SAS - NIT: 901.633.262-8

### Otras empresas (consecutivo independiente)
- ODECOPACK SAS - NIT: 800176169-3
- COLEGIO BILINGUE CAMPESTRE COLOMBO BRITANICO - NIT: 900.048.893-2
- INDUGRAFICAS S.A.S - NIT: 890.304.375-1
- COLDESIVOS S.A.S - NIT: 890.302.608-3
- ADHESIVOS INTERNACIONALES S.A.S. - NIT: 805.003.416-4
- ARPACK S.A.S - NIT: 817.000.793-6
- CONSTRUCTORA INVERTEQ S.A.S. - NIT: 900.616.294-8
