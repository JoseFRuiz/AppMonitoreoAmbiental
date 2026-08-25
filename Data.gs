function getOrCreateDateFolder_() {
  var root = getRootPhotosFolder_();
  var dateName = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  var existing = root.getFoldersByName(dateName);
  return existing.hasNext() ? existing.next() : root.createFolder(dateName);
}

function uploadPhoto_(photo) {
  var bytes = Utilities.base64Decode(photo.base64);
  var blob = Utilities.newBlob(bytes, photo.mimeType, photo.filename || 'foto.jpg');
  var folder = getOrCreateDateFolder_();
  var file = folder.createFile(blob);
  return file.getUrl();
}

function submitRecord(token, formData) {
  var session = validateSession_(token);
  if (!session) {
    return { success: false, message: 'Tu sesión expiró. Vuelve a iniciar sesión.' };
  }

  var fotosUrls = [];
  var fotos = formData.fotos || [];
  for (var i = 0; i < fotos.length; i++) {
    fotosUrls.push(uploadPhoto_(fotos[i]));
  }

  var sheet = getSheet_(SHEET_REGISTROS);
  sheet.appendRow([
    new Date(),
    session.username,
    formData.latitud || '',
    formData.longitud || '',
    formData.metodoUbicacion || '',
    formData.ph || '',
    formData.humedad || '',
    formData.temperatura || '',
    formData.materiaOrganica || '',
    formData.agua || '',
    formData.dap || '',
    fotosUrls.join(', '),
    formData.comentarios || ''
  ]);

  return { success: true, message: 'Registro guardado correctamente.' };
}
