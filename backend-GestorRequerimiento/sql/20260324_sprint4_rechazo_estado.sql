ALTER TABLE Pedidos
MODIFY COLUMN estado_global ENUM(
  'Sin revisar',
  'Cotizando',
  'Rechazado/Devuelto',
  'Por aprobación',
  'Aprobado',
  'Comprado',
  'Enviado',
  'Cerrado'
) DEFAULT 'Sin revisar';
