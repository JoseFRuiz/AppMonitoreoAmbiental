var SESSION_TTL_SECONDS = 21600; // 6 horas: máximo permitido por CacheService.

function hashPassword_(password, salt) {
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, password + salt);
  return digest.map(function (b) {
    return ((b < 0 ? b + 256 : b).toString(16)).padStart(2, '0');
  }).join('');
}

function findUserRow_(sheet, username) {
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][0] === username) {
      return { rowIndex: i + 1, values: data[i] };
    }
  }
  return null;
}

function registerUser(data) {
  var username = (data.username || '').trim();
  var password = data.password || '';
  var nombreCompleto = (data.nombreCompleto || '').trim();
  var email = (data.email || '').trim();

  if (!username || !password || !nombreCompleto) {
    return { success: false, message: 'Usuario, contraseña y nombre completo son obligatorios.' };
  }
  if (password.length < 6) {
    return { success: false, message: 'La contraseña debe tener al menos 6 caracteres.' };
  }

  var sheet = getSheet_(SHEET_USUARIOS);
  if (findUserRow_(sheet, username)) {
    return { success: false, message: 'Ese nombre de usuario ya está registrado.' };
  }

  var salt = Utilities.getUuid();
  var passwordHash = hashPassword_(password, salt);

  sheet.appendRow([username, passwordHash, salt, nombreCompleto, email, 'Colaborador', 'Pendiente', new Date()]);

  return { success: true, message: 'Registro enviado. Un administrador debe aprobar tu cuenta antes de que puedas ingresar datos.' };
}

function loginUser(username, password) {
  username = (username || '').trim();
  var sheet = getSheet_(SHEET_USUARIOS);
  var found = findUserRow_(sheet, username);

  if (!found) {
    return { success: false, message: 'Usuario o contraseña incorrectos.' };
  }

  var row = found.values;
  var storedHash = row[1];
  var salt = row[2];
  var nombreCompleto = row[3];
  var rol = row[5];
  var estado = row[6];

  if (hashPassword_(password, salt) !== storedHash) {
    return { success: false, message: 'Usuario o contraseña incorrectos.' };
  }
  if (estado !== 'Aprobado') {
    return { success: false, message: 'Tu cuenta aún no ha sido aprobada por un administrador.' };
  }

  var token = Utilities.getUuid();
  var session = { username: username, nombreCompleto: nombreCompleto, rol: rol };
  CacheService.getScriptCache().put('session_' + token, JSON.stringify(session), SESSION_TTL_SECONDS);

  return { success: true, token: token, nombreCompleto: nombreCompleto, rol: rol };
}

function logoutUser(token) {
  if (token) {
    CacheService.getScriptCache().remove('session_' + token);
  }
  return { success: true };
}

// Devuelve la sesión asociada al token, o null si no es válida/expiró.
function validateSession_(token) {
  if (!token) return null;
  var raw = CacheService.getScriptCache().get('session_' + token);
  if (!raw) return null;
  return JSON.parse(raw);
}

// Expuesta al cliente para verificar si un token guardado en localStorage sigue vigente.
function checkSession(token) {
  var session = validateSession_(token);
  return session ? { success: true, rol: session.rol, nombreCompleto: session.nombreCompleto } : { success: false };
}

function changePassword(token, currentPassword, newPassword) {
  var session = validateSession_(token);
  if (!session) {
    return { success: false, message: 'Tu sesión expiró. Vuelve a iniciar sesión.' };
  }
  if (!newPassword || newPassword.length < 6) {
    return { success: false, message: 'La nueva contraseña debe tener al menos 6 caracteres.' };
  }

  var sheet = getSheet_(SHEET_USUARIOS);
  var found = findUserRow_(sheet, session.username);
  if (!found) {
    return { success: false, message: 'Usuario no encontrado.' };
  }

  var storedHash = found.values[1];
  var salt = found.values[2];
  if (hashPassword_(currentPassword || '', salt) !== storedHash) {
    return { success: false, message: 'La contraseña actual no es correcta.' };
  }

  var newSalt = Utilities.getUuid();
  var newHash = hashPassword_(newPassword, newSalt);
  sheet.getRange(found.rowIndex, 2, 1, 2).setValues([[newHash, newSalt]]); // columnas PasswordHash, Salt

  return { success: true, message: 'Contraseña actualizada correctamente.' };
}
