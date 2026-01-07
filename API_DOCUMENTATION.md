# API Documentation - Chilsmart Food MVP

## Autenticación

### POST /api/auth/login
Iniciar sesión
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### POST /api/auth/register
Registrar nuevo usuario (solo para setup inicial)

---

## Productos

### GET /api/products
Obtener todos los productos (público)
- Query params: `category_id`, `is_active`, `search`

### GET /api/products/:id
Obtener producto por ID

### GET /api/products/price/event?productId=xxx&eventId=xxx
Obtener precio de producto para un evento

### POST /api/products (Admin)
Crear producto
```json
{
  "name": "Pizza Margarita",
  "category_id": "uuid",
  "base_price": 15.50,
  "is_active": true,
  "modifiers": [
    { "name": "Extra queso", "extra_price": 2.00 }
  ]
}
```

### PUT /api/products/:id (Admin)
Actualizar producto

### DELETE /api/products/:id (Admin)
Desactivar producto

### Categorías

#### GET /api/products/categories/all
Obtener todas las categorías

#### POST /api/products/categories (Admin)
Crear categoría

#### PUT /api/products/categories/:id (Admin)
Actualizar categoría

#### DELETE /api/products/categories/:id (Admin)
Desactivar categoría

---

## Combos

### GET /api/combos
Obtener todos los combos (público)

### GET /api/combos/:id
Obtener combo por ID

### POST /api/combos (Admin)
Crear combo
```json
{
  "name": "Combo Familiar",
  "price": 45.00,
  "is_active": true,
  "items": [
    { "product_id": "uuid", "quantity": 2 },
    { "product_id": "uuid", "quantity": 2 }
  ]
}
```

### PUT /api/combos/:id (Admin)
Actualizar combo

### DELETE /api/combos/:id (Admin)
Desactivar combo

---

## Clientes

### GET /api/customers
Obtener todos los clientes
- Query params: `search`

### GET /api/customers/:id
Obtener cliente por ID

### POST /api/customers
Crear cliente
```json
{
  "name": "Juan Pérez",
  "phone": "+56912345678"
}
```

### PUT /api/customers/:id
Actualizar cliente

---

## Eventos

### GET /api/events
Obtener todos los eventos
- Query params: `date_from`, `date_to`

### GET /api/events/:id
Obtener evento por ID

### GET /api/events/:id/stats
Obtener estadísticas del evento

### POST /api/events
Crear evento
```json
{
  "name": "Fiesta de Cumpleaños",
  "date": "2024-12-25",
  "location": "Salón Principal",
  "manager": "María González"
}
```

### PUT /api/events/:id
Actualizar evento

### DELETE /api/events/:id
Eliminar evento

---

## Caja (Cash Sessions)

### GET /api/cash-sessions/open
Obtener sesión abierta del usuario actual

### GET /api/cash-sessions
Obtener todas las sesiones
- Query params: `user_id`, `status`, `date_from`

### GET /api/cash-sessions/:id
Obtener sesión por ID

### POST /api/cash-sessions/open
Abrir sesión de caja
```json
{
  "opening_amount": 100.00
}
```

### POST /api/cash-sessions/:id/close
Cerrar sesión de caja
```json
{
  "closing_amount": 500.00
}
```

---

## Punto de Venta (POS)

### GET /api/pos/today
Obtener ventas del día actual

### GET /api/pos/:id
Obtener venta por ID

### GET /api/pos/:id/kitchen-ticket
Obtener comanda de cocina (texto)

### POST /api/pos
Crear venta
```json
{
  "event_id": "uuid",
  "customer": {
    "id": "uuid" // o crear nuevo: { "name": "Cliente", "phone": "123" }
  },
  "items": [
    {
      "product_id": "uuid",
      "quantity": 2,
      "notes": "Sin cebolla"
    },
    {
      "combo_id": "uuid",
      "quantity": 1
    }
  ],
  "discount_amount": 5.00, // o discount_percent: 10
  "payments": [
    { "method": "cash", "amount": 50.00 },
    { "method": "transfer", "amount": 20.00 }
  ],
  "notes": "Notas generales del pedido"
}
```

### POST /api/pos/:id/cancel
Cancelar venta

---

## Reportes (Admin)

### GET /api/reports/sales-by-day?dateFrom=2024-01-01&dateTo=2024-01-31
Ventas por día

### GET /api/reports/sales-by-event?eventId=uuid
Ventas por evento

### GET /api/reports/sales-by-product?dateFrom=2024-01-01&dateTo=2024-01-31&eventId=uuid
Ventas por producto

### GET /api/reports/payments-by-method?dateFrom=2024-01-01&dateTo=2024-01-31&eventId=uuid
Métodos de pago

### GET /api/reports/average-ticket?dateFrom=2024-01-01&dateTo=2024-01-31&eventId=uuid
Ticket promedio

### GET /api/reports/general?dateFrom=2024-01-01&dateTo=2024-01-31&eventId=uuid
Reporte general

### GET /api/reports/export?dateFrom=2024-01-01&dateTo=2024-01-31&eventId=uuid
Exportar reporte a Excel

---

## Usuarios (Admin)

### GET /api/users
Obtener todos los usuarios

### GET /api/users/:id
Obtener usuario por ID

### POST /api/users
Crear usuario
```json
{
  "name": "Nuevo Usuario",
  "email": "usuario@example.com",
  "password": "password123",
  "role": "cashier" // o "admin"
}
```

### PUT /api/users/:id
Actualizar usuario

### DELETE /api/users/:id
Desactivar usuario

---

## Notas Importantes

- Todas las rutas excepto `/api/auth/login` y algunas de productos/combos requieren autenticación
- El token JWT debe enviarse en el header: `Authorization: Bearer <token>`
- Los roles disponibles son: `admin` y `cashier`
- Las fechas deben estar en formato ISO (YYYY-MM-DD)
- Los montos son en formato decimal (ej: 15.50)

## Variables de Entorno

```env
DB_NAME=chilsmart_food
DB_USER=postgres
DB_PASSWORD=tu_password
DB_HOST=localhost
DB_PORT=5432
PORT=5000
JWT_SECRET=tu_secret_key_segura
NODE_ENV=development
```

