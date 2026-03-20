INSERT INTO Usuarios (nombre, email, password_hash, rol, estado)
VALUES
  (
    'Supervisor de Obra',
    'supervisor@constructora.com',
    '18765c8bbbea6bce982deed59d12fbfc:2a960bd8dfdc419fa31246f64c84c0f6c0ce751d42be3ca518fd8f97add93143af429e5e5fb60a6ce30e4f9e5fcf49eecfba14ed69d53a78029e38370dc37b2a',
    'Supervisor',
    'Activo'
  ),
  (
    'Analista de Compras',
    'compras@constructora.com',
    'a36d26073a48b5bf5fb2e7358a835cee:82919e90d6384c53cac035e5ea22e76abce8357a3822448ff7d9218766b6d3478804b901559263e61642d3407c703cb831257ff28da69bc8a540e7f3fa7ab872',
    'Compras',
    'Activo'
  ),
  (
    'Gerencia General',
    'gerencia@constructora.com',
    'bc9358ba4cb38f858022c2e89b857f43:db8ecaf0887df05d1629ae8790bc6d0ea4b55111741e4fce409a09b0efd5dc942ebd368147e274be08793e4564d6d4565681e8a9782329fddd9d99de6e218b23',
    'Gerencia',
    'Activo'
  )
ON DUPLICATE KEY UPDATE
  nombre = VALUES(nombre),
  password_hash = VALUES(password_hash),
  rol = VALUES(rol),
  estado = VALUES(estado);
