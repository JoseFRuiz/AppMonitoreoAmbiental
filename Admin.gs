function requireAdmin_(token) {
  var session = validateSession_(token);
  if (!session || session.rol !== 'Admin') {
    return null;
  }
  return session;
}

function getPendingUsers(token) {
  if (!requireAdmin_(token)) {
    return { success: false, message: 'No autorizado.' };
  }

  var sheet = getSheet_(SHEET_USUARIOS);
  var data = sheet.getDataRange().getValues();
  var pending = [];
  for (var i = 1; i < data.length; i++) {
    if (data[i][6] === 'Pendiente') {
      pending.push({
        username: data[i][0],
        nombreCompleto: data[i][3],
        email: data[i][4],
        fechaRegistro: data[i][7]
      });
    }
  }
  return { success: true, pending: pending };
}

function setUserStatus_(token, username, estado) {
  if (!requireAdmin_(token)) {
    return { success: false, message: 'No autorizado.' };
  }

  var sheet = getSheet_(SHEET_USUARIOS);
  var found = findUserRow_(sheet, username);
  if (!found) {
    return { success: false, message: 'Usuario no encontrado.' };
  }

  sheet.getRange(found.rowIndex, 7).setValue(estado); // columna Estado
  return { success: true };
}

function approveUser(token, username) {
  return setUserStatus_(token, username, 'Aprobado');
}

function rejectUser(token, username) {
  return setUserStatus_(token, username, 'Rechazado');
}
