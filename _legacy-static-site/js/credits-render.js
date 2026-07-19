(function () {
  "use strict";
  fetch("img/credits.json")
    .then(function (r) { return r.json(); })
    .then(function (credits) {
      var list = document.querySelector("[data-credits]");
      if (!list) return;
      var html = Object.keys(credits).map(function (id) {
        var c = credits[id];
        return (
          "<li><strong>" + c.title + "</strong>" +
          "por " + (c.creator_url ? '<a href="' + c.creator_url + '" target="_blank" rel="noopener">' + c.creator + "</a>" : c.creator) +
          " · " + c.source + " · " +
          '<a href="' + c.license_url + '" target="_blank" rel="noopener">' + c.license.toUpperCase() + " " + (c.license_version || "") + "</a> · " +
          '<a href="' + c.foreign_landing_url + '" target="_blank" rel="noopener">Ver original ↗</a></li>'
        );
      }).join("");
      list.innerHTML = html || "<li>No hay créditos para mostrar.</li>";
    })
    .catch(function () {
      var list = document.querySelector("[data-credits]");
      if (list) list.innerHTML = "<li>No se pudieron cargar los créditos.</li>";
    });
})();
