"use strict";
/*
 * ATTENTION: An "eval-source-map" devtool has been used.
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file with attached SourceMaps in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
(() => {
var exports = {};
exports.id = "app/api/auth/[...nextauth]/route";
exports.ids = ["app/api/auth/[...nextauth]/route"];
exports.modules = {

/***/ "../../client/components/action-async-storage.external":
/*!*******************************************************************************!*\
  !*** external "next/dist/client/components/action-async-storage.external.js" ***!
  \*******************************************************************************/
/***/ ((module) => {

module.exports = require("next/dist/client/components/action-async-storage.external.js");

/***/ }),

/***/ "../../client/components/request-async-storage.external":
/*!********************************************************************************!*\
  !*** external "next/dist/client/components/request-async-storage.external.js" ***!
  \********************************************************************************/
/***/ ((module) => {

module.exports = require("next/dist/client/components/request-async-storage.external.js");

/***/ }),

/***/ "../../client/components/static-generation-async-storage.external":
/*!******************************************************************************************!*\
  !*** external "next/dist/client/components/static-generation-async-storage.external.js" ***!
  \******************************************************************************************/
/***/ ((module) => {

module.exports = require("next/dist/client/components/static-generation-async-storage.external.js");

/***/ }),

/***/ "next/dist/compiled/next-server/app-page.runtime.dev.js":
/*!*************************************************************************!*\
  !*** external "next/dist/compiled/next-server/app-page.runtime.dev.js" ***!
  \*************************************************************************/
/***/ ((module) => {

module.exports = require("next/dist/compiled/next-server/app-page.runtime.dev.js");

/***/ }),

/***/ "next/dist/compiled/next-server/app-route.runtime.dev.js":
/*!**************************************************************************!*\
  !*** external "next/dist/compiled/next-server/app-route.runtime.dev.js" ***!
  \**************************************************************************/
/***/ ((module) => {

module.exports = require("next/dist/compiled/next-server/app-route.runtime.dev.js");

/***/ }),

/***/ "pg":
/*!*********************!*\
  !*** external "pg" ***!
  \*********************/
/***/ ((module) => {

module.exports = require("pg");

/***/ }),

/***/ "assert":
/*!*************************!*\
  !*** external "assert" ***!
  \*************************/
/***/ ((module) => {

module.exports = require("assert");

/***/ }),

/***/ "buffer":
/*!*************************!*\
  !*** external "buffer" ***!
  \*************************/
/***/ ((module) => {

module.exports = require("buffer");

/***/ }),

/***/ "crypto":
/*!*************************!*\
  !*** external "crypto" ***!
  \*************************/
/***/ ((module) => {

module.exports = require("crypto");

/***/ }),

/***/ "events":
/*!*************************!*\
  !*** external "events" ***!
  \*************************/
/***/ ((module) => {

module.exports = require("events");

/***/ }),

/***/ "http":
/*!***********************!*\
  !*** external "http" ***!
  \***********************/
/***/ ((module) => {

module.exports = require("http");

/***/ }),

/***/ "https":
/*!************************!*\
  !*** external "https" ***!
  \************************/
/***/ ((module) => {

module.exports = require("https");

/***/ }),

/***/ "querystring":
/*!******************************!*\
  !*** external "querystring" ***!
  \******************************/
/***/ ((module) => {

module.exports = require("querystring");

/***/ }),

/***/ "url":
/*!**********************!*\
  !*** external "url" ***!
  \**********************/
/***/ ((module) => {

module.exports = require("url");

/***/ }),

/***/ "util":
/*!***********************!*\
  !*** external "util" ***!
  \***********************/
/***/ ((module) => {

module.exports = require("util");

/***/ }),

/***/ "zlib":
/*!***********************!*\
  !*** external "zlib" ***!
  \***********************/
/***/ ((module) => {

module.exports = require("zlib");

/***/ }),

/***/ "(rsc)/./node_modules/next/dist/build/webpack/loaders/next-app-loader.js?name=app%2Fapi%2Fauth%2F%5B...nextauth%5D%2Froute&page=%2Fapi%2Fauth%2F%5B...nextauth%5D%2Froute&appPaths=&pagePath=private-next-app-dir%2Fapi%2Fauth%2F%5B...nextauth%5D%2Froute.ts&appDir=%2Fhome%2Frunner%2Fworkspace%2Fsrc%2Fapp&pageExtensions=tsx&pageExtensions=ts&pageExtensions=jsx&pageExtensions=js&rootDir=%2Fhome%2Frunner%2Fworkspace&isDev=true&tsconfigPath=tsconfig.json&basePath=&assetPrefix=&nextConfigOutput=&preferredRegion=&middlewareConfig=e30%3D!":
/*!******************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** ./node_modules/next/dist/build/webpack/loaders/next-app-loader.js?name=app%2Fapi%2Fauth%2F%5B...nextauth%5D%2Froute&page=%2Fapi%2Fauth%2F%5B...nextauth%5D%2Froute&appPaths=&pagePath=private-next-app-dir%2Fapi%2Fauth%2F%5B...nextauth%5D%2Froute.ts&appDir=%2Fhome%2Frunner%2Fworkspace%2Fsrc%2Fapp&pageExtensions=tsx&pageExtensions=ts&pageExtensions=jsx&pageExtensions=js&rootDir=%2Fhome%2Frunner%2Fworkspace&isDev=true&tsconfigPath=tsconfig.json&basePath=&assetPrefix=&nextConfigOutput=&preferredRegion=&middlewareConfig=e30%3D! ***!
  \******************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   originalPathname: () => (/* binding */ originalPathname),\n/* harmony export */   patchFetch: () => (/* binding */ patchFetch),\n/* harmony export */   requestAsyncStorage: () => (/* binding */ requestAsyncStorage),\n/* harmony export */   routeModule: () => (/* binding */ routeModule),\n/* harmony export */   serverHooks: () => (/* binding */ serverHooks),\n/* harmony export */   staticGenerationAsyncStorage: () => (/* binding */ staticGenerationAsyncStorage)\n/* harmony export */ });\n/* harmony import */ var next_dist_server_future_route_modules_app_route_module_compiled__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! next/dist/server/future/route-modules/app-route/module.compiled */ \"(rsc)/./node_modules/next/dist/server/future/route-modules/app-route/module.compiled.js\");\n/* harmony import */ var next_dist_server_future_route_modules_app_route_module_compiled__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(next_dist_server_future_route_modules_app_route_module_compiled__WEBPACK_IMPORTED_MODULE_0__);\n/* harmony import */ var next_dist_server_future_route_kind__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! next/dist/server/future/route-kind */ \"(rsc)/./node_modules/next/dist/server/future/route-kind.js\");\n/* harmony import */ var next_dist_server_lib_patch_fetch__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! next/dist/server/lib/patch-fetch */ \"(rsc)/./node_modules/next/dist/server/lib/patch-fetch.js\");\n/* harmony import */ var next_dist_server_lib_patch_fetch__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(next_dist_server_lib_patch_fetch__WEBPACK_IMPORTED_MODULE_2__);\n/* harmony import */ var _home_runner_workspace_src_app_api_auth_nextauth_route_ts__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./src/app/api/auth/[...nextauth]/route.ts */ \"(rsc)/./src/app/api/auth/[...nextauth]/route.ts\");\n\n\n\n\n// We inject the nextConfigOutput here so that we can use them in the route\n// module.\nconst nextConfigOutput = \"\"\nconst routeModule = new next_dist_server_future_route_modules_app_route_module_compiled__WEBPACK_IMPORTED_MODULE_0__.AppRouteRouteModule({\n    definition: {\n        kind: next_dist_server_future_route_kind__WEBPACK_IMPORTED_MODULE_1__.RouteKind.APP_ROUTE,\n        page: \"/api/auth/[...nextauth]/route\",\n        pathname: \"/api/auth/[...nextauth]\",\n        filename: \"route\",\n        bundlePath: \"app/api/auth/[...nextauth]/route\"\n    },\n    resolvedPagePath: \"/home/runner/workspace/src/app/api/auth/[...nextauth]/route.ts\",\n    nextConfigOutput,\n    userland: _home_runner_workspace_src_app_api_auth_nextauth_route_ts__WEBPACK_IMPORTED_MODULE_3__\n});\n// Pull out the exports that we need to expose from the module. This should\n// be eliminated when we've moved the other routes to the new format. These\n// are used to hook into the route.\nconst { requestAsyncStorage, staticGenerationAsyncStorage, serverHooks } = routeModule;\nconst originalPathname = \"/api/auth/[...nextauth]/route\";\nfunction patchFetch() {\n    return (0,next_dist_server_lib_patch_fetch__WEBPACK_IMPORTED_MODULE_2__.patchFetch)({\n        serverHooks,\n        staticGenerationAsyncStorage\n    });\n}\n\n\n//# sourceMappingURL=app-route.js.map//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKHJzYykvLi9ub2RlX21vZHVsZXMvbmV4dC9kaXN0L2J1aWxkL3dlYnBhY2svbG9hZGVycy9uZXh0LWFwcC1sb2FkZXIuanM/bmFtZT1hcHAlMkZhcGklMkZhdXRoJTJGJTVCLi4ubmV4dGF1dGglNUQlMkZyb3V0ZSZwYWdlPSUyRmFwaSUyRmF1dGglMkYlNUIuLi5uZXh0YXV0aCU1RCUyRnJvdXRlJmFwcFBhdGhzPSZwYWdlUGF0aD1wcml2YXRlLW5leHQtYXBwLWRpciUyRmFwaSUyRmF1dGglMkYlNUIuLi5uZXh0YXV0aCU1RCUyRnJvdXRlLnRzJmFwcERpcj0lMkZob21lJTJGcnVubmVyJTJGd29ya3NwYWNlJTJGc3JjJTJGYXBwJnBhZ2VFeHRlbnNpb25zPXRzeCZwYWdlRXh0ZW5zaW9ucz10cyZwYWdlRXh0ZW5zaW9ucz1qc3gmcGFnZUV4dGVuc2lvbnM9anMmcm9vdERpcj0lMkZob21lJTJGcnVubmVyJTJGd29ya3NwYWNlJmlzRGV2PXRydWUmdHNjb25maWdQYXRoPXRzY29uZmlnLmpzb24mYmFzZVBhdGg9JmFzc2V0UHJlZml4PSZuZXh0Q29uZmlnT3V0cHV0PSZwcmVmZXJyZWRSZWdpb249Jm1pZGRsZXdhcmVDb25maWc9ZTMwJTNEISIsIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7QUFBc0c7QUFDdkM7QUFDYztBQUNjO0FBQzNGO0FBQ0E7QUFDQTtBQUNBLHdCQUF3QixnSEFBbUI7QUFDM0M7QUFDQSxjQUFjLHlFQUFTO0FBQ3ZCO0FBQ0E7QUFDQTtBQUNBO0FBQ0EsS0FBSztBQUNMO0FBQ0E7QUFDQSxZQUFZO0FBQ1osQ0FBQztBQUNEO0FBQ0E7QUFDQTtBQUNBLFFBQVEsaUVBQWlFO0FBQ3pFO0FBQ0E7QUFDQSxXQUFXLDRFQUFXO0FBQ3RCO0FBQ0E7QUFDQSxLQUFLO0FBQ0w7QUFDdUg7O0FBRXZIIiwic291cmNlcyI6WyJ3ZWJwYWNrOi8vbXVzaWNhLXJlcHVibGljYS8/MjlhZSJdLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBBcHBSb3V0ZVJvdXRlTW9kdWxlIH0gZnJvbSBcIm5leHQvZGlzdC9zZXJ2ZXIvZnV0dXJlL3JvdXRlLW1vZHVsZXMvYXBwLXJvdXRlL21vZHVsZS5jb21waWxlZFwiO1xuaW1wb3J0IHsgUm91dGVLaW5kIH0gZnJvbSBcIm5leHQvZGlzdC9zZXJ2ZXIvZnV0dXJlL3JvdXRlLWtpbmRcIjtcbmltcG9ydCB7IHBhdGNoRmV0Y2ggYXMgX3BhdGNoRmV0Y2ggfSBmcm9tIFwibmV4dC9kaXN0L3NlcnZlci9saWIvcGF0Y2gtZmV0Y2hcIjtcbmltcG9ydCAqIGFzIHVzZXJsYW5kIGZyb20gXCIvaG9tZS9ydW5uZXIvd29ya3NwYWNlL3NyYy9hcHAvYXBpL2F1dGgvWy4uLm5leHRhdXRoXS9yb3V0ZS50c1wiO1xuLy8gV2UgaW5qZWN0IHRoZSBuZXh0Q29uZmlnT3V0cHV0IGhlcmUgc28gdGhhdCB3ZSBjYW4gdXNlIHRoZW0gaW4gdGhlIHJvdXRlXG4vLyBtb2R1bGUuXG5jb25zdCBuZXh0Q29uZmlnT3V0cHV0ID0gXCJcIlxuY29uc3Qgcm91dGVNb2R1bGUgPSBuZXcgQXBwUm91dGVSb3V0ZU1vZHVsZSh7XG4gICAgZGVmaW5pdGlvbjoge1xuICAgICAgICBraW5kOiBSb3V0ZUtpbmQuQVBQX1JPVVRFLFxuICAgICAgICBwYWdlOiBcIi9hcGkvYXV0aC9bLi4ubmV4dGF1dGhdL3JvdXRlXCIsXG4gICAgICAgIHBhdGhuYW1lOiBcIi9hcGkvYXV0aC9bLi4ubmV4dGF1dGhdXCIsXG4gICAgICAgIGZpbGVuYW1lOiBcInJvdXRlXCIsXG4gICAgICAgIGJ1bmRsZVBhdGg6IFwiYXBwL2FwaS9hdXRoL1suLi5uZXh0YXV0aF0vcm91dGVcIlxuICAgIH0sXG4gICAgcmVzb2x2ZWRQYWdlUGF0aDogXCIvaG9tZS9ydW5uZXIvd29ya3NwYWNlL3NyYy9hcHAvYXBpL2F1dGgvWy4uLm5leHRhdXRoXS9yb3V0ZS50c1wiLFxuICAgIG5leHRDb25maWdPdXRwdXQsXG4gICAgdXNlcmxhbmRcbn0pO1xuLy8gUHVsbCBvdXQgdGhlIGV4cG9ydHMgdGhhdCB3ZSBuZWVkIHRvIGV4cG9zZSBmcm9tIHRoZSBtb2R1bGUuIFRoaXMgc2hvdWxkXG4vLyBiZSBlbGltaW5hdGVkIHdoZW4gd2UndmUgbW92ZWQgdGhlIG90aGVyIHJvdXRlcyB0byB0aGUgbmV3IGZvcm1hdC4gVGhlc2Vcbi8vIGFyZSB1c2VkIHRvIGhvb2sgaW50byB0aGUgcm91dGUuXG5jb25zdCB7IHJlcXVlc3RBc3luY1N0b3JhZ2UsIHN0YXRpY0dlbmVyYXRpb25Bc3luY1N0b3JhZ2UsIHNlcnZlckhvb2tzIH0gPSByb3V0ZU1vZHVsZTtcbmNvbnN0IG9yaWdpbmFsUGF0aG5hbWUgPSBcIi9hcGkvYXV0aC9bLi4ubmV4dGF1dGhdL3JvdXRlXCI7XG5mdW5jdGlvbiBwYXRjaEZldGNoKCkge1xuICAgIHJldHVybiBfcGF0Y2hGZXRjaCh7XG4gICAgICAgIHNlcnZlckhvb2tzLFxuICAgICAgICBzdGF0aWNHZW5lcmF0aW9uQXN5bmNTdG9yYWdlXG4gICAgfSk7XG59XG5leHBvcnQgeyByb3V0ZU1vZHVsZSwgcmVxdWVzdEFzeW5jU3RvcmFnZSwgc3RhdGljR2VuZXJhdGlvbkFzeW5jU3RvcmFnZSwgc2VydmVySG9va3MsIG9yaWdpbmFsUGF0aG5hbWUsIHBhdGNoRmV0Y2gsICB9O1xuXG4vLyMgc291cmNlTWFwcGluZ1VSTD1hcHAtcm91dGUuanMubWFwIl0sIm5hbWVzIjpbXSwic291cmNlUm9vdCI6IiJ9\n//# sourceURL=webpack-internal:///(rsc)/./node_modules/next/dist/build/webpack/loaders/next-app-loader.js?name=app%2Fapi%2Fauth%2F%5B...nextauth%5D%2Froute&page=%2Fapi%2Fauth%2F%5B...nextauth%5D%2Froute&appPaths=&pagePath=private-next-app-dir%2Fapi%2Fauth%2F%5B...nextauth%5D%2Froute.ts&appDir=%2Fhome%2Frunner%2Fworkspace%2Fsrc%2Fapp&pageExtensions=tsx&pageExtensions=ts&pageExtensions=jsx&pageExtensions=js&rootDir=%2Fhome%2Frunner%2Fworkspace&isDev=true&tsconfigPath=tsconfig.json&basePath=&assetPrefix=&nextConfigOutput=&preferredRegion=&middlewareConfig=e30%3D!\n");

/***/ }),

/***/ "(rsc)/./src/app/api/auth/[...nextauth]/route.ts":
/*!*************************************************!*\
  !*** ./src/app/api/auth/[...nextauth]/route.ts ***!
  \*************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   GET: () => (/* binding */ handler),\n/* harmony export */   POST: () => (/* binding */ handler)\n/* harmony export */ });\n/* harmony import */ var next_auth__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! next-auth */ \"(rsc)/./node_modules/next-auth/index.js\");\n/* harmony import */ var next_auth__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(next_auth__WEBPACK_IMPORTED_MODULE_0__);\n/* harmony import */ var _lib_auth__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @/lib/auth */ \"(rsc)/./src/lib/auth.ts\");\n\n\nconst handler = next_auth__WEBPACK_IMPORTED_MODULE_0___default()(_lib_auth__WEBPACK_IMPORTED_MODULE_1__.authOptions);\n\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKHJzYykvLi9zcmMvYXBwL2FwaS9hdXRoL1suLi5uZXh0YXV0aF0vcm91dGUudHMiLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7QUFBZ0M7QUFDUTtBQUV4QyxNQUFNRSxVQUFVRixnREFBUUEsQ0FBQ0Msa0RBQVdBO0FBQ00iLCJzb3VyY2VzIjpbIndlYnBhY2s6Ly9tdXNpY2EtcmVwdWJsaWNhLy4vc3JjL2FwcC9hcGkvYXV0aC9bLi4ubmV4dGF1dGhdL3JvdXRlLnRzPzAwOTgiXSwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IE5leHRBdXRoIGZyb20gJ25leHQtYXV0aCdcbmltcG9ydCB7IGF1dGhPcHRpb25zIH0gZnJvbSAnQC9saWIvYXV0aCdcblxuY29uc3QgaGFuZGxlciA9IE5leHRBdXRoKGF1dGhPcHRpb25zKVxuZXhwb3J0IHsgaGFuZGxlciBhcyBHRVQsIGhhbmRsZXIgYXMgUE9TVCB9XG4iXSwibmFtZXMiOlsiTmV4dEF1dGgiLCJhdXRoT3B0aW9ucyIsImhhbmRsZXIiLCJHRVQiLCJQT1NUIl0sInNvdXJjZVJvb3QiOiIifQ==\n//# sourceURL=webpack-internal:///(rsc)/./src/app/api/auth/[...nextauth]/route.ts\n");

/***/ }),

/***/ "(rsc)/./src/lib/auth.ts":
/*!*************************!*\
  !*** ./src/lib/auth.ts ***!
  \*************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   authOptions: () => (/* binding */ authOptions)\n/* harmony export */ });\n/* harmony import */ var next_auth_providers_credentials__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! next-auth/providers/credentials */ \"(rsc)/./node_modules/next-auth/providers/credentials.js\");\n/* harmony import */ var bcryptjs__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! bcryptjs */ \"(rsc)/./node_modules/bcryptjs/index.js\");\n/* harmony import */ var bcryptjs__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(bcryptjs__WEBPACK_IMPORTED_MODULE_1__);\n/* harmony import */ var _lib_db__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @/lib/db */ \"(rsc)/./src/lib/db/index.ts\");\n/* harmony import */ var _lib_db_schema__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @/lib/db/schema */ \"(rsc)/./src/lib/db/schema.ts\");\n/* harmony import */ var drizzle_orm__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! drizzle-orm */ \"(rsc)/./node_modules/drizzle-orm/sql/expressions/conditions.js\");\n\n\n\n\n\nconst authOptions = {\n    session: {\n        strategy: \"jwt\"\n    },\n    secret: process.env.NEXTAUTH_SECRET,\n    pages: {\n        signIn: \"/login\"\n    },\n    providers: [\n        (0,next_auth_providers_credentials__WEBPACK_IMPORTED_MODULE_0__[\"default\"])({\n            name: \"credentials\",\n            credentials: {\n                email: {\n                    label: \"Email\",\n                    type: \"email\"\n                },\n                password: {\n                    label: \"Password\",\n                    type: \"password\"\n                }\n            },\n            async authorize (credentials) {\n                if (!credentials?.email || !credentials?.password) return null;\n                const [user] = await _lib_db__WEBPACK_IMPORTED_MODULE_2__.db.select().from(_lib_db_schema__WEBPACK_IMPORTED_MODULE_3__.users).where((0,drizzle_orm__WEBPACK_IMPORTED_MODULE_4__.eq)(_lib_db_schema__WEBPACK_IMPORTED_MODULE_3__.users.email, credentials.email.toLowerCase())).limit(1);\n                if (!user) return null;\n                const valid = await bcryptjs__WEBPACK_IMPORTED_MODULE_1___default().compare(credentials.password, user.passwordHash);\n                if (!valid) return null;\n                let artistId;\n                let artistSlug;\n                if (user.role === \"artist\") {\n                    const [artist] = await _lib_db__WEBPACK_IMPORTED_MODULE_2__.db.select().from(_lib_db_schema__WEBPACK_IMPORTED_MODULE_3__.artists).where((0,drizzle_orm__WEBPACK_IMPORTED_MODULE_4__.eq)(_lib_db_schema__WEBPACK_IMPORTED_MODULE_3__.artists.userId, user.id)).limit(1);\n                    artistId = artist?.id;\n                    artistSlug = artist?.slug;\n                }\n                return {\n                    id: user.id,\n                    email: user.email,\n                    name: user.fullName,\n                    role: user.role,\n                    artistId,\n                    artistSlug\n                };\n            }\n        })\n    ],\n    callbacks: {\n        async jwt ({ token, user }) {\n            if (user) {\n                token.id = user.id;\n                token.role = user.role;\n                token.artistId = user.artistId;\n                token.artistSlug = user.artistSlug;\n            }\n            return token;\n        },\n        async session ({ session, token }) {\n            if (session.user) {\n                session.user.id = token.id;\n                session.user.role = token.role;\n                session.user.artistId = token.artistId;\n                session.user.artistSlug = token.artistSlug;\n            }\n            return session;\n        }\n    }\n};\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKHJzYykvLi9zcmMvbGliL2F1dGgudHMiLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7OztBQUNpRTtBQUNwQztBQUNBO0FBQ21CO0FBQ2hCO0FBRXpCLE1BQU1NLGNBQStCO0lBQzFDQyxTQUFTO1FBQUVDLFVBQVU7SUFBTTtJQUMzQkMsUUFBUUMsUUFBUUMsR0FBRyxDQUFDQyxlQUFlO0lBQ25DQyxPQUFPO1FBQ0xDLFFBQVE7SUFDVjtJQUNBQyxXQUFXO1FBQ1RmLDJFQUFtQkEsQ0FBQztZQUNsQmdCLE1BQU07WUFDTkMsYUFBYTtnQkFDWEMsT0FBTztvQkFBRUMsT0FBTztvQkFBU0MsTUFBTTtnQkFBUTtnQkFDdkNDLFVBQVU7b0JBQUVGLE9BQU87b0JBQVlDLE1BQU07Z0JBQVc7WUFDbEQ7WUFDQSxNQUFNRSxXQUFVTCxXQUFXO2dCQUN6QixJQUFJLENBQUNBLGFBQWFDLFNBQVMsQ0FBQ0QsYUFBYUksVUFBVSxPQUFPO2dCQUUxRCxNQUFNLENBQUNFLEtBQUssR0FBRyxNQUFNckIsdUNBQUVBLENBQ3BCc0IsTUFBTSxHQUNOQyxJQUFJLENBQUN0QixpREFBS0EsRUFDVnVCLEtBQUssQ0FBQ3JCLCtDQUFFQSxDQUFDRixpREFBS0EsQ0FBQ2UsS0FBSyxFQUFFRCxZQUFZQyxLQUFLLENBQUNTLFdBQVcsS0FDbkRDLEtBQUssQ0FBQztnQkFFVCxJQUFJLENBQUNMLE1BQU0sT0FBTztnQkFFbEIsTUFBTU0sUUFBUSxNQUFNNUIsdURBQWMsQ0FBQ2dCLFlBQVlJLFFBQVEsRUFBRUUsS0FBS1EsWUFBWTtnQkFDMUUsSUFBSSxDQUFDRixPQUFPLE9BQU87Z0JBRW5CLElBQUlHO2dCQUNKLElBQUlDO2dCQUNKLElBQUlWLEtBQUtXLElBQUksS0FBSyxVQUFVO29CQUMxQixNQUFNLENBQUNDLE9BQU8sR0FBRyxNQUFNakMsdUNBQUVBLENBQ3RCc0IsTUFBTSxHQUNOQyxJQUFJLENBQUNyQixtREFBT0EsRUFDWnNCLEtBQUssQ0FBQ3JCLCtDQUFFQSxDQUFDRCxtREFBT0EsQ0FBQ2dDLE1BQU0sRUFBRWIsS0FBS2MsRUFBRSxHQUNoQ1QsS0FBSyxDQUFDO29CQUNUSSxXQUFXRyxRQUFRRTtvQkFDbkJKLGFBQWFFLFFBQVFHO2dCQUN2QjtnQkFFQSxPQUFPO29CQUNMRCxJQUFJZCxLQUFLYyxFQUFFO29CQUNYbkIsT0FBT0ssS0FBS0wsS0FBSztvQkFDakJGLE1BQU1PLEtBQUtnQixRQUFRO29CQUNuQkwsTUFBTVgsS0FBS1csSUFBSTtvQkFDZkY7b0JBQ0FDO2dCQUNGO1lBQ0Y7UUFDRjtLQUNEO0lBQ0RPLFdBQVc7UUFDVCxNQUFNQyxLQUFJLEVBQUVDLEtBQUssRUFBRW5CLElBQUksRUFBRTtZQUN2QixJQUFJQSxNQUFNO2dCQUNSbUIsTUFBTUwsRUFBRSxHQUFHZCxLQUFLYyxFQUFFO2dCQUNsQkssTUFBTVIsSUFBSSxHQUFHLEtBQWNBLElBQUk7Z0JBQy9CUSxNQUFNVixRQUFRLEdBQUcsS0FBY0EsUUFBUTtnQkFDdkNVLE1BQU1ULFVBQVUsR0FBRyxLQUFjQSxVQUFVO1lBQzdDO1lBQ0EsT0FBT1M7UUFDVDtRQUNBLE1BQU1uQyxTQUFRLEVBQUVBLE9BQU8sRUFBRW1DLEtBQUssRUFBRTtZQUM5QixJQUFJbkMsUUFBUWdCLElBQUksRUFBRTtnQkFDZmhCLFFBQVFnQixJQUFJLENBQVNjLEVBQUUsR0FBR0ssTUFBTUwsRUFBRTtnQkFDakM5QixRQUFRZ0IsSUFBSSxDQUFTVyxJQUFJLEdBQUdRLE1BQU1SLElBQUk7Z0JBQ3RDM0IsUUFBUWdCLElBQUksQ0FBU1MsUUFBUSxHQUFHVSxNQUFNVixRQUFRO2dCQUM5Q3pCLFFBQVFnQixJQUFJLENBQVNVLFVBQVUsR0FBR1MsTUFBTVQsVUFBVTtZQUN0RDtZQUNBLE9BQU8xQjtRQUNUO0lBQ0Y7QUFDRixFQUFDIiwic291cmNlcyI6WyJ3ZWJwYWNrOi8vbXVzaWNhLXJlcHVibGljYS8uL3NyYy9saWIvYXV0aC50cz82NjkyIl0sInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IE5leHRBdXRoT3B0aW9ucyB9IGZyb20gJ25leHQtYXV0aCdcbmltcG9ydCBDcmVkZW50aWFsc1Byb3ZpZGVyIGZyb20gJ25leHQtYXV0aC9wcm92aWRlcnMvY3JlZGVudGlhbHMnXG5pbXBvcnQgYmNyeXB0IGZyb20gJ2JjcnlwdGpzJ1xuaW1wb3J0IHsgZGIgfSBmcm9tICdAL2xpYi9kYidcbmltcG9ydCB7IHVzZXJzLCBhcnRpc3RzIH0gZnJvbSAnQC9saWIvZGIvc2NoZW1hJ1xuaW1wb3J0IHsgZXEgfSBmcm9tICdkcml6emxlLW9ybSdcblxuZXhwb3J0IGNvbnN0IGF1dGhPcHRpb25zOiBOZXh0QXV0aE9wdGlvbnMgPSB7XG4gIHNlc3Npb246IHsgc3RyYXRlZ3k6ICdqd3QnIH0sXG4gIHNlY3JldDogcHJvY2Vzcy5lbnYuTkVYVEFVVEhfU0VDUkVULFxuICBwYWdlczoge1xuICAgIHNpZ25JbjogJy9sb2dpbicsXG4gIH0sXG4gIHByb3ZpZGVyczogW1xuICAgIENyZWRlbnRpYWxzUHJvdmlkZXIoe1xuICAgICAgbmFtZTogJ2NyZWRlbnRpYWxzJyxcbiAgICAgIGNyZWRlbnRpYWxzOiB7XG4gICAgICAgIGVtYWlsOiB7IGxhYmVsOiAnRW1haWwnLCB0eXBlOiAnZW1haWwnIH0sXG4gICAgICAgIHBhc3N3b3JkOiB7IGxhYmVsOiAnUGFzc3dvcmQnLCB0eXBlOiAncGFzc3dvcmQnIH0sXG4gICAgICB9LFxuICAgICAgYXN5bmMgYXV0aG9yaXplKGNyZWRlbnRpYWxzKSB7XG4gICAgICAgIGlmICghY3JlZGVudGlhbHM/LmVtYWlsIHx8ICFjcmVkZW50aWFscz8ucGFzc3dvcmQpIHJldHVybiBudWxsXG5cbiAgICAgICAgY29uc3QgW3VzZXJdID0gYXdhaXQgZGJcbiAgICAgICAgICAuc2VsZWN0KClcbiAgICAgICAgICAuZnJvbSh1c2VycylcbiAgICAgICAgICAud2hlcmUoZXEodXNlcnMuZW1haWwsIGNyZWRlbnRpYWxzLmVtYWlsLnRvTG93ZXJDYXNlKCkpKVxuICAgICAgICAgIC5saW1pdCgxKVxuXG4gICAgICAgIGlmICghdXNlcikgcmV0dXJuIG51bGxcblxuICAgICAgICBjb25zdCB2YWxpZCA9IGF3YWl0IGJjcnlwdC5jb21wYXJlKGNyZWRlbnRpYWxzLnBhc3N3b3JkLCB1c2VyLnBhc3N3b3JkSGFzaClcbiAgICAgICAgaWYgKCF2YWxpZCkgcmV0dXJuIG51bGxcblxuICAgICAgICBsZXQgYXJ0aXN0SWQ6IHN0cmluZyB8IHVuZGVmaW5lZFxuICAgICAgICBsZXQgYXJ0aXN0U2x1Zzogc3RyaW5nIHwgdW5kZWZpbmVkXG4gICAgICAgIGlmICh1c2VyLnJvbGUgPT09ICdhcnRpc3QnKSB7XG4gICAgICAgICAgY29uc3QgW2FydGlzdF0gPSBhd2FpdCBkYlxuICAgICAgICAgICAgLnNlbGVjdCgpXG4gICAgICAgICAgICAuZnJvbShhcnRpc3RzKVxuICAgICAgICAgICAgLndoZXJlKGVxKGFydGlzdHMudXNlcklkLCB1c2VyLmlkKSlcbiAgICAgICAgICAgIC5saW1pdCgxKVxuICAgICAgICAgIGFydGlzdElkID0gYXJ0aXN0Py5pZFxuICAgICAgICAgIGFydGlzdFNsdWcgPSBhcnRpc3Q/LnNsdWdcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgaWQ6IHVzZXIuaWQsXG4gICAgICAgICAgZW1haWw6IHVzZXIuZW1haWwsXG4gICAgICAgICAgbmFtZTogdXNlci5mdWxsTmFtZSxcbiAgICAgICAgICByb2xlOiB1c2VyLnJvbGUsXG4gICAgICAgICAgYXJ0aXN0SWQsXG4gICAgICAgICAgYXJ0aXN0U2x1ZyxcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9KSxcbiAgXSxcbiAgY2FsbGJhY2tzOiB7XG4gICAgYXN5bmMgand0KHsgdG9rZW4sIHVzZXIgfSkge1xuICAgICAgaWYgKHVzZXIpIHtcbiAgICAgICAgdG9rZW4uaWQgPSB1c2VyLmlkXG4gICAgICAgIHRva2VuLnJvbGUgPSAodXNlciBhcyBhbnkpLnJvbGVcbiAgICAgICAgdG9rZW4uYXJ0aXN0SWQgPSAodXNlciBhcyBhbnkpLmFydGlzdElkXG4gICAgICAgIHRva2VuLmFydGlzdFNsdWcgPSAodXNlciBhcyBhbnkpLmFydGlzdFNsdWdcbiAgICAgIH1cbiAgICAgIHJldHVybiB0b2tlblxuICAgIH0sXG4gICAgYXN5bmMgc2Vzc2lvbih7IHNlc3Npb24sIHRva2VuIH0pIHtcbiAgICAgIGlmIChzZXNzaW9uLnVzZXIpIHtcbiAgICAgICAgKHNlc3Npb24udXNlciBhcyBhbnkpLmlkID0gdG9rZW4uaWRcbiAgICAgICAgOyhzZXNzaW9uLnVzZXIgYXMgYW55KS5yb2xlID0gdG9rZW4ucm9sZVxuICAgICAgICA7KHNlc3Npb24udXNlciBhcyBhbnkpLmFydGlzdElkID0gdG9rZW4uYXJ0aXN0SWRcbiAgICAgICAgOyhzZXNzaW9uLnVzZXIgYXMgYW55KS5hcnRpc3RTbHVnID0gdG9rZW4uYXJ0aXN0U2x1Z1xuICAgICAgfVxuICAgICAgcmV0dXJuIHNlc3Npb25cbiAgICB9LFxuICB9LFxufVxuIl0sIm5hbWVzIjpbIkNyZWRlbnRpYWxzUHJvdmlkZXIiLCJiY3J5cHQiLCJkYiIsInVzZXJzIiwiYXJ0aXN0cyIsImVxIiwiYXV0aE9wdGlvbnMiLCJzZXNzaW9uIiwic3RyYXRlZ3kiLCJzZWNyZXQiLCJwcm9jZXNzIiwiZW52IiwiTkVYVEFVVEhfU0VDUkVUIiwicGFnZXMiLCJzaWduSW4iLCJwcm92aWRlcnMiLCJuYW1lIiwiY3JlZGVudGlhbHMiLCJlbWFpbCIsImxhYmVsIiwidHlwZSIsInBhc3N3b3JkIiwiYXV0aG9yaXplIiwidXNlciIsInNlbGVjdCIsImZyb20iLCJ3aGVyZSIsInRvTG93ZXJDYXNlIiwibGltaXQiLCJ2YWxpZCIsImNvbXBhcmUiLCJwYXNzd29yZEhhc2giLCJhcnRpc3RJZCIsImFydGlzdFNsdWciLCJyb2xlIiwiYXJ0aXN0IiwidXNlcklkIiwiaWQiLCJzbHVnIiwiZnVsbE5hbWUiLCJjYWxsYmFja3MiLCJqd3QiLCJ0b2tlbiJdLCJzb3VyY2VSb290IjoiIn0=\n//# sourceURL=webpack-internal:///(rsc)/./src/lib/auth.ts\n");

/***/ }),

/***/ "(rsc)/./src/lib/db/index.ts":
/*!*****************************!*\
  !*** ./src/lib/db/index.ts ***!
  \*****************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   db: () => (/* binding */ db),\n/* harmony export */   schema: () => (/* reexport module object */ _schema__WEBPACK_IMPORTED_MODULE_1__)\n/* harmony export */ });\n/* harmony import */ var drizzle_orm_node_postgres__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! drizzle-orm/node-postgres */ \"(rsc)/./node_modules/drizzle-orm/node-postgres/driver.js\");\n/* harmony import */ var pg__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! pg */ \"pg\");\n/* harmony import */ var pg__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(pg__WEBPACK_IMPORTED_MODULE_0__);\n/* harmony import */ var _schema__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./schema */ \"(rsc)/./src/lib/db/schema.ts\");\n\n\n\nconst pool = new pg__WEBPACK_IMPORTED_MODULE_0__.Pool({\n    connectionString: process.env.DATABASE_URL,\n    ssl: process.env.DATABASE_URL?.includes(\"localhost\") ? false : {\n        rejectUnauthorized: false\n    }\n});\nconst db = (0,drizzle_orm_node_postgres__WEBPACK_IMPORTED_MODULE_2__.drizzle)(pool, {\n    schema: _schema__WEBPACK_IMPORTED_MODULE_1__\n});\n\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKHJzYykvLi9zcmMvbGliL2RiL2luZGV4LnRzIiwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFtRDtBQUMxQjtBQUNTO0FBRWxDLE1BQU1HLE9BQU8sSUFBSUYsb0NBQUlBLENBQUM7SUFDcEJHLGtCQUFrQkMsUUFBUUMsR0FBRyxDQUFDQyxZQUFZO0lBQzFDQyxLQUFLSCxRQUFRQyxHQUFHLENBQUNDLFlBQVksRUFBRUUsU0FBUyxlQUFlLFFBQVE7UUFBRUMsb0JBQW9CO0lBQU07QUFDN0Y7QUFFTyxNQUFNQyxLQUFLWCxrRUFBT0EsQ0FBQ0csTUFBTTtJQUFFRCxNQUFNQSxzQ0FBQUE7QUFBQyxHQUFFO0FBQzFCIiwic291cmNlcyI6WyJ3ZWJwYWNrOi8vbXVzaWNhLXJlcHVibGljYS8uL3NyYy9saWIvZGIvaW5kZXgudHM/NThkOCJdLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBkcml6emxlIH0gZnJvbSAnZHJpenpsZS1vcm0vbm9kZS1wb3N0Z3JlcydcbmltcG9ydCB7IFBvb2wgfSBmcm9tICdwZydcbmltcG9ydCAqIGFzIHNjaGVtYSBmcm9tICcuL3NjaGVtYSdcblxuY29uc3QgcG9vbCA9IG5ldyBQb29sKHtcbiAgY29ubmVjdGlvblN0cmluZzogcHJvY2Vzcy5lbnYuREFUQUJBU0VfVVJMLFxuICBzc2w6IHByb2Nlc3MuZW52LkRBVEFCQVNFX1VSTD8uaW5jbHVkZXMoJ2xvY2FsaG9zdCcpID8gZmFsc2UgOiB7IHJlamVjdFVuYXV0aG9yaXplZDogZmFsc2UgfSxcbn0pXG5cbmV4cG9ydCBjb25zdCBkYiA9IGRyaXp6bGUocG9vbCwgeyBzY2hlbWEgfSlcbmV4cG9ydCB7IHNjaGVtYSB9XG4iXSwibmFtZXMiOlsiZHJpenpsZSIsIlBvb2wiLCJzY2hlbWEiLCJwb29sIiwiY29ubmVjdGlvblN0cmluZyIsInByb2Nlc3MiLCJlbnYiLCJEQVRBQkFTRV9VUkwiLCJzc2wiLCJpbmNsdWRlcyIsInJlamVjdFVuYXV0aG9yaXplZCIsImRiIl0sInNvdXJjZVJvb3QiOiIifQ==\n//# sourceURL=webpack-internal:///(rsc)/./src/lib/db/index.ts\n");

/***/ }),

/***/ "(rsc)/./src/lib/db/schema.ts":
/*!******************************!*\
  !*** ./src/lib/db/schema.ts ***!
  \******************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   artists: () => (/* binding */ artists),\n/* harmony export */   purchases: () => (/* binding */ purchases),\n/* harmony export */   referrals: () => (/* binding */ referrals),\n/* harmony export */   tracks: () => (/* binding */ tracks),\n/* harmony export */   users: () => (/* binding */ users)\n/* harmony export */ });\n/* harmony import */ var drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! drizzle-orm/pg-core */ \"(rsc)/./node_modules/drizzle-orm/pg-core/table.js\");\n/* harmony import */ var drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! drizzle-orm/pg-core */ \"(rsc)/./node_modules/drizzle-orm/pg-core/columns/uuid.js\");\n/* harmony import */ var drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! drizzle-orm/pg-core */ \"(rsc)/./node_modules/drizzle-orm/pg-core/columns/text.js\");\n/* harmony import */ var drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! drizzle-orm/pg-core */ \"(rsc)/./node_modules/drizzle-orm/pg-core/columns/timestamp.js\");\n/* harmony import */ var drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! drizzle-orm/pg-core */ \"(rsc)/./node_modules/drizzle-orm/pg-core/columns/integer.js\");\n/* harmony import */ var drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! drizzle-orm/pg-core */ \"(rsc)/./node_modules/drizzle-orm/pg-core/columns/boolean.js\");\n\nconst users = (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_0__.pgTable)(\"users\", {\n    id: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_1__.uuid)(\"id\").primaryKey().defaultRandom(),\n    email: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_2__.text)(\"email\").notNull().unique(),\n    passwordHash: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_2__.text)(\"password_hash\").notNull(),\n    fullName: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_2__.text)(\"full_name\").notNull(),\n    role: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_2__.text)(\"role\").notNull().default(\"fan\"),\n    createdAt: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_3__.timestamp)(\"created_at\").notNull().defaultNow()\n});\nconst artists = (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_0__.pgTable)(\"artists\", {\n    id: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_1__.uuid)(\"id\").primaryKey().defaultRandom(),\n    userId: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_1__.uuid)(\"user_id\").notNull().references(()=>users.id, {\n        onDelete: \"cascade\"\n    }),\n    artistName: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_2__.text)(\"artist_name\").notNull(),\n    slug: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_2__.text)(\"slug\").notNull().unique(),\n    bio: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_2__.text)(\"bio\").default(\"\"),\n    genre: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_2__.text)(\"genre\").default(\"\"),\n    avatarUrl: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_2__.text)(\"avatar_url\").default(\"\"),\n    referralCode: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_2__.text)(\"referral_code\").notNull().unique(),\n    referredBy: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_1__.uuid)(\"referred_by\"),\n    totalEarnings: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_4__.integer)(\"total_earnings\").notNull().default(0),\n    createdAt: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_3__.timestamp)(\"created_at\").notNull().defaultNow()\n});\nconst tracks = (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_0__.pgTable)(\"tracks\", {\n    id: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_1__.uuid)(\"id\").primaryKey().defaultRandom(),\n    artistId: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_1__.uuid)(\"artist_id\").notNull().references(()=>artists.id, {\n        onDelete: \"cascade\"\n    }),\n    title: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_2__.text)(\"title\").notNull(),\n    description: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_2__.text)(\"description\").default(\"\"),\n    genre: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_2__.text)(\"genre\").default(\"\"),\n    priceCents: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_4__.integer)(\"price_cents\").notNull().default(99),\n    fileUrl: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_2__.text)(\"file_url\").notNull(),\n    coverUrl: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_2__.text)(\"cover_url\").default(\"\"),\n    duration: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_4__.integer)(\"duration\").default(0),\n    playCount: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_4__.integer)(\"play_count\").notNull().default(0),\n    salesCount: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_4__.integer)(\"sales_count\").notNull().default(0),\n    isPublished: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_5__.boolean)(\"is_published\").notNull().default(true),\n    createdAt: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_3__.timestamp)(\"created_at\").notNull().defaultNow()\n});\nconst purchases = (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_0__.pgTable)(\"purchases\", {\n    id: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_1__.uuid)(\"id\").primaryKey().defaultRandom(),\n    trackId: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_1__.uuid)(\"track_id\").notNull().references(()=>tracks.id),\n    buyerUserId: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_1__.uuid)(\"buyer_user_id\").references(()=>users.id),\n    buyerEmail: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_2__.text)(\"buyer_email\").notNull(),\n    amountCents: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_4__.integer)(\"amount_cents\").notNull(),\n    stripePaymentId: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_2__.text)(\"stripe_payment_id\").default(\"\"),\n    stripeSessionId: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_2__.text)(\"stripe_session_id\").default(\"\"),\n    status: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_2__.text)(\"status\").notNull().default(\"pending\"),\n    createdAt: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_3__.timestamp)(\"created_at\").notNull().defaultNow()\n});\nconst referrals = (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_0__.pgTable)(\"referrals\", {\n    id: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_1__.uuid)(\"id\").primaryKey().defaultRandom(),\n    referrerArtistId: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_1__.uuid)(\"referrer_artist_id\").notNull().references(()=>artists.id),\n    referredUserId: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_1__.uuid)(\"referred_user_id\").references(()=>users.id),\n    referralCode: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_2__.text)(\"referral_code\").notNull(),\n    status: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_2__.text)(\"status\").notNull().default(\"pending\"),\n    createdAt: (0,drizzle_orm_pg_core__WEBPACK_IMPORTED_MODULE_3__.timestamp)(\"created_at\").notNull().defaultNow()\n});\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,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QUMsSUFBTVUsT0FBT3hCLEVBQUU7SUFDOURxQyxhQUFhdkMseURBQUlBLENBQUMsaUJBQWlCZ0IsVUFBVSxDQUFDLElBQU1mLE1BQU1DLEVBQUU7SUFDNURzQyxZQUFZNUMseURBQUlBLENBQUMsZUFBZVUsT0FBTztJQUN2Q21DLGFBQWE1Qyw0REFBT0EsQ0FBQyxnQkFBZ0JTLE9BQU87SUFDNUNvQyxpQkFBaUI5Qyx5REFBSUEsQ0FBQyxxQkFBcUJlLE9BQU8sQ0FBQztJQUNuRGdDLGlCQUFpQi9DLHlEQUFJQSxDQUFDLHFCQUFxQmUsT0FBTyxDQUFDO0lBQ25EaUMsUUFBUWhELHlEQUFJQSxDQUFDLFVBQVVVLE9BQU8sR0FBR0ssT0FBTyxDQUFDO0lBQ3pDQyxXQUFXZCw4REFBU0EsQ0FBQyxjQUFjUSxPQUFPLEdBQUdPLFVBQVU7QUFDekQsR0FBRTtBQUVLLE1BQU1nQyxZQUFZbEQsNERBQU9BLENBQUMsYUFBYTtJQUM1Q08sSUFBSUYseURBQUlBLENBQUMsTUFBTUcsVUFBVSxHQUFHQyxhQUFhO0lBQ3pDMEMsa0JBQWtCOUMseURBQUlBLENBQUMsc0JBQXNCTSxPQUFPLEdBQUdVLFVBQVUsQ0FBQyxJQUFNRixRQUFRWixFQUFFO0lBQ2xGNkMsZ0JBQWdCL0MseURBQUlBLENBQUMsb0JBQW9CZ0IsVUFBVSxDQUFDLElBQU1mLE1BQU1DLEVBQUU7SUFDbEVxQixjQUFjM0IseURBQUlBLENBQUMsaUJBQWlCVSxPQUFPO0lBQzNDc0MsUUFBUWhELHlEQUFJQSxDQUFDLFVBQVVVLE9BQU8sR0FBR0ssT0FBTyxDQUFDO0lBQ3pDQyxXQUFXZCw4REFBU0EsQ0FBQyxjQUFjUSxPQUFPLEdBQUdPLFVBQVU7QUFDekQsR0FBRSIsInNvdXJjZXMiOlsid2VicGFjazovL211c2ljYS1yZXB1YmxpY2EvLi9zcmMvbGliL2RiL3NjaGVtYS50cz82MmI2Il0sInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7XG4gIHBnVGFibGUsXG4gIHRleHQsXG4gIGludGVnZXIsXG4gIHRpbWVzdGFtcCxcbiAgYm9vbGVhbixcbiAgdXVpZCxcbiAgc2VyaWFsLFxufSBmcm9tICdkcml6emxlLW9ybS9wZy1jb3JlJ1xuXG5leHBvcnQgY29uc3QgdXNlcnMgPSBwZ1RhYmxlKCd1c2VycycsIHtcbiAgaWQ6IHV1aWQoJ2lkJykucHJpbWFyeUtleSgpLmRlZmF1bHRSYW5kb20oKSxcbiAgZW1haWw6IHRleHQoJ2VtYWlsJykubm90TnVsbCgpLnVuaXF1ZSgpLFxuICBwYXNzd29yZEhhc2g6IHRleHQoJ3Bhc3N3b3JkX2hhc2gnKS5ub3ROdWxsKCksXG4gIGZ1bGxOYW1lOiB0ZXh0KCdmdWxsX25hbWUnKS5ub3ROdWxsKCksXG4gIHJvbGU6IHRleHQoJ3JvbGUnKS5ub3ROdWxsKCkuZGVmYXVsdCgnZmFuJyksXG4gIGNyZWF0ZWRBdDogdGltZXN0YW1wKCdjcmVhdGVkX2F0Jykubm90TnVsbCgpLmRlZmF1bHROb3coKSxcbn0pXG5cbmV4cG9ydCBjb25zdCBhcnRpc3RzID0gcGdUYWJsZSgnYXJ0aXN0cycsIHtcbiAgaWQ6IHV1aWQoJ2lkJykucHJpbWFyeUtleSgpLmRlZmF1bHRSYW5kb20oKSxcbiAgdXNlcklkOiB1dWlkKCd1c2VyX2lkJykubm90TnVsbCgpLnJlZmVyZW5jZXMoKCkgPT4gdXNlcnMuaWQsIHsgb25EZWxldGU6ICdjYXNjYWRlJyB9KSxcbiAgYXJ0aXN0TmFtZTogdGV4dCgnYXJ0aXN0X25hbWUnKS5ub3ROdWxsKCksXG4gIHNsdWc6IHRleHQoJ3NsdWcnKS5ub3ROdWxsKCkudW5pcXVlKCksXG4gIGJpbzogdGV4dCgnYmlvJykuZGVmYXVsdCgnJyksXG4gIGdlbnJlOiB0ZXh0KCdnZW5yZScpLmRlZmF1bHQoJycpLFxuICBhdmF0YXJVcmw6IHRleHQoJ2F2YXRhcl91cmwnKS5kZWZhdWx0KCcnKSxcbiAgcmVmZXJyYWxDb2RlOiB0ZXh0KCdyZWZlcnJhbF9jb2RlJykubm90TnVsbCgpLnVuaXF1ZSgpLFxuICByZWZlcnJlZEJ5OiB1dWlkKCdyZWZlcnJlZF9ieScpLFxuICB0b3RhbEVhcm5pbmdzOiBpbnRlZ2VyKCd0b3RhbF9lYXJuaW5ncycpLm5vdE51bGwoKS5kZWZhdWx0KDApLFxuICBjcmVhdGVkQXQ6IHRpbWVzdGFtcCgnY3JlYXRlZF9hdCcpLm5vdE51bGwoKS5kZWZhdWx0Tm93KCksXG59KVxuXG5leHBvcnQgY29uc3QgdHJhY2tzID0gcGdUYWJsZSgndHJhY2tzJywge1xuICBpZDogdXVpZCgnaWQnKS5wcmltYXJ5S2V5KCkuZGVmYXVsdFJhbmRvbSgpLFxuICBhcnRpc3RJZDogdXVpZCgnYXJ0aXN0X2lkJykubm90TnVsbCgpLnJlZmVyZW5jZXMoKCkgPT4gYXJ0aXN0cy5pZCwgeyBvbkRlbGV0ZTogJ2Nhc2NhZGUnIH0pLFxuICB0aXRsZTogdGV4dCgndGl0bGUnKS5ub3ROdWxsKCksXG4gIGRlc2NyaXB0aW9uOiB0ZXh0KCdkZXNjcmlwdGlvbicpLmRlZmF1bHQoJycpLFxuICBnZW5yZTogdGV4dCgnZ2VucmUnKS5kZWZhdWx0KCcnKSxcbiAgcHJpY2VDZW50czogaW50ZWdlcigncHJpY2VfY2VudHMnKS5ub3ROdWxsKCkuZGVmYXVsdCg5OSksXG4gIGZpbGVVcmw6IHRleHQoJ2ZpbGVfdXJsJykubm90TnVsbCgpLFxuICBjb3ZlclVybDogdGV4dCgnY292ZXJfdXJsJykuZGVmYXVsdCgnJyksXG4gIGR1cmF0aW9uOiBpbnRlZ2VyKCdkdXJhdGlvbicpLmRlZmF1bHQoMCksXG4gIHBsYXlDb3VudDogaW50ZWdlcigncGxheV9jb3VudCcpLm5vdE51bGwoKS5kZWZhdWx0KDApLFxuICBzYWxlc0NvdW50OiBpbnRlZ2VyKCdzYWxlc19jb3VudCcpLm5vdE51bGwoKS5kZWZhdWx0KDApLFxuICBpc1B1Ymxpc2hlZDogYm9vbGVhbignaXNfcHVibGlzaGVkJykubm90TnVsbCgpLmRlZmF1bHQodHJ1ZSksXG4gIGNyZWF0ZWRBdDogdGltZXN0YW1wKCdjcmVhdGVkX2F0Jykubm90TnVsbCgpLmRlZmF1bHROb3coKSxcbn0pXG5cbmV4cG9ydCBjb25zdCBwdXJjaGFzZXMgPSBwZ1RhYmxlKCdwdXJjaGFzZXMnLCB7XG4gIGlkOiB1dWlkKCdpZCcpLnByaW1hcnlLZXkoKS5kZWZhdWx0UmFuZG9tKCksXG4gIHRyYWNrSWQ6IHV1aWQoJ3RyYWNrX2lkJykubm90TnVsbCgpLnJlZmVyZW5jZXMoKCkgPT4gdHJhY2tzLmlkKSxcbiAgYnV5ZXJVc2VySWQ6IHV1aWQoJ2J1eWVyX3VzZXJfaWQnKS5yZWZlcmVuY2VzKCgpID0+IHVzZXJzLmlkKSxcbiAgYnV5ZXJFbWFpbDogdGV4dCgnYnV5ZXJfZW1haWwnKS5ub3ROdWxsKCksXG4gIGFtb3VudENlbnRzOiBpbnRlZ2VyKCdhbW91bnRfY2VudHMnKS5ub3ROdWxsKCksXG4gIHN0cmlwZVBheW1lbnRJZDogdGV4dCgnc3RyaXBlX3BheW1lbnRfaWQnKS5kZWZhdWx0KCcnKSxcbiAgc3RyaXBlU2Vzc2lvbklkOiB0ZXh0KCdzdHJpcGVfc2Vzc2lvbl9pZCcpLmRlZmF1bHQoJycpLFxuICBzdGF0dXM6IHRleHQoJ3N0YXR1cycpLm5vdE51bGwoKS5kZWZhdWx0KCdwZW5kaW5nJyksXG4gIGNyZWF0ZWRBdDogdGltZXN0YW1wKCdjcmVhdGVkX2F0Jykubm90TnVsbCgpLmRlZmF1bHROb3coKSxcbn0pXG5cbmV4cG9ydCBjb25zdCByZWZlcnJhbHMgPSBwZ1RhYmxlKCdyZWZlcnJhbHMnLCB7XG4gIGlkOiB1dWlkKCdpZCcpLnByaW1hcnlLZXkoKS5kZWZhdWx0UmFuZG9tKCksXG4gIHJlZmVycmVyQXJ0aXN0SWQ6IHV1aWQoJ3JlZmVycmVyX2FydGlzdF9pZCcpLm5vdE51bGwoKS5yZWZlcmVuY2VzKCgpID0+IGFydGlzdHMuaWQpLFxuICByZWZlcnJlZFVzZXJJZDogdXVpZCgncmVmZXJyZWRfdXNlcl9pZCcpLnJlZmVyZW5jZXMoKCkgPT4gdXNlcnMuaWQpLFxuICByZWZlcnJhbENvZGU6IHRleHQoJ3JlZmVycmFsX2NvZGUnKS5ub3ROdWxsKCksXG4gIHN0YXR1czogdGV4dCgnc3RhdHVzJykubm90TnVsbCgpLmRlZmF1bHQoJ3BlbmRpbmcnKSxcbiAgY3JlYXRlZEF0OiB0aW1lc3RhbXAoJ2NyZWF0ZWRfYXQnKS5ub3ROdWxsKCkuZGVmYXVsdE5vdygpLFxufSlcblxuZXhwb3J0IHR5cGUgVXNlciA9IHR5cGVvZiB1c2Vycy4kaW5mZXJTZWxlY3RcbmV4cG9ydCB0eXBlIEFydGlzdCA9IHR5cGVvZiBhcnRpc3RzLiRpbmZlclNlbGVjdFxuZXhwb3J0IHR5cGUgVHJhY2sgPSB0eXBlb2YgdHJhY2tzLiRpbmZlclNlbGVjdFxuZXhwb3J0IHR5cGUgUHVyY2hhc2UgPSB0eXBlb2YgcHVyY2hhc2VzLiRpbmZlclNlbGVjdFxuZXhwb3J0IHR5cGUgUmVmZXJyYWwgPSB0eXBlb2YgcmVmZXJyYWxzLiRpbmZlclNlbGVjdFxuIl0sIm5hbWVzIjpbInBnVGFibGUiLCJ0ZXh0IiwiaW50ZWdlciIsInRpbWVzdGFtcCIsImJvb2xlYW4iLCJ1dWlkIiwidXNlcnMiLCJpZCIsInByaW1hcnlLZXkiLCJkZWZhdWx0UmFuZG9tIiwiZW1haWwiLCJub3ROdWxsIiwidW5pcXVlIiwicGFzc3dvcmRIYXNoIiwiZnVsbE5hbWUiLCJyb2xlIiwiZGVmYXVsdCIsImNyZWF0ZWRBdCIsImRlZmF1bHROb3ciLCJhcnRpc3RzIiwidXNlcklkIiwicmVmZXJlbmNlcyIsIm9uRGVsZXRlIiwiYXJ0aXN0TmFtZSIsInNsdWciLCJiaW8iLCJnZW5yZSIsImF2YXRhclVybCIsInJlZmVycmFsQ29kZSIsInJlZmVycmVkQnkiLCJ0b3RhbEVhcm5pbmdzIiwidHJhY2tzIiwiYXJ0aXN0SWQiLCJ0aXRsZSIsImRlc2NyaXB0aW9uIiwicHJpY2VDZW50cyIsImZpbGVVcmwiLCJjb3ZlclVybCIsImR1cmF0aW9uIiwicGxheUNvdW50Iiwic2FsZXNDb3VudCIsImlzUHVibGlzaGVkIiwicHVyY2hhc2VzIiwidHJhY2tJZCIsImJ1eWVyVXNlcklkIiwiYnV5ZXJFbWFpbCIsImFtb3VudENlbnRzIiwic3RyaXBlUGF5bWVudElkIiwic3RyaXBlU2Vzc2lvbklkIiwic3RhdHVzIiwicmVmZXJyYWxzIiwicmVmZXJyZXJBcnRpc3RJZCIsInJlZmVycmVkVXNlcklkIl0sInNvdXJjZVJvb3QiOiIifQ==\n//# sourceURL=webpack-internal:///(rsc)/./src/lib/db/schema.ts\n");

/***/ })

};
;

// load runtime
var __webpack_require__ = require("../../../../webpack-runtime.js");
__webpack_require__.C(exports);
var __webpack_exec__ = (moduleId) => (__webpack_require__(__webpack_require__.s = moduleId))
var __webpack_exports__ = __webpack_require__.X(0, ["vendor-chunks/next","vendor-chunks/next-auth","vendor-chunks/@babel","vendor-chunks/jose","vendor-chunks/drizzle-orm","vendor-chunks/openid-client","vendor-chunks/uuid","vendor-chunks/oauth","vendor-chunks/@panva","vendor-chunks/yallist","vendor-chunks/preact-render-to-string","vendor-chunks/bcryptjs","vendor-chunks/preact","vendor-chunks/oidc-token-hash","vendor-chunks/object-hash","vendor-chunks/lru-cache","vendor-chunks/cookie"], () => (__webpack_exec__("(rsc)/./node_modules/next/dist/build/webpack/loaders/next-app-loader.js?name=app%2Fapi%2Fauth%2F%5B...nextauth%5D%2Froute&page=%2Fapi%2Fauth%2F%5B...nextauth%5D%2Froute&appPaths=&pagePath=private-next-app-dir%2Fapi%2Fauth%2F%5B...nextauth%5D%2Froute.ts&appDir=%2Fhome%2Frunner%2Fworkspace%2Fsrc%2Fapp&pageExtensions=tsx&pageExtensions=ts&pageExtensions=jsx&pageExtensions=js&rootDir=%2Fhome%2Frunner%2Fworkspace&isDev=true&tsconfigPath=tsconfig.json&basePath=&assetPrefix=&nextConfigOutput=&preferredRegion=&middlewareConfig=e30%3D!")));
module.exports = __webpack_exports__;

})();