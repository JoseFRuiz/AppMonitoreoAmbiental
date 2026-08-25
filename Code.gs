// Nombres de los recursos en Drive que la app crea/usa automáticamente la primera vez que se ejecuta.
var SPREADSHEET_NAME = 'BaseDatosMonitoreoAmbiental';
var PHOTOS_FOLDER_NAME = 'FotosMonitoreoAmbiental';
var SHEET_USUARIOS = 'Usuarios';
var SHEET_REGISTROS = 'Registros';

var HEADERS_USUARIOS = ['Username', 'PasswordHash', 'Salt', 'NombreCompleto', 'Email', 'Rol', 'Estado', 'FechaRegistro'];
var HEADERS_REGISTROS = ['Timestamp', 'Usuario', 'Latitud', 'Longitud', 'MetodoUbicacion', 'pH', 'Humedad', 'Temperatura', 'MateriaOrganica', 'Agua', 'DAP', 'FotosURLs', 'Comentarios'];

function doGet(e) {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('Monitoreo Ambiental')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// Permite incluir Stylesheet.html / JavaScript.html / vistas dentro de Index.html.
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

function getSpreadsheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SPREADSHEET_ID');
  if (id) {
    try {
      return SpreadsheetApp.openById(id);
    } catch (err) {
      // El ID guardado ya no es válido (ej. se borró el archivo); se recrea abajo.
    }
  }

  var files = DriveApp.getFilesByName(SPREADSHEET_NAME);
  if (files.hasNext()) {
    var file = files.next();
    props.setProperty('SPREADSHEET_ID', file.getId());
    return SpreadsheetApp.openById(file.getId());
  }

  var ss = SpreadsheetApp.create(SPREADSHEET_NAME);
  initializeSheets_(ss);
  props.setProperty('SPREADSHEET_ID', ss.getId());
  return ss;
}

function initializeSheets_(ss) {
  var usuarios = ss.getSheets()[0];
  usuarios.setName(SHEET_USUARIOS);
  usuarios.appendRow(HEADERS_USUARIOS);

  var registros = ss.insertSheet(SHEET_REGISTROS);
  registros.appendRow(HEADERS_REGISTROS);
}

function getSheet_(name) {
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(name === SHEET_USUARIOS ? HEADERS_USUARIOS : HEADERS_REGISTROS);
  }
  return sheet;
}

function getRootPhotosFolder_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('PHOTOS_FOLDER_ID');
  if (id) {
    try {
      return DriveApp.getFolderById(id);
    } catch (err) {
      // Carpeta borrada externamente; se recrea abajo.
    }
  }

  var folders = DriveApp.getFoldersByName(PHOTOS_FOLDER_NAME);
  var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(PHOTOS_FOLDER_NAME);
  props.setProperty('PHOTOS_FOLDER_ID', folder.getId());
  return folder;
}

// Función de utilidad para ejecutar manualmente una sola vez desde el editor de Apps Script
// y obtener el enlace de la hoja de cálculo (para promover al primer administrador).
function mostrarUrlHoja() {
  Logger.log(getSpreadsheet_().getUrl());
}
