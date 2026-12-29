const http = require("http");
const crypto = require("crypto");
const { Readable } = require("stream");

const { runtimeState } = require("../session/runtime-state");
const { readClientConfig } = require("../config/client-config");

// Servidor local (solo 127.0.0.1, puerto efímero) que hace de proxy
// autenticado entre <video src="..."> y /playback/serve. Antes, cada clip
// se descargaba completo (blob) antes de poder reproducirse — con
// segmentos de ~150MB, saltar de una hora a otra tardaba varios segundos.
// /playback/serve ya soporta Range requests (Starlette FileResponse), así
// que este proxy solo reenvía el header Range + la sesión del login por
// código (x-view-session; el <video> nativo no puede mandar headers custom),
// dejando que el navegador pida por rangos y arranque a reproducir sin bajar
// el archivo entero.
//
// El token en la URL (?token=...) es solo para que otro proceso local no
// pueda pegarle a este puerto y leer grabaciones sin pasar por la app.

let _server = null;
let _port = null;
let _token = null;
let _startPromise = null;

function _senderHeaders() {
  return { "x-sender-type": "ui", "x-sender-id": "electron-playback-proxy" };
}

function _baseUrl() {
  return (runtimeState.session && runtimeState.session.baseUrl)
    || readClientConfig().base_url
    || "";
}

async function _fetchServe(filePath, rangeHeader, sessionToken) {
  const url = `${_baseUrl()}/playback/serve?path=${encodeURIComponent(filePath)}`;
  const headers = { "x-view-session": sessionToken, ..._senderHeaders() };
  if (rangeHeader) headers["range"] = rangeHeader;
  return fetch(url, { headers });
}

async function _handleRequest(req, res) {
  try {
    const reqUrl = new URL(req.url, "http://127.0.0.1");
    if (reqUrl.pathname !== "/serve") {
      res.writeHead(404).end();
      return;
    }

    if (reqUrl.searchParams.get("token") !== _token) {
      res.writeHead(403).end();
      return;
    }

    const filePath = reqUrl.searchParams.get("path");
    if (!filePath) {
      res.writeHead(400).end();
      return;
    }

    const sessionToken = runtimeState.session && runtimeState.session.sessionToken;
    if (!sessionToken) {
      res.writeHead(401).end();
      return;
    }

    const upstream = await _fetchServe(filePath, req.headers["range"], sessionToken);

    if (!upstream.ok) {
      res.writeHead(upstream.status).end();
      return;
    }

    const headers = {};
    for (const key of ["content-type", "content-length", "content-range", "accept-ranges"]) {
      const value = upstream.headers.get(key);
      if (value) headers[key] = value;
    }
    res.writeHead(upstream.status, headers);

    if (!upstream.body) {
      res.end();
      return;
    }
    Readable.fromWeb(upstream.body).pipe(res);
  } catch (_err) {
    try { res.writeHead(500).end(); } catch (_e) { /* ya se había cerrado */ }
  }
}

function _start() {
  return new Promise((resolve) => {
    _token = crypto.randomBytes(16).toString("hex");
    _server = http.createServer(_handleRequest);
    _server.listen(0, "127.0.0.1", () => {
      _port = _server.address().port;
      resolve({ port: _port, token: _token });
    });
  });
}

// Idempotente — el bootstrap la dispara temprano, y el handler IPC la espera
// también por si el renderer pregunta antes de que el server haya arrancado.
function ensurePlaybackProxy() {
  if (!_startPromise) _startPromise = _start();
  return _startPromise;
}

module.exports = { ensurePlaybackProxy };
